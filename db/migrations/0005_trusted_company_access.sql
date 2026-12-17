GRANT CREATE ON SCHEMA sumitech TO sumitech_membership_guard;

CREATE FUNCTION sumitech.lock_company_principal(actor uuid, session_id uuid) RETURNS boolean
  LANGUAGE plpgsql SECURITY INVOKER SET search_path = pg_catalog, pg_temp AS $$
BEGIN
  PERFORM 1 FROM sumitech_auth.users u
    WHERE u.id = actor AND u.disabled_at IS NULL AND u."emailVerified" FOR SHARE;
  IF NOT FOUND THEN RETURN false; END IF;
  PERFORM 1 FROM sumitech_auth.sessions s
    WHERE s.id = session_id AND s."userId" = actor
      AND s."expiresAt" > clock_timestamp()
      AND s.last_seen_at > clock_timestamp() - interval '30 minutes'
    FOR SHARE;
  RETURN FOUND;
END
$$;

CREATE FUNCTION sumitech.list_permitted_companies(actor uuid, session_id uuid)
  RETURNS TABLE (id uuid, name text)
  LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, pg_temp AS $$
BEGIN
  IF NOT sumitech.lock_company_principal(actor, session_id) THEN RETURN; END IF;
  RETURN QUERY SELECT c.id, c.name FROM sumitech.companies c
    JOIN sumitech.company_memberships m ON m.tenant_id = c.id
    WHERE c.status = 'active' AND m.state = 'active' AND m.user_id = actor
    ORDER BY c.name, c.id FOR SHARE OF c, m;
END
$$;

CREATE FUNCTION sumitech.prepare_company_access(actor uuid, session_id uuid, company_id uuid, operation text)
  RETURNS boolean
  LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, pg_temp AS $$
DECLARE
  member_id uuid;
BEGIN
  PERFORM set_config('sumitech.tenant_id', '', true);
  PERFORM set_config('sumitech.company_session', '', true);
  IF operation IS NULL OR operation NOT IN ('view', 'select')
     OR NOT sumitech.lock_company_principal(actor, session_id) THEN RETURN false; END IF;

  PERFORM 1 FROM sumitech.companies c WHERE c.id = company_id AND c.status = 'active' FOR SHARE;
  IF FOUND THEN
    SELECT m.id INTO member_id FROM sumitech.company_memberships m
      WHERE m.tenant_id = company_id AND m.user_id = actor AND m.state = 'active' FOR SHARE;
  END IF;

  IF member_id IS NULL THEN
    INSERT INTO sumitech.company_access_events (scope, actor_kind, actor_id, action, outcome)
      VALUES ('authentication', 'user', actor, 'company_access_denied', 'denied');
    RETURN false;
  END IF;

  PERFORM set_config('sumitech.tenant_id', company_id::text, true);
  PERFORM set_config('sumitech.company_session', session_id::text, true);
  IF operation = 'select' THEN
    INSERT INTO sumitech.company_access_events
      (scope, actor_kind, actor_id, tenant_id, actor_membership_id, subject_company_id, action, outcome)
      VALUES ('company', 'user', actor, company_id, member_id, company_id, 'company_selected', 'success');
  END IF;
  RETURN true;
END
$$;

CREATE FUNCTION sumitech.company_session_permits(company uuid) RETURNS boolean
  LANGUAGE sql STABLE SECURITY DEFINER SET search_path = pg_catalog, pg_temp AS $$
  SELECT EXISTS (
    SELECT 1 FROM sumitech_auth.sessions s
    JOIN sumitech_auth.users u ON u.id = s."userId"
    JOIN sumitech.company_memberships m ON m.user_id = u.id AND m.tenant_id = company
    WHERE s.id = CASE
      WHEN current_setting('sumitech.company_session', true) ~
        '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
      THEN current_setting('sumitech.company_session', true)::uuid ELSE NULL END
      AND u.disabled_at IS NULL AND u."emailVerified" AND m.state = 'active'
      AND s."expiresAt" > statement_timestamp()
      AND s.last_seen_at > statement_timestamp() - interval '30 minutes'
  )
$$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION sumitech.lock_company_principal(uuid, uuid),
  sumitech.list_permitted_companies(uuid, uuid), sumitech.prepare_company_access(uuid, uuid, uuid, text),
  sumitech.company_session_permits(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION sumitech.list_permitted_companies(uuid, uuid),
  sumitech.prepare_company_access(uuid, uuid, uuid, text), sumitech.company_session_permits(uuid) TO sumitech_runtime;
ALTER FUNCTION sumitech.lock_company_principal(uuid, uuid) OWNER TO sumitech_membership_guard;
ALTER FUNCTION sumitech.list_permitted_companies(uuid, uuid) OWNER TO sumitech_membership_guard;
ALTER FUNCTION sumitech.prepare_company_access(uuid, uuid, uuid, text) OWNER TO sumitech_membership_guard;
ALTER FUNCTION sumitech.company_session_permits(uuid) OWNER TO sumitech_membership_guard;
REVOKE CREATE ON SCHEMA sumitech FROM sumitech_membership_guard;
--> statement-breakpoint
ALTER POLICY company_tenant ON sumitech.companies TO sumitech_migrator;
ALTER POLICY membership_tenant ON sumitech.company_memberships TO sumitech_migrator;
ALTER POLICY audit_tenant_read ON sumitech.tenant_audit_events TO sumitech_migrator;
ALTER POLICY audit_tenant_append ON sumitech.tenant_audit_events TO sumitech_migrator;
CREATE POLICY company_runtime_access ON sumitech.companies FOR SELECT TO sumitech_runtime
  USING (id = sumitech.current_tenant_id() AND status = 'active' AND sumitech.company_session_permits(id));
REVOKE ALL ON sumitech.companies, sumitech.company_memberships, sumitech.tenant_audit_events FROM sumitech_runtime;
GRANT SELECT (id, name) ON sumitech.companies TO sumitech_runtime;
