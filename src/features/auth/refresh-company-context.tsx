"use client";

import { useEffect } from "react";

export function RefreshCompanyContext() {
  useEffect(() => {
    function revalidate(event: PageTransitionEvent) {
      if (event.persisted) window.location.reload();
    }
    window.addEventListener("pageshow", revalidate);
    return () => window.removeEventListener("pageshow", revalidate);
  }, []);
  return null;
}
