CREATE SCHEMA sumitech_auth;
REVOKE ALL ON SCHEMA sumitech_auth FROM PUBLIC;
GRANT USAGE ON SCHEMA sumitech_auth TO sumitech_auth, sumitech_backup;
GRANT USAGE ON SCHEMA sumitech TO sumitech_auth;
GRANT INSERT (id) ON sumitech.user_identities TO sumitech_auth;
--> statement-breakpoint
CREATE TABLE sumitech_auth.users (
  id uuid PRIMARY KEY REFERENCES sumitech.user_identities (id),
  name text NOT NULL,
  email text UNIQUE NOT NULL CHECK (email = lower(email)),
  "emailVerified" boolean NOT NULL DEFAULT false,
  image text,
  "createdAt" timestamptz NOT NULL DEFAULT statement_timestamp(),
  "updatedAt" timestamptz NOT NULL DEFAULT statement_timestamp(),
  disabled_at timestamptz
);
CREATE TABLE sumitech_auth.accounts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "userId" uuid NOT NULL REFERENCES sumitech_auth.users (id) ON DELETE CASCADE,
  "accountId" text NOT NULL,
  "providerId" text NOT NULL,
  password text,
  "accessToken" text,
  "refreshToken" text,
  "idToken" text,
  "accessTokenExpiresAt" timestamptz,
  "refreshTokenExpiresAt" timestamptz,
  scope text,
  "createdAt" timestamptz NOT NULL DEFAULT statement_timestamp(),
  "updatedAt" timestamptz NOT NULL DEFAULT statement_timestamp(),
  UNIQUE ("providerId", "accountId")
);
CREATE INDEX auth_accounts_user ON sumitech_auth.accounts ("userId");
CREATE TABLE sumitech_auth.sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "userId" uuid NOT NULL REFERENCES sumitech_auth.users (id) ON DELETE CASCADE,
  token text UNIQUE NOT NULL,
  "expiresAt" timestamptz NOT NULL,
  "createdAt" timestamptz NOT NULL DEFAULT statement_timestamp(),
  "updatedAt" timestamptz NOT NULL DEFAULT statement_timestamp(),
  "ipAddress" text,
  "userAgent" text,
  last_seen_at timestamptz NOT NULL DEFAULT statement_timestamp()
);
CREATE INDEX auth_sessions_user ON sumitech_auth.sessions ("userId");
CREATE TABLE sumitech_auth.verifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  identifier text UNIQUE NOT NULL,
  value text NOT NULL,
  "expiresAt" timestamptz NOT NULL,
  "createdAt" timestamptz NOT NULL DEFAULT statement_timestamp(),
  "updatedAt" timestamptz NOT NULL DEFAULT statement_timestamp()
);
--> statement-breakpoint
CREATE TABLE sumitech_auth.invitations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL CHECK (email = lower(email)),
  token_digest text UNIQUE NOT NULL CHECK (token_digest ~ '^[0-9a-f]{64}$'),
  created_at timestamptz NOT NULL DEFAULT statement_timestamp(),
  expires_at timestamptz NOT NULL,
  revoked_at timestamptz,
  accepted_at timestamptz,
  accepted_user_id uuid REFERENCES sumitech_auth.users (id),
  CHECK ((accepted_at IS NULL) = (accepted_user_id IS NULL))
);
CREATE UNIQUE INDEX auth_one_open_invitation ON sumitech_auth.invitations (email)
  WHERE accepted_at IS NULL AND revoked_at IS NULL;
CREATE TABLE sumitech_auth.rate_buckets (
  key text PRIMARY KEY,
  hit_count integer NOT NULL CHECK (hit_count > 0),
  expires_at timestamptz NOT NULL
);
CREATE INDEX auth_rate_expiration ON sumitech_auth.rate_buckets (expires_at);
CREATE TABLE sumitech_auth.audit_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  scope text NOT NULL DEFAULT 'authentication' CHECK (scope = 'authentication'),
  actor_kind text NOT NULL CHECK (actor_kind IN ('anonymous', 'user', 'local_operator', 'system')),
  actor_id uuid REFERENCES sumitech.user_identities (id),
  subject_id uuid REFERENCES sumitech.user_identities (id),
  action text NOT NULL CHECK (action IN (
    'login', 'logout', 'password_reset_requested', 'password_reset', 'verification_requested',
    'email_verified', 'invitation_issued', 'invitation_revoked', 'invitation_accepted',
    'session_revoked', 'sessions_revoked', 'session_ended', 'request_limited',
    'account_locked', 'account_unlocked', 'account_disabled', 'account_enabled'
  )),
  outcome text NOT NULL CHECK (outcome IN ('success', 'denied', 'accepted')),
  source text NOT NULL CHECK (source IN ('web', 'local_operator', 'database')),
  occurred_at timestamptz NOT NULL DEFAULT statement_timestamp(),
  recorded_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  CHECK ((actor_kind = 'user') = (actor_id IS NOT NULL))
);
--> statement-breakpoint
CREATE FUNCTION sumitech_auth.guard_session() RETURNS trigger
  LANGUAGE plpgsql SET search_path = pg_catalog AS $$
