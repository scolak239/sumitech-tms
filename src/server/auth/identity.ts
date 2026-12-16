import "server-only";

import { getAuthRuntime, type AuthRuntime, verifyAuthDatabase } from "./runtime";

export async function getActiveIdentity(runtime: AuthRuntime, headers: Headers) {
  const sessionHeaders = new Headers();
  const cookie = headers.get("cookie");
  if (!cookie) return null;
  sessionHeaders.set("cookie", cookie);
  const entry = await runtime.auth.api.getSession({ headers: sessionHeaders });
  if (!entry || !entry.user.emailVerified) return null;

  const result = await runtime.pool.query<{ id: string; email: string; name: string }>(`
    update sumitech_auth.sessions s set last_seen_at = statement_timestamp()
    from sumitech_auth.users u
    where s.id = $1 and u.id = s."userId" and u.disabled_at is null and u."emailVerified"
      and s."expiresAt" > statement_timestamp() and s.last_seen_at > statement_timestamp() - interval '30 minutes'
    returning u.id, u.email, u.name
  `, [entry.session.id]);
  const identity = result.rows[0];
  return identity ? { ...identity, sessionId: entry.session.id } : null;
}

export async function readAccount(headers: Headers) {
  try {
    const runtime = getAuthRuntime();
    if (!runtime) return { status: "unavailable" } as const;
    await verifyAuthDatabase(runtime.pool);
    const identity = await getActiveIdentity(runtime, headers);
    if (!identity) return { status: "anonymous", hadCookie: headers.get("cookie")?.includes("sumitech.session_token=") } as const;
    const { rows } = await runtime.pool.query<{ id: string; createdAt: Date; last_seen_at: Date }>(`
      select id, "createdAt", last_seen_at from sumitech_auth.sessions
      where "userId" = $1 and "expiresAt" > statement_timestamp()
        and last_seen_at > statement_timestamp() - interval '30 minutes'
      order by last_seen_at desc limit 25
    `, [identity.id]);
    return { status: "active", identity, sessions: rows } as const;
  } catch {
    return { status: "unavailable" } as const;
  }
}
