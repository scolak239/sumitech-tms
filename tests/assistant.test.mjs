import assert from "node:assert/strict";
import { test } from "node:test";
import { openAssistantTab, shouldSubmitOnEnter } from "../.cache/assistant-tests/assistant/browser.js";
import { assistantScope, completePreviewNavigation, localPreview, readAssistantTabEntry, resolvePreviewNavigation } from "../.cache/assistant-tests/assistant/preview.js";
import { changeConversation, conversationsFor, maxMessageLength, readMessage } from "../.cache/assistant-tests/assistant/session.js";
import { getDemoWorkspace } from "../.cache/assistant-tests/workspace/demo-workspaces.js";
import { getDestination } from "../.cache/assistant-tests/workspace/navigation.js";

const transport = getDemoWorkspace("transport");
const logistics = getDemoWorkspace("logistics");
const freight = getDemoWorkspace("freight");
const limited = getDemoWorkspace("transport-limited-ai");
const otherCompany = { ...logistics, assistant: transport.assistant };
const scope = assistantScope(transport);
const send = (input) => ({ kind: "send", input, provider: localPreview });

test("assistant availability requires company entitlement, enablement and individual access", () => {
  assert.ok(scope);
  assert.equal(assistantScope(logistics), undefined, "entitled company disabled");
  assert.equal(assistantScope(limited), undefined, "eligible company user lacks access");
  assert.equal(limited.dataWorkspaceId, transport.id);
  assert.equal(assistantScope(freight), undefined, "Basic configuration lacks entitlement");
  assert.equal(assistantScope({ ...transport, assistant: undefined }), undefined, "missing policy denies");
});

test("invalid or empty messages are rejected before invoking the provider", () => {
  const session = new Map();
  for (const input of [null, 15, {}, "", " \n ", "x".repeat(maxMessageLength + 1)]) {
    assert.equal(readMessage(input), undefined);
    const action = { ...send(input), provider() { assert.fail("provider was invoked"); } };
    assert.equal(changeConversation(session, transport, action), session);
  }
  assert.equal(readMessage("  hello  "), "hello");
});

test("local conversations are bounded and retain the newest stable message IDs", () => {
  let session = new Map();
  for (let turn = 1; turn <= 25; turn++) session = changeConversation(session, transport, send("Turn " + turn));
  const { chats } = conversationsFor(session, scope);
  assert.equal(chats[0].turns.length, 12);
  assert.equal(chats[0].turns[0].id, 14);
  assert.equal(chats[0].turns.at(-1).input, "Turn 25");
  for (let index = 0; index < 8; index++) session = changeConversation(session, transport, { kind: "new" });
  assert.equal(conversationsFor(session, scope).chats.length, 5);
  for (let user = 0; user < 12; user++) session = changeConversation(session, transport, send("hello"), "user-" + user);
  assert.equal(session.size, 8);
});

test("New Chat starts empty and previous chats remain selectable", () => {
  const first = changeConversation(new Map(), transport, send("Where is dispatch?"));
  const next = changeConversation(first, transport, { kind: "new" });
  assert.equal(conversationsFor(next, scope).currentId, 2);
  assert.deepEqual(conversationsFor(next, scope).chats[0].turns, []);
  const selected = changeConversation(next, transport, { kind: "select", id: 1 });
  assert.equal(conversationsFor(selected, scope).currentId, 1);
  assert.equal(conversationsFor(selected, scope).chats[1].turns[0].input, "Where is dispatch?");
  assert.equal(changeConversation(selected, transport, { kind: "select", id: 99 }), selected);
});

test("workspace conversations remain isolated and an ineligible transition cannot write chats", () => {
  let session = changeConversation(new Map(), transport, send("Transport conversation"));
  assert.equal(changeConversation(session, logistics, send("blocked")), session);
  session = changeConversation(session, otherCompany, send("Logistics conversation"));
  assert.equal(conversationsFor(session, scope).chats[0].turns[0].input, "Transport conversation");
  assert.equal(conversationsFor(session, assistantScope(otherCompany)).chats[0].turns[0].input, "Logistics conversation");
});

