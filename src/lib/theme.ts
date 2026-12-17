export const themeStorageKey = "sumitech-theme";

export function repairThemePreference(storageKey: string) {
  try {
    const theme = localStorage.getItem(storageKey);
    if (theme !== null && theme !== "system" && theme !== "light" && theme !== "dark") {
      localStorage.removeItem(storageKey);
    }
  } catch {
    // The theme provider can still use the system preference when storage is unavailable.
  }
}

export const initializeThemePreference = `(${repairThemePreference.toString()})(${JSON.stringify(themeStorageKey)});`;
