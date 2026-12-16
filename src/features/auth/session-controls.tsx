"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { postAccess } from "./forms";

type Session = { id: string; started: string; seen: string; current: boolean };

export function SessionControls({ sessions }: { sessions: Session[] }) {
  const router = useRouter();
  const [pending, setPending] = useState("");
  const [feedback, setFeedback] = useState<{ text: string; error: boolean }>();

  async function submit(operation: string, sessionId?: string) {
    setFeedback(undefined);
    setPending(sessionId ?? operation);
    const result = await postAccess(operation, { sessionId });
    setPending("");
    if (result.message) {
      setFeedback({ text: result.message, error: true });
    } else if (result.signedOut) {
      window.location.replace("/auth/login?status=signedout");
    } else {
      setFeedback({ text: "Session signed out.", error: false });
      router.refresh();
    }
  }

  return (
    <section aria-labelledby="sessions-heading" className="mt-5 grid gap-3 border-t border-border pt-5">
      <h2 id="sessions-heading" className="font-semibold">Active sessions</h2>
      {feedback && <p role={feedback.error ? "alert" : "status"} className="text-sm">{feedback.text}</p>}
      <ul className="grid gap-2">
        {sessions.map((session) => (
          <li key={session.id} className="flex flex-wrap items-center justify-between gap-2 rounded-control border border-border p-3">
            <div className="text-sm">
              <p className="font-medium">{session.current ? "This session" : "Other session"}</p>
              <p className="text-meta text-muted-foreground">Started {session.started} · Active {session.seen}</p>
            </div>
            {!session.current && (
              <Button variant="outline" disabled={Boolean(pending)} loading={pending === session.id}
                aria-label={`Sign out session started ${session.started}`} onClick={() => void submit("revoke-session", session.id)}>
                Sign out
              </Button>
            )}
          </li>
        ))}
      </ul>
      <div className="mt-2 flex flex-wrap gap-2">
        <Button disabled={Boolean(pending)} loading={pending === "logout"} onClick={() => void submit("logout")}>Sign out</Button>
        <Button variant="outline" disabled={Boolean(pending)} loading={pending === "revoke-all"} onClick={() => void submit("revoke-all")}>Sign out all sessions</Button>
      </div>
    </section>
  );
}
