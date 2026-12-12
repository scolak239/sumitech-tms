import assert from "node:assert/strict";
import { test } from "node:test";
import { runInNewContext } from "node:vm";
import { dashboardAccess } from "../.cache/personalization-tests/features/dashboard/model.js";
import { dashboardWidgets, defaultDashboardLayout, eligibleColumns, eligibleWidgets, normalizeDashboardLayout, visibleColumns, widgetRows } from "../.cache/personalization-tests/features/dashboard/presentation.js";
import { parseRecentIds, recentDestinationStore, recordRecentDestination } from "../.cache/personalization-tests/features/workspace/command-history.js";
import { getCommandGroups, getWorkspaceCommands } from "../.cache/personalization-tests/features/workspace/command-search.js";
import { getDemoWorkspace } from "../.cache/personalization-tests/features/workspace/demo-workspaces.js";
import { availableQuickActions, defaultPersonalPreferences, landingDestinations, movePreference, parsePersonalPreferences, resolveWorkspaceEntry, toggleFavorite, visibleFavorites } from "../.cache/personalization-tests/features/workspace/personalization.js";
import { personalPreferenceStore } from "../.cache/personalization-tests/features/workspace/preferences.js";
import { initializeThemePreference, themeStorageKey } from "../.cache/personalization-tests/lib/theme.js";
import { cn } from "../.cache/personalization-tests/lib/utils.js";

const transport = getDemoWorkspace("transport");
const logistics = getDemoWorkspace("logistics");
const freight = getDemoWorkspace("freight");
const ids = (items) => items.map(({ id }) => id);
const stored = (value) => parsePersonalPreferences(JSON.stringify({ version: 1, ...value }));

test("theme bootstrap removes malformed preferences and preserves supported values", () => {
  for (const [value, expected] of [["stale-theme", null], ["", null], ["light", "light"], ["dark", "dark"], ["system", "system"], [null, null]]) {
    let storedTheme = value;
    runInNewContext(initializeThemePreference, { localStorage: {
      getItem(key) { assert.equal(key, themeStorageKey); return storedTheme; },
      removeItem(key) { assert.equal(key, themeStorageKey); storedTheme = null; },
    } });
    assert.equal(storedTheme, expected);
  }
  assert.doesNotThrow(() => runInNewContext(initializeThemePreference, {
    get localStorage() { throw new Error("storage blocked"); },
  }));
});

test("semantic size defaults yield to explicit control sizes while retaining responsive overrides", () => {
  assert.equal(cn("min-h-control min-w-control", "min-h-11 min-w-11 lg:min-h-control lg:min-w-control"),
    "min-h-11 min-w-11 lg:min-h-control lg:min-w-control");
  assert.equal(cn("min-h-11", "min-h-control"), "min-h-control");
  assert.equal(cn("h-row", "h-12"), "h-12");
});

function installBrowser(t, blocked = false) {
  const previous = globalThis.window;
  const browser = new globalThis.EventTarget();
  const entries = new Map();
  browser.localStorage = {
    getItem(key) {
      if (blocked) throw new Error("storage blocked");
      return entries.get(key) ?? null;
    },
    setItem(key, value) {
      if (blocked) throw new Error("storage blocked");
      entries.set(key, value);
    },
  };
  globalThis.window = browser;
  t.after(() => {
    if (previous === undefined) delete globalThis.window;
    else globalThis.window = previous;
  });
  return entries;
}

test("favorites add and remove eligible destinations once", () => {
  assert.deepEqual(toggleFavorite([], "drivers", transport), ["drivers"]);
  assert.deepEqual(toggleFavorite(["drivers"], "drivers", transport), []);
  assert.deepEqual(toggleFavorite(["drivers"], "order-create", transport), ["drivers"]);
  assert.deepEqual(stored({ favoriteIds: ["drivers", "drivers", "gone", "order-create"] }).favoriteIds, ["drivers"]);
});

test("favorites filter unavailable destination metadata before rendering or reordering", () => {
  const order = ["tracking", "drivers", "invoices", "orders-pending"];
  const visible = ids(visibleFavorites(order, logistics));
  assert.deepEqual(visible, ["drivers", "orders-pending"]);
  assert.deepEqual(movePreference(order, visible, "orders-pending", -1), ["tracking", "orders-pending", "invoices", "drivers"]);
  assert.equal(movePreference(order, visible, "tracking", 1), order);
  assert.equal(movePreference(order, visible, "drivers", -1), order);
});

