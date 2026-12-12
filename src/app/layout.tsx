import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ThemeProvider } from "@/components/theme-provider";
import { DEFAULT_DENSITY, initializeDensity } from "@/lib/density";
import { initializeThemePreference } from "@/lib/theme";
import "./globals.css";

export const metadata: Metadata = {
  title: "SumiTech TMS",
  description: "AI-powered Transportation Management System",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-density={DEFAULT_DENSITY} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: initializeThemePreference + "\n" + initializeDensity }} />
      </head>
      <body className="bg-background font-sans text-foreground antialiased">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
