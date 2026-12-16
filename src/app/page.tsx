import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { WorkspaceEntry } from "@/features/workspace/workspace-entry";

export default function Home() {
  return (
    <main className="grid min-h-dvh place-items-center px-5 py-12 sm:px-10">
      <section
        aria-labelledby="product-name"
        className="w-full max-w-3xl rounded-3xl border border-border bg-surface p-7 shadow-panel sm:p-14"
      >
        <p className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
          <span aria-hidden="true" className="size-2 rounded-full bg-status-success-foreground" />
          Development Environment
        </p>
        <h1
          id="product-name"
          className="mt-6 text-4xl font-semibold tracking-tight text-balance sm:text-6xl"
        >
          SumiTech TMS
        </h1>
        <p className="mt-3 text-lg leading-relaxed text-pretty text-muted-foreground">
          AI-powered Transportation Management System
        </p>
        <p className="mt-10 border-t border-border pt-5 text-sm font-medium text-muted-foreground">
          M01 - Project Foundation
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <WorkspaceEntry />
          {process.env.NODE_ENV === "development" && (
            <>
              <Link href="/auth/login" className={buttonVariants({ variant: "outline" })}>Sign in to a local test account</Link>
              <Link href="/dev/components" className={buttonVariants({ variant: "outline" })}>
                Open component showcase <ArrowRight aria-hidden="true" />
              </Link>
            </>
          )}
        </div>
      </section>
    </main>
  );
}
