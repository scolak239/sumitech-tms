ALTER TABLE sumitech.companies
  ADD COLUMN status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'suspended')),
  ADD COLUMN created_at timestamptz NOT NULL DEFAULT statement_timestamp(),
  ADD COLUMN updated_at timestamptz NOT NULL DEFAULT statement_timestamp();
ALTER TABLE sumitech.company_memberships
  DROP CONSTRAINT company_memberships_state_check,
  ADD CONSTRAINT company_memberships_state_check CHECK (state IN ('active', 'suspended', 'removed')),
  ADD COLUMN is_owner boolean NOT NULL DEFAULT false,
  ADD COLUMN created_at timestamptz NOT NULL DEFAULT statement_timestamp(),
  ADD COLUMN updated_at timestamptz NOT NULL DEFAULT statement_timestamp(),
  ADD COLUMN removed_at timestamptz,
  ADD CONSTRAINT membership_removal_time CHECK ((state = 'removed') = (removed_at IS NOT NULL)),
  ADD UNIQUE (tenant_id, id, user_id);
CREATE INDEX company_memberships_by_user ON sumitech.company_memberships (user_id, state, tenant_id);
--> statement-breakpoint
CREATE TABLE sumitech.membership_serialization (
  singleton boolean PRIMARY KEY CHECK (singleton),
  revision bigint NOT NULL
);
INSERT INTO sumitech.membership_serialization VALUES (true, 0);
CREATE TABLE sumitech.company_access_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  scope text NOT NULL CHECK (scope IN ('platform', 'company', 'authentication')),
  actor_kind text NOT NULL CHECK (actor_kind IN ('local_operator', 'user')),
  actor_id uuid REFERENCES sumitech.user_identities (id),
  tenant_id uuid REFERENCES sumitech.companies (id),
  actor_membership_id uuid,
  subject_company_id uuid REFERENCES sumitech.companies (id),
  subject_membership_id uuid,
  action text NOT NULL CHECK (action IN (
    'company_provisioned', 'company_lifecycle_changed', 'membership_created',
    'membership_suspended', 'membership_reactivated', 'membership_removed',
    'company_owner_granted', 'company_owner_revoked', 'company_selected', 'company_access_denied'
  )),
  outcome text NOT NULL CHECK (outcome IN ('success', 'denied')),
  occurred_at timestamptz NOT NULL DEFAULT statement_timestamp(),
  recorded_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  FOREIGN KEY (tenant_id, actor_membership_id, actor_id)
    REFERENCES sumitech.company_memberships (tenant_id, id, user_id),
  FOREIGN KEY (subject_company_id, subject_membership_id)
    REFERENCES sumitech.company_memberships (tenant_id, id),
  CHECK (scope <> 'platform' OR (actor_kind = 'local_operator' AND actor_id IS NULL
    AND tenant_id IS NULL AND actor_membership_id IS NULL AND subject_company_id IS NOT NULL AND outcome = 'success')),
  CHECK (scope <> 'company' OR (actor_kind = 'user' AND actor_id IS NOT NULL
    AND tenant_id IS NOT NULL AND actor_membership_id IS NOT NULL AND subject_company_id = tenant_id
    AND subject_company_id IS NOT NULL AND outcome = 'success' AND action = 'company_selected')),
  CHECK (scope <> 'authentication' OR (actor_kind = 'user' AND actor_id IS NOT NULL
    AND tenant_id IS NULL AND actor_membership_id IS NULL AND subject_company_id IS NULL
    AND subject_membership_id IS NULL AND outcome = 'denied' AND action = 'company_access_denied'))
);
ALTER TABLE sumitech.company_access_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE sumitech.company_access_events FORCE ROW LEVEL SECURITY;
CREATE POLICY company_access_event_append ON sumitech.company_access_events
  FOR INSERT TO sumitech_membership_guard WITH CHECK (true);
