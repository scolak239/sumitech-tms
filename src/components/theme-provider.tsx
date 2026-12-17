"use client";

import { useLayoutEffect, useState, type ReactNode } from "react";
import { ThemeProvider as NextThemeProvider } from "next-themes";
import { DENSITY_STORAGE_KEY, initializeDensity, restoreDensityPreference } from "@/lib/density";
import { initializeThemePreference, repairThemePreference, themeStorageKey } from "@/lib/theme";

const appearanceScriptId = "sumitech-appearance";

function hasDocumentBootstrap() {
  return typeof document === "undefined" || document.getElementById(appearanceScriptId) !== null;
}

export function AppearanceBootstrap() {
  const [documentBootstrap] = useState(hasDocumentBootstrap);
  if (!documentBootstrap) return null;
  return (
    <script id={appearanceScriptId} dangerouslySetInnerHTML={{ __html: initializeThemePreference + "\n" + initializeDensity }} />
  );
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [documentBootstrap] = useState(hasDocumentBootstrap);
  const [appearanceReady, setAppearanceReady] = useState(documentBootstrap);

  useLayoutEffect(() => {
    if (documentBootstrap) return;
    // Next.js can mount a denial page in the browser with no server-rendered appearance scripts.
    repairThemePreference(themeStorageKey);
    restoreDensityPreference(DENSITY_STORAGE_KEY);
    setAppearanceReady(true);
  }, [documentBootstrap]);

  if (!appearanceReady) return null;
  return (
    <NextThemeProvider
      attribute="data-theme"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
      storageKey={themeStorageKey}
      scriptProps={documentBootstrap ? undefined : { type: "text/plain" }}
    >
      {children}
    </NextThemeProvider>
  );
}
