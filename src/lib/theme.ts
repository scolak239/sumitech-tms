export const themeStorageKey = "sumitech-theme";

// Repair outdated or malformed values before the theme provider applies the stored preference.
export const initializeThemePreference = `try {
  const key = ${JSON.stringify(themeStorageKey)};
  const theme = localStorage.getItem(key);
  if (theme !== null && theme !== "system" && theme !== "light" && theme !== "dark") {
    localStorage.removeItem(key);
  }
} catch {}`;
