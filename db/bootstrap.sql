\set ON_ERROR_STOP on

DO $$
BEGIN
  IF current_database() <> 'postgres'
     OR session_user <> 'sumitech_local_admin'
     OR current_setting('cluster_name') <> 'sumitech_m032'
     OR inet_server_addr() IS DISTINCT FROM '127.0.0.1'::inet
     OR inet_server_port() IS DISTINCT FROM 55432 THEN
    RAISE EXCEPTION 'This bootstrap requires the isolated M03.2 loopback cluster and local administrator';
  END IF;
END
$$;

CREATE ROLE sumitech_migrator LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOREPLICATION NOBYPASSRLS;
CREATE ROLE sumitech_runtime LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOREPLICATION NOBYPASSRLS;
-- The dedicated backup role may take a complete logical dump. It receives only read grants.
CREATE ROLE sumitech_backup LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOREPLICATION BYPASSRLS;

CREATE DATABASE sumitech_dev_m032 OWNER sumitech_migrator;
REVOKE ALL ON DATABASE postgres, template1 FROM PUBLIC;
REVOKE ALL ON DATABASE sumitech_dev_m032 FROM PUBLIC;
GRANT CONNECT ON DATABASE sumitech_dev_m032 TO sumitech_runtime, sumitech_backup;

\connect sumitech_dev_m032
REVOKE ALL ON SCHEMA public FROM PUBLIC;