test("Quick Create exposes only registered supported action metadata and checks the order-create capability", () => {
  assert.deepEqual(availableQuickActions(transport).map(({ quickAction, href }) => [quickAction, href]), [["create-order", "/workspace/orders/create"]]);
  assert.deepEqual(ids(availableQuickActions(freight)), ["order-create"]);
  assert.deepEqual(availableQuickActions(logistics), []);
  assert.deepEqual(availableQuickActions({ ...transport, entitledModules: transport.entitledModules.filter((id) => id !== "orders") }), []);
});

test("storage keeps widget, column, navigation and period preferences isolated by workspace and user", (t) => {
  installBrowser(t);
  const store = personalPreferenceStore("scope-user", transport.id);
  store.set(stored({ landingId: "drivers", favoriteIds: ["drivers"], defaultPeriod: "week", dashboard: { hiddenWidgets: ["operational-alerts"], hiddenColumns: ["eta"] } }));
  assert.equal(store.getSnapshot().landingId, "drivers");
  assert.equal(store.getSnapshot().defaultPeriod, "week");
  assert.deepEqual(store.getSnapshot().dashboard.hiddenColumns, ["eta"]);
  assert.equal(personalPreferenceStore("scope-user", logistics.id).getSnapshot(), defaultPersonalPreferences);
  assert.equal(personalPreferenceStore("other-user", transport.id).getSnapshot(), defaultPersonalPreferences);
  assert.equal(store.getSnapshot(), store.getSnapshot());
});

test("blocked storage keeps edits in memory and notifies only the subscribed scope", (t) => {
  installBrowser(t, true);
  const store = personalPreferenceStore("blocked-user", transport.id);
  let calls = 0;
  const unsubscribe = store.subscribe(() => calls++);
  store.update((value) => ({ ...value, favoriteIds: ["drivers"] }));
  assert.deepEqual(store.getSnapshot().favoriteIds, ["drivers"]);
  assert.deepEqual(personalPreferenceStore("blocked-user", freight.id).getSnapshot().favoriteIds, []);
  assert.equal(calls, 1);
  unsubscribe();
  store.set(defaultPersonalPreferences);
  assert.equal(calls, 1);
  assert.deepEqual(store.getSnapshot(), defaultPersonalPreferences);
});

test("corrupted, missing, oversized and future versions use safe defaults", () => {
  for (const raw of [null, "{broken", "null", "[]", '{"version":99}', "x".repeat(8193)]) {
    assert.equal(parsePersonalPreferences(raw), defaultPersonalPreferences);
  }
  const recovered = stored({ landingId: "bad", showRecents: "false", defaultPeriod: "toString", dashboard: { hiddenColumns: "eta" } });
  assert.deepEqual(recovered, defaultPersonalPreferences);
});

test("layout normalizes duplicate, added and removed widgets and preserves explicit hides", () => {
  const layout = normalizeDashboardLayout({
    widgetOrder: ["transport-orders", "retired-widget", "transport-orders"],
    hiddenWidgets: ["operational-alerts", "retired-widget", "operational-alerts"],
    hiddenColumns: ["order", "eta", "eta", "old-column"],
  });
  assert.deepEqual(layout.widgetOrder, ["transport-orders", ...defaultDashboardLayout.widgetOrder.filter((id) => id !== "transport-orders")]);
  assert.deepEqual(layout.hiddenWidgets, ["operational-alerts"]);
  assert.deepEqual(layout.hiddenColumns, ["eta"]);
});

test("widget capability filtering is independent of order and hidden selections", () => {
  const layout = stored({ dashboard: { widgetOrder: ["financial-summary", "recent-activity"], hiddenWidgets: ["operational-alerts"] } }).dashboard;
  const visible = eligibleWidgets(layout, dashboardAccess(freight)).filter(({ id }) => !layout.hiddenWidgets.includes(id));
  assert.ok(visible.some(({ id }) => id === "resource-availability"));
  assert.ok(visible.every(({ id }) => !["financial-summary", "recent-activity", "operational-alerts"].includes(id)));
  assert.ok(ids(eligibleWidgets(layout, dashboardAccess(transport))).includes("financial-summary"));
  assert.deepEqual(eligibleWidgets(layout, dashboardAccess({ ...transport, capabilities: ["dashboard.view"] })), []);
});