GRANT SELECT ON sumitech.company_access_events, sumitech.membership_serialization TO sumitech_backup;
GRANT SELECT, UPDATE (revision) ON sumitech.membership_serialization TO sumitech_membership_guard;
GRANT INSERT ON sumitech.company_access_events TO sumitech_membership_guard;
--> statement-breakpoint
GRANT USAGE, CREATE ON SCHEMA sumitech TO sumitech_membership_guard;
GRANT USAGE ON SCHEMA sumitech_auth TO sumitech_membership_guard;
GRANT SELECT (id, disabled_at, "emailVerified"), UPDATE (id) ON sumitech_auth.users TO sumitech_membership_guard;
GRANT SELECT (id, "userId", "expiresAt", last_seen_at), UPDATE (id) ON sumitech_auth.sessions TO sumitech_membership_guard;
GRANT SELECT (id, name, status), UPDATE (id) ON sumitech.companies TO sumitech_membership_guard;
GRANT SELECT (id, tenant_id, user_id, state, is_owner), UPDATE (id) ON sumitech.company_memberships TO sumitech_membership_guard;
CREATE POLICY company_guard_read ON sumitech.companies FOR SELECT TO sumitech_membership_guard USING (true);
CREATE POLICY company_guard_lock ON sumitech.companies FOR UPDATE TO sumitech_membership_guard USING (true) WITH CHECK (false);
CREATE POLICY membership_guard_read ON sumitech.company_memberships FOR SELECT TO sumitech_membership_guard USING (true);
CREATE POLICY membership_guard_lock ON sumitech.company_memberships FOR UPDATE TO sumitech_membership_guard USING (true) WITH CHECK (false);
--> statement-breakpoint
-- One versioned row serializes rare provisioning and owner-eligibility changes.
-- Updating the row also rejects stale snapshots at stricter isolation levels.
CREATE FUNCTION sumitech.serialize_membership_change() RETURNS trigger
  LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, pg_temp AS $$
BEGIN
  UPDATE sumitech.membership_serialization SET revision = revision + 1 WHERE singleton;
  RETURN NULL;
END
$$;
CREATE FUNCTION sumitech.guard_company_history() RETURNS trigger
  LANGUAGE plpgsql SET search_path = pg_catalog AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    RAISE EXCEPTION USING ERRCODE = '23514', MESSAGE = 'Company and membership identities must be retained';
  END IF;
  IF NEW.id IS DISTINCT FROM OLD.id THEN
    RAISE EXCEPTION USING ERRCODE = '23514', MESSAGE = 'Company and membership identifiers are immutable';
  END IF;
  IF TG_TABLE_NAME = 'company_memberships' THEN
    IF NEW.tenant_id IS DISTINCT FROM OLD.tenant_id OR NEW.user_id IS DISTINCT FROM OLD.user_id THEN
      RAISE EXCEPTION USING ERRCODE = '42501', MESSAGE = 'Membership company and user references are immutable';
    END IF;
    IF OLD.state = 'removed' AND NEW.state IS DISTINCT FROM OLD.state THEN
      RAISE EXCEPTION USING ERRCODE = '23514', MESSAGE = 'Removed memberships retain their historical state';
    END IF;
  END IF;
  NEW.created_at := OLD.created_at;
  NEW.updated_at := statement_timestamp();
  RETURN NEW;
END
$$;
CREATE FUNCTION sumitech.require_company_owner() RETURNS trigger
  LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, pg_temp AS $$
DECLARE
  subject_company uuid;
  subject_user uuid;
BEGIN
  IF TG_TABLE_NAME = 'companies' THEN
    subject_company := NEW.id;
  ELSIF TG_TABLE_NAME = 'company_memberships' THEN
    subject_company := NEW.tenant_id;
  ELSE
    subject_user := OLD.id;
  END IF;

  IF EXISTS (
    SELECT 1 FROM sumitech.companies c
    WHERE c.status IN ('active', 'suspended')
      AND (c.id = subject_company OR (subject_company IS NULL AND EXISTS (
        SELECT 1 FROM sumitech.company_memberships affected
        WHERE affected.tenant_id = c.id AND affected.user_id = subject_user AND affected.is_owner
      )))
      AND NOT EXISTS (
        SELECT 1 FROM sumitech.company_memberships m JOIN sumitech_auth.users u ON u.id = m.user_id
        WHERE m.tenant_id = c.id AND m.state = 'active' AND m.is_owner
          AND u."emailVerified" AND u.disabled_at IS NULL
      )
  ) THEN
    RAISE EXCEPTION USING ERRCODE = '23514', MESSAGE = 'A provisioned company must retain an eligible owner';
  END IF;
  RETURN NULL;
END
$$;
CREATE FUNCTION sumitech.audit_company_lifecycle() RETURNS trigger
  LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, pg_temp AS $$
DECLARE
  target_company uuid;
  target_membership uuid;
  event_action text;
