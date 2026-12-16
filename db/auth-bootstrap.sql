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
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'sumitech_auth') THEN
    CREATE ROLE sumitech_auth LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOREPLICATION NOBYPASSRLS;
  END IF;
END
$$;

GRANT CONNECT ON DATABASE sumitech_dev_m032 TO sumitech_auth;
ALTER ROLE sumitech_auth IN DATABASE sumitech_dev_m032 SET search_path TO sumitech_auth, pg_catalog;
