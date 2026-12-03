-- Neon-compatible rollback for 0013_agents_schema.sql. Revokes DB/public grants and drops feature schemas and agent_reader cleanly.
BEGIN;
DROP SCHEMA IF EXISTS agents_views CASCADE;
DROP SCHEMA IF EXISTS agents CASCADE;
DROP SCHEMA IF EXISTS agents_evals CASCADE;
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'agent_reader') THEN
    EXECUTE format('REVOKE ALL ON DATABASE %I FROM agent_reader', current_database());
    EXECUTE 'REVOKE ALL ON SCHEMA public FROM agent_reader';
    BEGIN
      EXECUTE 'DROP ROLE agent_reader';
    EXCEPTION WHEN dependent_objects_still_exist THEN
      RAISE NOTICE 'agent_reader still holds grants in another database; kept';
    END;
  END IF;
END $$;
DELETE FROM public.schema_migrations WHERE name = '0013_agents_schema.sql';
COMMIT;
