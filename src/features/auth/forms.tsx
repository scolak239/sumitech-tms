"use client";

import { Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { Button, IconButton } from "@/components/ui/button";
import { Checkbox, FieldError, Input, Label } from "@/components/ui/fields";
import { readRememberedEmail, writeRememberedEmail } from "./remembered-email";

type Result = { ok?: boolean; message?: string; field?: string; state?: string; signedOut?: boolean };
export type AccessScreen = "login" | "forgot-password" | "reset-password" | "verify-email" | "invitation";

export async function postAccess(operation: string, values: object): Promise<Result> {
  try {
    const response = await fetch("/api/access/" + operation, {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    return await response.json() as Result;
  } catch {
    return { message: "Account services are temporarily unavailable. Try again later." };
  }
}

const linkStyle = "rounded-sm font-medium text-selected-foreground underline-offset-4 hover:underline";
const subscribeToMount = () => () => {};
const mounted = () => true;
const server = () => false;
const emptyEmail = () => "";

function PasswordField({ fresh, error }: { fresh: boolean; error?: string }) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="grid gap-1.5">
      <Label htmlFor="password">{fresh ? "New password" : "Password"}</Label>
      <div className="relative">
        <Input
          id="password" name="password" type={visible ? "text" : "password"} className="pe-12"
          autoComplete={fresh ? "new-password" : "current-password"} required maxLength={128}
          minLength={fresh ? 15 : undefined} aria-invalid={Boolean(error)}
          aria-describedby={error ? "password-error" : fresh ? "password-hint" : undefined}
        />
        <IconButton
          variant="ghost" label={visible ? "Hide password" : "Show password"} aria-controls="password"
          className="absolute inset-y-0 end-0" onClick={() => setVisible((current) => !current)}
        >
          {visible ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
        </IconButton>
      </div>
      {fresh && <p id="password-hint" className="text-meta text-muted-foreground">Use 15 to 128 characters. A passphrase is welcome.</p>}
      {error && <FieldError id="password-error">{error}</FieldError>}
    </div>
  );
}

export function AccessForm({ screen, notice }: { screen: AccessScreen; notice?: string }) {
  const login = screen === "login";
  const ready = useSyncExternalStore(subscribeToMount, mounted, server);
  const savedEmail = useSyncExternalStore(subscribeToMount, login ? readRememberedEmail : emptyEmail, emptyEmail);
  const [rememberEmail, setRememberEmail] = useState<boolean>();
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<Result>();
  const [success, setSuccess] = useState(notice);
  const [invite, setInvite] = useState("checking");
  const message = useRef<HTMLParagraphElement>(null);
  const token = useRef("");
  const form = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (screen !== "invitation") return;
    let requestId = 0;
    function inspectInvitation() {
      if (location.hash) {
        token.current = new URLSearchParams(location.hash.slice(1)).get("token") ?? "";
        history.replaceState(history.state, "", location.pathname + location.search);
      }
      const current = ++requestId;
      void postAccess("inspect-invitation", { token: token.current }).then((result) => {
        if (current === requestId) setInvite(result.state ?? "unavailable");
      });
    }
    inspectInvitation();
    window.addEventListener("hashchange", inspectInvitation);
    return () => {
      requestId++;
      window.removeEventListener("hashchange", inspectInvitation);
    };
  }, [screen]);

  useEffect(() => {
    if (failure?.field) {
      const field = form.current?.elements.namedItem(failure.field);
      if (field instanceof HTMLElement) {
        field.focus();
        return;
      }
    }
    if (failure || success) message.current?.focus();
  }, [failure, success]);

  const forgot = screen === "forgot-password";
  const reset = screen === "reset-password";
  const verifying = screen === "verify-email";
  const inviting = screen === "invitation";
  const operation = login ? "login" : forgot ? "send-reset" : reset ? "reset" : verifying ? "verify" : "accept-invitation";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const { rememberEmail: saveEmail, ...data } = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setFailure(undefined);
    setSuccess(undefined);
    const result = await postAccess(operation, { ...data, rememberMe: data.rememberMe === "on", token: token.current });
    setBusy(false);
    if (result.message) {
      setFailure(result);
      return;
    }
    if (inviting) {
      setInvite(result.state ?? "unavailable");
      if (result.state === "accepted") window.location.replace("/auth/verify-email?status=invited");
    } else if (login) {
      if (result.ok && typeof data.email === "string") {
        writeRememberedEmail(saveEmail === "on" ? data.email : "");
      }
      window.location.replace("/account");
    } else if (reset || verifying) {
      window.location.replace(reset ? "/auth/login?status=reset" : "/auth/login?status=verified");
    } else {
      setSuccess("If an account matches this email, a reset code will be sent.");
    }
  }

  async function sendVerificationCode() {
    const email = form.current?.elements.namedItem("email");
    if (!(email instanceof HTMLInputElement) || !email.reportValidity()) return;
    setBusy(true);
    setFailure(undefined);
    setSuccess(undefined);
    const result = await postAccess("send-verification", { email: email.value });
    setBusy(false);
    if (result.message) setFailure(result);
    else setSuccess("If verification is needed, a code will be sent to this email.");
  }

  if (inviting && invite !== "ready") {
    const explanation = invite === "checking" ? "Checking your invitation…"
      : invite === "expired" ? "This invitation has expired. Ask the person who invited you for a new one."
      : invite === "accepted" ? "Your invitation was accepted. Continue to verify your email."
      : invite === "unavailable" ? "Account services are temporarily unavailable. Try again later."
      : "This invitation is invalid, revoked, or already used.";
    return (
      <div className="space-y-4 text-sm">
        <p role="status">{explanation}</p>
        {invite !== "checking" && (
          <Link className={linkStyle} href={invite === "accepted" ? "/auth/verify-email" : "/auth/login"}>
            {invite === "accepted" ? "Verify email" : "Back to sign in"}
          </Link>
        )}
      </div>
    );
  }

  return (
    <div className="grid gap-5">
      {(failure?.message && !failure.field || success) && (
        <p ref={message} role={failure ? "alert" : "status"} tabIndex={-1}
          className={failure ? "rounded-control bg-status-error p-3 text-sm text-status-error-foreground" : "rounded-control bg-status-info p-3 text-sm text-status-info-foreground"}>
          {failure?.message ?? success}
        </p>
      )}
      <form ref={form} method="post" action={"/api/access/" + operation} onSubmit={submit} className="grid gap-4.5">
        {inviting ? (
          <div className="grid gap-1.5">
            <Label htmlFor="name">Name</Label>
            <Input id="name" name="name" autoComplete="name" required maxLength={80}
              aria-invalid={failure?.field === "name"} aria-describedby={failure?.field === "name" ? "name-error" : undefined} />
            {failure?.field === "name" && <FieldError id="name-error">{failure.message}</FieldError>}
          </div>
        ) : (
          <div className="grid gap-1.5">
            <Label htmlFor="email">Email address</Label>
            <Input id="email" name="email" type="email" autoComplete={login ? "username" : "email"}
              defaultValue={login ? savedEmail : undefined} required maxLength={254}
              aria-invalid={failure?.field === "email"} aria-describedby={failure?.field === "email" ? "email-error" : undefined} />
            {failure?.field === "email" && <FieldError id="email-error">{failure.message}</FieldError>}
          </div>
        )}
        {verifying && (
          <Button className="justify-self-start" variant="outline" onClick={() => void sendVerificationCode()} disabled={busy || !ready}>
            Send verification code
          </Button>
        )}
        {(reset || verifying) && (
          <div className="grid gap-1.5">
            <Label htmlFor="code">{reset ? "Reset code" : "Verification code"}</Label>
            <Input id="code" name="code" required pattern="[0-9]{8}" inputMode="numeric" autoComplete="one-time-code" maxLength={8}
              aria-invalid={failure?.field === "code"} aria-describedby={failure?.field === "code" ? "code-error" : undefined} />
            {failure?.field === "code" && <FieldError id="code-error">{failure.message}</FieldError>}
          </div>
        )}
        {(login || reset || inviting) && <PasswordField fresh={!login} error={failure?.field === "password" ? failure.message : undefined} />}
        {login && (
          <div className="flex flex-wrap items-center justify-between gap-x-3 text-sm">
            <div className="flex flex-wrap gap-x-3">
              <label className="inline-flex min-h-control items-center gap-2"><Checkbox name="rememberMe" /> Remember me</label>
              <label className="inline-flex min-h-control items-center gap-2">
                <Checkbox name="rememberEmail" checked={rememberEmail ?? Boolean(savedEmail)} disabled={!ready || busy}
                  onChange={(event) => {
                    const checked = event.currentTarget.checked;
                    setRememberEmail(checked);
                    if (!checked) writeRememberedEmail("");
                  }} />
                Remember email
              </label>
            </div>
            <Link className={`inline-flex min-h-control items-center ${linkStyle}`} href="/auth/forgot-password">Forgot password?</Link>
          </div>
        )}
        <Button type="submit" loading={busy} disabled={!ready} className="w-full">
          {login ? "Sign in" : forgot ? "Send reset code" : reset ? "Reset password" : verifying ? "Verify email" : "Accept invitation"}
        </Button>
      </form>
      <div className="flex flex-wrap justify-between gap-3 text-sm">
        {login ? <Link className={linkStyle} href="/auth/verify-email">Verify email</Link>
          : <Link className={linkStyle} href="/auth/login">Back to sign in</Link>}
        {forgot && <Link className={linkStyle} href="/auth/reset-password">Enter reset code</Link>}
        {reset && <Link className={linkStyle} href="/auth/forgot-password">Request a new code</Link>}
      </div>
    </div>
  );
}
