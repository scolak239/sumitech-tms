const storageKey = "sumitech-remembered-email";

function normalizeEmail(value: string) {
  const email = value.trim();
  return email.length <= 254 && /^[^\s@]+@[^\s@]+$/.test(email) ? email : "";
}

export function readRememberedEmail() {
  try {
    return normalizeEmail(window.localStorage.getItem(storageKey) ?? "");
  } catch {
    return "";
  }
}

export function writeRememberedEmail(value: string) {
  const email = normalizeEmail(value);
  try {
    if (email) window.localStorage.setItem(storageKey, email);
    else window.localStorage.removeItem(storageKey);
  } catch {
    // Sign-in can continue when browser storage is unavailable.
  }
}
