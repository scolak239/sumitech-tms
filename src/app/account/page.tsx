import { headers } from "next/headers";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { buttonVariants } from "@/components/ui/button";
import { AccessFrame } from "@/features/auth/access-frame";
import { SessionControls } from "@/features/auth/session-controls";
import { readAccount } from "@/server/auth/identity";

export const metadata = { title: "Account | SumiTech TMS", robots: { index: false, follow: false }, referrer: "no-referrer" as const };

const displayDate = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" });

export default async function AccountPage() {
  if (process.env.NODE_ENV !== "development") notFound();
  const account = await readAccount(await headers());
  if (account.status === "anonymous") redirect(account.hadCookie ? "/auth/login?status=expired" : "/auth/login");
  if (account.status === "unavailable") {
    return <AccessFrame title="Account unavailable"><p role="status">Account services are temporarily unavailable. Try again later.</p></AccessFrame>;
  }
  const { identity, sessions } = account;
  return (
    <AccessFrame title="Your account">
      <p className="break-all font-medium">{identity.name}</p>
      <p className="break-all text-sm text-muted-foreground">{identity.email}</p>
      <Link prefetch={false} className={buttonVariants({ variant: "outline", className: "mt-4" })} href="/account/companies">Your companies</Link>
      <SessionControls sessions={sessions.map((session) => ({
        id: session.id,
        started: displayDate.format(session.createdAt) + " UTC",
        seen: displayDate.format(session.last_seen_at) + " UTC",
        current: session.id === identity.sessionId,
      }))} />
    </AccessFrame>
  );
}