test("another user in the same entitled company starts with a separate conversation scope", () => {
  const session = changeConversation(new Map(), transport, send("Personal text"), "user-one");
  assert.deepEqual(conversationsFor(session, assistantScope(transport, "user-two")).chats[0].turns, []);
});

test("navigation accepts natural wording and registry synonyms and resolves the canonical destination", () => {
  const examples = ["Could you take me to the trucks page?", "Where are the vehicles?", "Open equipment"];
  for (const input of examples) {
    const reply = localPreview(input, { workspace: transport });
    const destination = resolvePreviewNavigation(reply.navigation, transport);
    assert.equal(destination.id, "vehicles");
    assert.equal(destination, getDestination(destination.href).destination);
  }
});

test("restricted routes remain undisclosed and stale routes are rejected at activation", () => {
  const reply = localPreview("Where are the invoices?", { workspace: transport });
  assert.ok(resolvePreviewNavigation(reply.navigation, transport));
  assert.equal(resolvePreviewNavigation(reply.navigation, otherCompany), undefined);
  assert.equal(resolvePreviewNavigation(reply.navigation, transport, "different-user"), undefined);
  assert.equal(resolvePreviewNavigation(reply.navigation, limited), undefined);
  const downgraded = { ...transport, capabilities: transport.capabilities.filter((item) => item !== "finance.view") };
  assert.equal(resolvePreviewNavigation(reply.navigation, downgraded), undefined);
  const hidden = localPreview("Where are the invoices?", { workspace: otherCompany });
  assert.equal(hidden.navigation, undefined);
  assert.doesNotMatch(hidden.text, /invoice|finance/i);
});

test("business operations and record requests produce only a limitation reply", () => {
  for (const input of ["Cancel order DT-1042", "Show me unpaid invoices", "Update the delivery ETA", "Assign a driver",
    "Send an invoice", "Split an order", "Find invoices from last week", "Create an order", "Upload a document",
    "Show me orders needing attention", "Open https://example.test/workspace", "Open All Orders and cancel DT-1042"]) {
    const reply = localPreview(input, { workspace: transport });
    assert.equal(reply.navigation, undefined);
    assert.match(reply.text, /preview/);
    assert.deepEqual(Object.keys(reply), ["text"]);
  }
});

test("user-provided markup stays literal in the session and is never echoed into a reply or URL", () => {
  const input = '<img src=x onerror="alert(1)">\n[jump](javascript:alert(1))';
  const session = changeConversation(new Map(), transport, send(input));
  const turn = conversationsFor(session, scope).chats[0].turns[0];
  assert.equal(turn.input, input);
  assert.doesNotMatch(turn.reply.text, /<img|javascript/);
  assert.equal(turn.reply.navigation, undefined);
});

test("plain Enter can submit while Shift+Enter, IME confirmation and other keys retain native behavior", () => {
  const enter = { key: "Enter", shiftKey: false, ctrlKey: false, altKey: false, metaKey: false, isComposing: false, keyCode: 13 };
  assert.equal(shouldSubmitOnEnter(enter), true);
  for (const modifier of ["shiftKey", "ctrlKey", "altKey", "metaKey", "isComposing"]) {
    assert.equal(shouldSubmitOnEnter({ ...enter, [modifier]: true }), false, modifier);
  }
  assert.equal(shouldSubmitOnEnter({ ...enter, keyCode: 229 }), false);
  assert.equal(shouldSubmitOnEnter({ ...enter, key: "a" }), false);
});