test("widget reorder and reset preserve full-width primary widgets and compact the remaining rows", () => {
  const eligible = ids(eligibleWidgets(defaultDashboardLayout, dashboardAccess(transport)));
  const reordered = movePreference(defaultDashboardLayout.widgetOrder, eligible, "transport-orders", -1);
  const rows = widgetRows(eligibleWidgets({ ...defaultDashboardLayout, widgetOrder: reordered }, dashboardAccess(transport)));
  assert.deepEqual(rows.slice(0, 3).map(ids), [["transport-orders"], ["order-kpis"], ["operational-alerts", "upcoming-stops"]]);
  assert.deepEqual(widgetRows(dashboardWidgets.filter(({ id }) => id === "operational-alerts")).map(ids), [["operational-alerts"]]);
  assert.deepEqual(defaultDashboardLayout.widgetOrder, ids(dashboardWidgets));
  assert.deepEqual(stored({ dashboard: defaultDashboardLayout }).dashboard, defaultDashboardLayout);
});

test("columns preserve Order ID and omit hidden and capability-restricted fields", () => {
  const layout = normalizeDashboardLayout({ hiddenColumns: ["order", "eta", "customer"] });
  assert.deepEqual(ids(visibleColumns(layout, dashboardAccess(freight))), ["order", "route", "driver", "status", "alerts"]);
  assert.ok(eligibleColumns(dashboardAccess(freight)).every(({ id }) => !["truck", "trailer"].includes(id)));
  assert.equal(ids(visibleColumns(defaultDashboardLayout, dashboardAccess(transport))).length, 9);
});

test("landing preferences apply only to general entry and fall back when a destination is unavailable", () => {
  assert.equal(resolveWorkspaceEntry(transport, "invoices"), "/workspace/finance/invoices");
  assert.equal(resolveWorkspaceEntry(logistics, "invoices"), "/workspace");
  assert.equal(resolveWorkspaceEntry(transport, "order-create"), "/workspace");
  assert.equal(resolveWorkspaceEntry(transport, "missing"), "/workspace");
  assert.equal(resolveWorkspaceEntry(transport, "invoices", "/workspace/orders/pending"), "/workspace/orders/pending");
  assert.equal(resolveWorkspaceEntry(freight, "drivers", "/workspace/unknown"), "/workspace/unknown");
  assert.ok(landingDestinations(logistics).every(({ id }) => id !== "tracking"));
});

test("the command palette deduplicates favorite and recent suggestions and filters unavailable pages", () => {
  const commands = getWorkspaceCommands(logistics);
  const groups = getCommandGroups(commands, "", ["drivers", "orders-pending", "tracking"], "dashboard", ["drivers", "tracking", "drivers"]);
  assert.deepEqual(ids(groups.find(({ label }) => label === "Favorites").commands), ["drivers"]);
  assert.deepEqual(ids(groups.find(({ label }) => label === "Recent").commands), ["orders-pending"]);
  assert.ok(groups.flatMap(({ commands }) => commands).every(({ id }) => id !== "tracking"));
  assert.deepEqual(getCommandGroups(commands, "", [], "dashboard", ["drivers"]).filter(({ label }) => label === "Recent"), []);
});

test("recent history retains its existing scoped key, six-entry limit, and reset and fallback behavior", (t) => {
  const storage = installBrowser(t);
  const key = "sumitech-command-recents:v1:recents-user:logistics";
  storage.set(key, '["drivers","drivers","tracking","orders-all"]');
  const store = recentDestinationStore("recents-user", logistics.id);
  const eligible = new Set(["dashboard", "drivers", "orders-all", "orders-pending", "orders-assigned", "orders-cancelled", "orders-completed"]);
  assert.deepEqual(parseRecentIds(storage.get(key), eligible), ["drivers", "orders-all"]);
  assert.deepEqual(recordRecentDestination(store.getSnapshot(), "drivers", eligible), ["drivers", "orders-all"]);
  assert.equal(recordRecentDestination([...eligible], "orders-completed", eligible).length, 6);
  assert.deepEqual(recentDestinationStore("recents-user", transport.id).getSnapshot(), []);
  store.set([]);
  assert.equal(storage.get(key), "[]");
  assert.deepEqual(store.getSnapshot(), []);
});
