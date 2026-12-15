CREATE SCHEMA sumitech;
--> statement-breakpoint
REVOKE ALL ON SCHEMA sumitech FROM PUBLIC;
GRANT USAGE ON SCHEMA sumitech TO sumitech_runtime, sumitech_backup;
--> statement-breakpoint
CREATE TABLE sumitech.companies (
  id uuid PRIMARY KEY,
  name text NOT NULL
);
--> statement-breakpoint
CREATE TABLE sumitech.user_identities (
  id uuid PRIMARY KEY
);
--> statement-breakpoint
CREATE TABLE sumitech.company_memberships (
  tenant_id uuid NOT NULL REFERENCES sumitech.companies (id),
  id uuid NOT NULL,
  user_id uuid NOT NULL REFERENCES sumitech.user_identities (id),
  state text NOT NULL CHECK (state IN ('active', 'suspended')),
  PRIMARY KEY (tenant_id, id),
  UNIQUE (tenant_id, user_id)
);
--> statement-breakpoint
CREATE TABLE sumitech.tenant_audit_events (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL,
  actor_membership_id uuid NOT NULL,
  action text NOT NULL,
  entity_type text NOT NULL,
  entity_id uuid NOT NULL,
  event_time timestamptz NOT NULL,
  recorded_at timestamptz NOT NULL DEFAULT statement_timestamp(),
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id, actor_membership_id)
    REFERENCES sumitech.company_memberships (tenant_id, id)
);
--> statement-breakpoint
CREATE FUNCTION sumitech.current_tenant_id() RETURNS uuid
  LANGUAGE sql STABLE SECURITY INVOKER
  SET search_path = pg_catalog
  AS $$
    SELECT CASE
      WHEN current_setting('sumitech.tenant_id', true) ~
        '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
      THEN current_setting('sumitech.tenant_id', true)::uuid
      ELSE NULL
    END
  $$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION sumitech.current_tenant_id() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION sumitech.current_tenant_id() TO sumitech_runtime;
--> statement-breakpoint
ALTER TABLE sumitech.companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE sumitech.companies FORCE ROW LEVEL SECURITY;
CREATE POLICY company_tenant ON sumitech.companies TO sumitech_migrator, sumitech_runtime
  USING (id = sumitech.current_tenant_id())
  WITH CHECK (id = sumitech.current_tenant_id());
--> statement-breakpoint
ALTER TABLE sumitech.company_memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE sumitech.company_memberships FORCE ROW LEVEL SECURITY;
CREATE POLICY membership_tenant ON sumitech.company_memberships TO sumitech_migrator, sumitech_runtime
  USING (tenant_id = sumitech.current_tenant_id())
  WITH CHECK (tenant_id = sumitech.current_tenant_id());
--> statement-breakpoint
ALTER TABLE sumitech.tenant_audit_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE sumitech.tenant_audit_events FORCE ROW LEVEL SECURITY;
CREATE POLICY audit_tenant_read ON sumitech.tenant_audit_events FOR SELECT TO sumitech_migrator, sumitech_runtime
  USING (tenant_id = sumitech.current_tenant_id());
CREATE POLICY audit_tenant_append ON sumitech.tenant_audit_events FOR INSERT TO sumitech_migrator, sumitech_runtime
  WITH CHECK (tenant_id = sumitech.current_tenant_id());
--> statement-breakpoint
GRANT SELECT ON sumitech.companies TO sumitech_runtime;
GRANT SELECT, INSERT, UPDATE, DELETE ON sumitech.company_memberships TO sumitech_runtime;
GRANT SELECT, INSERT ON sumitech.tenant_audit_events TO sumitech_runtime;
GRANT SELECT ON ALL TABLES IN SCHEMA sumitech TO sumitech_backup;
GRANT USAGE ON SCHEMA sumitech_migrations TO sumitech_backup;
GRANT SELECT ON ALL TABLES IN SCHEMA sumitech_migrations TO sumitech_backup;
