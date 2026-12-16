import Link from "next/link";
import type { ReactNode } from "react";
import { ThemeSelect } from "@/components/display-preferences";
import { Card } from "@/components/ui/surface";

export function AccessFrame({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <div className="min-h-dvh bg-background">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-5 py-3 sm:px-8">
          <Link href="/" className="rounded-sm text-lg font-semibold tracking-tight">SumiTech TMS</Link>
          <div className="w-36"><ThemeSelect /></div>
        </div>
      </header>
      <main className="mx-auto max-w-lg px-4 py-8 sm:px-5 sm:py-16">
        <Card className="p-5 sm:p-8">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
          {description && <p className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p>}
          <div className="mt-6">{children}</div>
        </Card>
      </main>
    </div>
  );
}
