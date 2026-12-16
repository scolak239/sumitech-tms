import assert from "node:assert/strict";
import { test } from "node:test";
import { readRememberedEmail, writeRememberedEmail } from "../.cache/auth-preference-tests/remembered-email.js";

function installBrowser(t, localStorage) {
  const previous = Object.getOwnPropertyDescriptor(globalThis, "window");
  Object.defineProperty(globalThis, "window", { configurable: true, value: { localStorage } });
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, "window", previous);
    else delete globalThis.window;
  });
}

test("Remember email is off by default and stores only an opted-in address", (t) => {
  const values = new Map();
  installBrowser(t, {
    getItem: (key) => values.get(key),
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key),
  });
  assert.equal(readRememberedEmail(), "");
  const email = "reviewer@example.test";
  writeRememberedEmail(email);
  assert.equal(readRememberedEmail(), email);
  assert.deepEqual([...values.values()], [email]);

  writeRememberedEmail("");
  assert.equal(readRememberedEmail(), "");
  assert.equal(values.size, 0);
});

test("invalid saved email is ignored and invalid writes remove the preference", (t) => {
  let value = "invalid";
  installBrowser(t, {
    getItem: () => value,
    setItem: (_key, next) => { value = next; },
    removeItem: () => { value = null; },
  });
  assert.equal(readRememberedEmail(), "");
  writeRememberedEmail("  reviewer@example.test  ");
  assert.equal(value, "reviewer@example.test");
  writeRememberedEmail("invalid");
  assert.equal(value, null);
});

test("blocked browser storage leaves the preference off and permits sign-in", (t) => {
  function unavailable() { throw new Error("Storage is blocked."); }
  installBrowser(t, { getItem: unavailable, setItem: unavailable, removeItem: unavailable });
  assert.equal(readRememberedEmail(), "");
  assert.doesNotThrow(() => writeRememberedEmail("reviewer@example.test"));
  assert.doesNotThrow(() => writeRememberedEmail(""));
});