test("explicit navigation opens each approved registry destination, including Create Order preview", () => {
  const cases = {
    "Open All Orders.": "/workspace/orders",
    "Open Invoices.": "/workspace/finance/invoices",
    "Take me to the trucks page.": "/workspace/fleet/vehicles",
    "Open Dispatch Board.": "/workspace/dispatch",
    "Open Assigned Orders.": "/workspace/orders/assigned",
    "Open Pending Orders.": "/workspace/orders/pending",
    "Open Create Order.": "/workspace/orders/create",
    "Open Drivers.": "/workspace/people/drivers",
    "Open Customers.": "/workspace/business-partners/customers",
    "Go to Settings.": "/workspace/settings",
  };
  for (const [input, path] of Object.entries(cases)) {
    let openings = 0;
    const reply = completePreviewNavigation(localPreview(input, { workspace: transport }), transport, (href) => {
      openings++;
      assert.equal(href, path + "#assistant-workspace=transport");
      return true;
    });
    assert.equal(openings, 1, input);
    assert.deepEqual(reply, { text: `Opening ${getDestination(path).destination.label} in a new tab.` });
  }
});

test("ambiguous requests ask which page without opening it or naming restricted targets", () => {
  for (const input of ["Open Orders", "Open drivers or dispatch"]) {
    const ambiguous = localPreview(input, { workspace: transport });
    assert.match(ambiguous.text, /which workspace page/i);
    assert.equal(ambiguous.navigation, undefined);
  }
  const restricted = { ...transport, capabilities: transport.capabilities.filter((value) => value !== "finance.view") };
  const reply = localPreview("Open drivers or invoices", { workspace: restricted });
  assert.doesNotMatch(reply.text, /invoice/i);
  assert.equal(reply.navigation, undefined);
});

test("latest company, user, entitlement and capability govern automatic navigation and blocked-popup fallback", () => {
  const request = localPreview("Open Invoices", { workspace: transport });
  const staleWorkspaces = [otherCompany, limited, logistics, freight, {
    ...transport, capabilities: transport.capabilities.filter((value) => value !== "finance.view"),
  }];
  for (const workspace of staleWorkspaces) {
    const reply = completePreviewNavigation(request, workspace, () => assert.fail("stale navigation opened"));
    assert.equal(reply.navigation, undefined);
    assert.doesNotMatch(reply.text, /invoice/i);
  }
  const blocked = completePreviewNavigation(request, transport, () => false);
  assert.match(blocked.text, /didn.t open a new tab/i);
  assert.equal(resolvePreviewNavigation(blocked.navigation, transport).id, "invoices");
});

test("the receiving tab validates its own scope, canonical route and effective capabilities", () => {
  const invoice = "/workspace/finance/invoices";
  assert.equal(readAssistantTabEntry(invoice, "#workspace-main"), undefined);
  const entry = readAssistantTabEntry(invoice, "#assistant-workspace=transport");
  assert.equal(entry.workspace, transport);
  assert.equal(assistantScope(entry.workspace), scope);
  for (const hash of ["freight", "transport-limited-ai", "logistics", "unknown", "transport&user=other"]) {
    assert.equal(readAssistantTabEntry(invoice, "#assistant-workspace=" + hash).workspace, undefined);
  }
  assert.equal(readAssistantTabEntry("/showcase", "#assistant-workspace=transport").workspace, undefined);
  assert.equal(readAssistantTabEntry("//example.test/workspace/orders", "#assistant-workspace=transport").workspace, undefined);
});

test("automatic tab handling detaches opener before loading the destination and admits browser blocking", (t) => {
  const tab = {
    opener: {},
    location: { replace(href) {
      assert.equal(tab.opener, null);
      assert.equal(href, "/workspace/orders#assistant-workspace=transport");
    } },
  };
  const open = t.mock.fn((url, target) => {
    assert.equal(url, "about:blank");
    assert.equal(target, "_blank");
    return tab;
  });
  globalThis.window = { open };
  t.after(() => { delete globalThis.window; });
  assert.equal(openAssistantTab("/workspace/orders#assistant-workspace=transport"), true);
  assert.equal(open.mock.callCount(), 1);
  globalThis.window.open = () => null;
  assert.equal(openAssistantTab("/workspace/orders#assistant-workspace=transport"), false);
});
