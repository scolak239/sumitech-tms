\set ON_ERROR_STOP on

DO $$
BEGIN
  IF current_database() <> 'postgres'
     OR session_user <> 'sumitech_local_admin'
     OR current_setting('cluster_name') <> 'sumitech_m032'
     OR inet_server_addr() IS DISTINCT FROM '127.0.0.1'::inet
     OR inet_server_port() IS DISTINCT FROM 55432 THEN
    RAISE EXCEPTION 'This bootstrap requires the isolated SumiTech loopback cluster and local operator';
  END IF;
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'sumitech_membership_guard') THEN
    CREATE ROLE sumitech_membership_guard NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOREPLICATION NOBYPASSRLS;
  END IF;
END
$$;

GRANT sumitech_membership_guard TO sumitech_migrator WITH INHERIT FALSE, SET TRUE;
