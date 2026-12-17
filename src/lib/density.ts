export const DEFAULT_DENSITY = "comfortable";
export const DENSITY_STORAGE_KEY = "sumitech-density";
export const DENSITY_CHANGE_EVENT = "sumitech-density-change";

export type Density = "comfortable" | "compact";

export function normalizeDensity(value: string | null | undefined): Density {
  return value === "compact" ? "compact" : DEFAULT_DENSITY;
}

export function getDefaultDensity(): Density {
  return DEFAULT_DENSITY;
}

export function getDensity(): Density {
  return normalizeDensity(document.documentElement.dataset.density);
}

export function restoreDensityPreference(storageKey: string) {
  try {
    if (localStorage.getItem(storageKey) === "compact") {
      document.documentElement.dataset.density = "compact";
    }
  } catch {
    // The document starts with comfortable density.
  }
}

export const initializeDensity = `(${restoreDensityPreference.toString()})(${JSON.stringify(DENSITY_STORAGE_KEY)});`;

export function setDensity(density: Density) {
  document.documentElement.dataset.density = density;
  try {
    window.localStorage.setItem(DENSITY_STORAGE_KEY, density);
  } catch {
    // Keep the selected density usable when storage is unavailable.
  }
  window.dispatchEvent(new Event(DENSITY_CHANGE_EVENT));
}

export function subscribeToDensity(listener: () => void) {
  function onStorage(event: StorageEvent) {
    if (event.key === DENSITY_STORAGE_KEY || event.key === null) {
      document.documentElement.dataset.density = normalizeDensity(event.newValue);
      listener();
    }
  }

  window.addEventListener("storage", onStorage);
  window.addEventListener(DENSITY_CHANGE_EVENT, listener);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(DENSITY_CHANGE_EVENT, listener);
  };
}
