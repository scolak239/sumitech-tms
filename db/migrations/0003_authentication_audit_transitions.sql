CREATE OR REPLACE FUNCTION sumitech_auth.audit_authentication() RETURNS trigger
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
  ELSIF TG_TABLE_NAME = 'users' THEN
    IF NEW."emailVerified" THEN
      INSERT INTO sumitech_auth.audit_events (actor_kind, actor_id, subject_id, action, outcome, source)
        VALUES ('user', NEW.id, NEW.id, 'email_verified', 'success', 'web');
    END IF;
  ELSIF TG_TABLE_NAME = 'accounts' THEN
    IF NEW."providerId" = 'credential' THEN
      INSERT INTO sumitech_auth.audit_events (actor_kind, actor_id, subject_id, action, outcome, source)
        VALUES ('user', NEW."userId", NEW."userId", 'password_reset', 'success', 'web');
    END IF;
  END IF;
  RETURN NEW;
END
$$;
