export function browserPreference<Value>(
  key: string,
  normalize: (value: string | null) => Value,
  serialize: (value: Value) => string = JSON.stringify,
) {
  const fallback = normalize(null);
  const listeners = new Set<() => void>();
  let cached = { raw: null as string | null, value: fallback };
  let temporary: string | undefined;

  function getSnapshot() {
    let raw: string | null;
    try {
      raw = temporary ?? window.localStorage.getItem(key);
    } catch {
      return cached.value;
    }
    if (raw !== cached.raw) cached = { raw, value: normalize(raw) };
    return cached.value;
  }

  function notify() {
    listeners.forEach((listener) => listener());
  }

  function onStorage(event: StorageEvent) {
    if (event.key === key || event.key === null) {
      temporary = undefined;
      notify();
    }
  }

  function subscribe(listener: () => void) {
    if (!listeners.size) window.addEventListener("storage", onStorage);
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
      if (!listeners.size) window.removeEventListener("storage", onStorage);
    };
  }

  function set(value: Value) {
    const raw = serialize(value);
    try {
      window.localStorage.setItem(key, raw);
      temporary = undefined;
    } catch {
      temporary = raw;
    }
    notify();
  }

  return {
    getSnapshot,
    getServerSnapshot: () => fallback,
    subscribe,
    set,
    update(change: (value: Value) => Value) {
      set(change(getSnapshot()));
    },
  };
}