BEGIN
  PERFORM 1 FROM sumitech_auth.users
    WHERE id = NEW."userId" AND disabled_at IS NULL AND "emailVerified" FOR SHARE;
  IF NOT FOUND THEN
    RAISE EXCEPTION USING ERRCODE = '42501', MESSAGE = 'Account unavailable';
  END IF;
  RETURN NEW;
END
$$;
CREATE TRIGGER auth_guard_session BEFORE INSERT ON sumitech_auth.sessions
  FOR EACH ROW EXECUTE FUNCTION sumitech_auth.guard_session();

CREATE FUNCTION sumitech_auth.audit_authentication() RETURNS trigger
  LANGUAGE plpgsql SET search_path = pg_catalog AS $$
DECLARE
  event_action text;
  event_actor uuid;
BEGIN
  IF TG_TABLE_NAME = 'sessions' THEN
    IF TG_OP = 'INSERT' THEN
      INSERT INTO sumitech_auth.audit_events (actor_kind, actor_id, subject_id, action, outcome, source)
        VALUES ('user', NEW."userId", NEW."userId", 'login', 'success', 'web');
      RETURN NEW;
    END IF;
    event_action := nullif(current_setting('sumitech.auth_action', true), '');
    IF event_action IN ('logout', 'session_revoked', 'sessions_revoked') THEN
      event_actor := OLD."userId";
    ELSE
      event_action := 'session_ended';
    END IF;
    INSERT INTO sumitech_auth.audit_events (actor_kind, actor_id, subject_id, action, outcome, source)
      VALUES (CASE WHEN event_actor IS NULL THEN 'system' ELSE 'user' END,
        event_actor, OLD."userId", event_action, 'success', 'database');
    RETURN OLD;
  END IF;
  IF TG_TABLE_NAME = 'users' AND NEW."emailVerified" THEN
    INSERT INTO sumitech_auth.audit_events (actor_kind, actor_id, subject_id, action, outcome, source)
      VALUES ('user', NEW.id, NEW.id, 'email_verified', 'success', 'web');
  ELSIF TG_TABLE_NAME = 'accounts' AND NEW."providerId" = 'credential' THEN
    INSERT INTO sumitech_auth.audit_events (actor_kind, actor_id, subject_id, action, outcome, source)
      VALUES ('user', NEW."userId", NEW."userId", 'password_reset', 'success', 'web');
  END IF;
  RETURN NEW;
END
$$;
CREATE TRIGGER auth_session_event AFTER INSERT OR DELETE ON sumitech_auth.sessions
  FOR EACH ROW EXECUTE FUNCTION sumitech_auth.audit_authentication();
CREATE TRIGGER auth_email_verified AFTER UPDATE OF "emailVerified" ON sumitech_auth.users
  FOR EACH ROW WHEN (OLD."emailVerified" IS DISTINCT FROM NEW."emailVerified")
  EXECUTE FUNCTION sumitech_auth.audit_authentication();
CREATE TRIGGER auth_password_reset AFTER UPDATE OF password ON sumitech_auth.accounts
  FOR EACH ROW WHEN (OLD.password IS DISTINCT FROM NEW.password)
  EXECUTE FUNCTION sumitech_auth.audit_authentication();
REVOKE ALL ON FUNCTION sumitech_auth.guard_session(), sumitech_auth.audit_authentication() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION sumitech_auth.guard_session(), sumitech_auth.audit_authentication() TO sumitech_auth;
--> statement-breakpoint
GRANT SELECT, INSERT ON sumitech_auth.users, sumitech_auth.accounts TO sumitech_auth;
GRANT UPDATE (email, "emailVerified", "updatedAt") ON sumitech_auth.users TO sumitech_auth;
GRANT UPDATE (password, "updatedAt") ON sumitech_auth.accounts TO sumitech_auth;
GRANT SELECT, INSERT, DELETE ON sumitech_auth.sessions TO sumitech_auth;
GRANT UPDATE (last_seen_at) ON sumitech_auth.sessions TO sumitech_auth;
GRANT SELECT, INSERT, UPDATE, DELETE ON sumitech_auth.verifications, sumitech_auth.rate_buckets TO sumitech_auth;
GRANT SELECT ON sumitech_auth.invitations TO sumitech_auth;
GRANT UPDATE (accepted_at, accepted_user_id) ON sumitech_auth.invitations TO sumitech_auth;
GRANT INSERT ON sumitech_auth.audit_events TO sumitech_auth;
GRANT SELECT ON ALL TABLES IN SCHEMA sumitech_auth TO sumitech_backup;
