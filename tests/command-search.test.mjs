import assert from "node:assert/strict";
import { test } from "node:test";
import { getCommandGroups, getWorkspaceCommands } from "../.cache/command-search-tests/command-search.js";
import { getDemoWorkspace } from "../.cache/command-search-tests/demo-workspaces.js";

function search(query, workspaceId = "transport") {
  const eligible = getWorkspaceCommands(getDemoWorkspace(workspaceId));
  return getCommandGroups(eligible, query, []).flatMap(({ commands }) => commands.map(({ label }) => label));
}

for (const [query, expected] of [
  ["drvier", ["Drivers"]],
  ["dirver", ["Drivers"]],
  ["vehcile", ["Vehicles"]],
  ["invocie", ["Invoices"]],
  ["dispach", ["Dispatch Board"]],
  ["acounting", ["Invoices", "Expenses", "Payments", "Profitability"]],
  ["trailr", ["Trailers"]],
  ["costumer", ["Customers"]],
  ["xyz123", []],
  ["drivver", ["Drivers"]],
  ["drivrr", ["Drivers"]],
  ["drviers", ["Drivers"]],
  ["dispatches", ["Dispatch Board"]],
]) {
  test(`searching ${query} returns the expected commands`, () => {
    assert.deepEqual(search(query), expected);
  });
}

test("misspelled orders retrieves only order destinations in stable order", () => {
  const expected = ["All Orders", "Pending Orders", "Assigned Orders", "Completed Orders", "Cancelled Orders", "Create Order"];
  assert.deepEqual(search("ordres"), expected);
  assert.deepEqual(search("ORDRES"), expected);
});

test("direct labels, synonyms, prefixes, and multi-word matches retain priority", () => {
  assert.deepEqual(search("invoices"), ["Invoices"]);
  assert.deepEqual(search("billing"), ["Invoices"]);
  assert.deepEqual(search("pend"), ["Pending Orders"]);
  assert.equal(search("  pEnDiNg   OrDeRs  ")[0], "Pending Orders");
  assert.equal(search("orders pending")[0], "Pending Orders");
  assert.equal(search("new shipment")[0], "Create Order");
  assert.deepEqual(search("assigned"), ["Assigned Orders", "Pending Orders"]);
  assert.deepEqual(search("accounting"), search("acounting"));
});

test("short and identifier-like inputs avoid fuzzy expansion", () => {
  assert.deepEqual(search("drx"), []);
  assert.deepEqual(search("glx"), []);
  assert.deepEqual(search("driv3r"), []);
  assert.deepEqual(search("GPS"), ["Live Tracking"]);
});

test("fuzzy matches only use destinations eligible for the active workspace", () => {
  assert.deepEqual(search("acounting", "logistics"), []);
  assert.deepEqual(search("invocie", "logistics"), []);
  assert.deepEqual(search("trakcing"), ["Live Tracking"]);
  assert.deepEqual(search("trakcing", "logistics"), []);
  assert.deepEqual(search("shimpent"), ["Create Order"]);
  assert.deepEqual(search("shimpent", "logistics"), []);
  assert.deepEqual(search("vehcile", "freight"), []);
  assert.deepEqual(search("trailr", "freight"), []);
  assert.deepEqual(search("drvier", "freight"), ["Drivers"]);
});