BEGIN
  IF TG_TABLE_NAME = 'companies' THEN
    target_company := NEW.id;
    IF TG_OP = 'INSERT' THEN
      event_action := 'company_provisioned';
    ELSIF OLD.status IS DISTINCT FROM NEW.status THEN
      event_action := 'company_lifecycle_changed';
    END IF;
  ELSE
    target_company := NEW.tenant_id;
    target_membership := NEW.id;
    IF TG_OP = 'INSERT' THEN
      event_action := 'membership_created';
    ELSIF OLD.state IS DISTINCT FROM NEW.state THEN
      event_action := CASE NEW.state
        WHEN 'active' THEN 'membership_reactivated' WHEN 'suspended' THEN 'membership_suspended' ELSE 'membership_removed'
      END;
    END IF;
  END IF;
  IF event_action IS NOT NULL THEN
    INSERT INTO sumitech.company_access_events (scope, actor_kind, subject_company_id, subject_membership_id, action, outcome)
      VALUES ('platform', 'local_operator', target_company, target_membership, event_action, 'success');
  END IF;
  IF TG_TABLE_NAME = 'company_memberships' THEN
    IF (TG_OP = 'INSERT' AND NEW.is_owner) OR (TG_OP = 'UPDATE' AND NEW.is_owner IS DISTINCT FROM OLD.is_owner) THEN
      INSERT INTO sumitech.company_access_events (scope, actor_kind, subject_company_id, subject_membership_id, action, outcome)
        VALUES ('platform', 'local_operator', target_company, target_membership,
          CASE WHEN NEW.is_owner THEN 'company_owner_granted' ELSE 'company_owner_revoked' END, 'success');
    END IF;
  END IF;
  RETURN NULL;
END
$$;
--> statement-breakpoint
CREATE TRIGGER serialize_company_changes BEFORE INSERT OR UPDATE OF status OR DELETE ON sumitech.companies
  FOR EACH STATEMENT EXECUTE FUNCTION sumitech.serialize_membership_change();
CREATE TRIGGER serialize_membership_changes BEFORE INSERT OR UPDATE OR DELETE ON sumitech.company_memberships
  FOR EACH STATEMENT EXECUTE FUNCTION sumitech.serialize_membership_change();
CREATE TRIGGER serialize_owner_account_changes BEFORE UPDATE OF disabled_at, "emailVerified" OR DELETE ON sumitech_auth.users
  FOR EACH STATEMENT EXECUTE FUNCTION sumitech.serialize_membership_change();
CREATE TRIGGER preserve_company_history BEFORE UPDATE OR DELETE ON sumitech.companies
  FOR EACH ROW EXECUTE FUNCTION sumitech.guard_company_history();
CREATE TRIGGER preserve_membership_history BEFORE UPDATE OR DELETE ON sumitech.company_memberships
  FOR EACH ROW EXECUTE FUNCTION sumitech.guard_company_history();
CREATE CONSTRAINT TRIGGER verify_company_owner AFTER INSERT OR UPDATE OF status ON sumitech.companies
  DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION sumitech.require_company_owner();
CREATE CONSTRAINT TRIGGER verify_membership_owner AFTER INSERT OR UPDATE ON sumitech.company_memberships
  DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION sumitech.require_company_owner();
CREATE CONSTRAINT TRIGGER verify_account_owner AFTER UPDATE OF disabled_at, "emailVerified" OR DELETE ON sumitech_auth.users
  DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION sumitech.require_company_owner();
CREATE TRIGGER audit_company_changes AFTER INSERT OR UPDATE OF status ON sumitech.companies
  FOR EACH ROW EXECUTE FUNCTION sumitech.audit_company_lifecycle();
CREATE TRIGGER audit_membership_changes AFTER INSERT OR UPDATE ON sumitech.company_memberships
  FOR EACH ROW EXECUTE FUNCTION sumitech.audit_company_lifecycle();
REVOKE ALL ON FUNCTION sumitech.serialize_membership_change(), sumitech.require_company_owner(),
  sumitech.audit_company_lifecycle(), sumitech.guard_company_history() FROM PUBLIC;
ALTER FUNCTION sumitech.serialize_membership_change() OWNER TO sumitech_membership_guard;
ALTER FUNCTION sumitech.require_company_owner() OWNER TO sumitech_membership_guard;
ALTER FUNCTION sumitech.audit_company_lifecycle() OWNER TO sumitech_membership_guard;
REVOKE CREATE ON SCHEMA sumitech FROM sumitech_membership_guard;
