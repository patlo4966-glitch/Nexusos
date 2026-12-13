-- READ-ONLY catalog inventory. Do not execute against production as part of this preparation.
-- Run only against an approved staging database or a sanitized schema copy.
-- This does not read application row data, credentials, or function source bodies.

-- Public tables, RLS state, and FORCE RLS state.
SELECT
  n.nspname AS schema_name,
  c.relname AS table_name,
  c.relrowsecurity AS rls_enabled,
  c.relforcerowsecurity AS force_rls
FROM pg_catalog.pg_class AS c
JOIN pg_catalog.pg_namespace AS n ON n.oid = c.relnamespace
WHERE n.nspname = 'public'
  AND c.relkind IN ('r', 'p')
ORDER BY c.relname;

-- Public table columns and types (metadata only).
SELECT
  table_name,
  ordinal_position,
  column_name,
  data_type,
  udt_name,
  is_nullable
FROM information_schema.columns
WHERE table_schema = 'public'
ORDER BY table_name, ordinal_position;

-- Existing policies, including their predicates; review before adding any policy.
SELECT
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual,
  with_check
FROM pg_catalog.pg_policies
WHERE schemaname = 'public'
ORDER BY tablename, policyname;

-- Foreign-key relationships; use to confirm tenant and membership joins.
SELECT
  src_ns.nspname AS source_schema,
  src.relname AS source_table,
  src_col.attname AS source_column,
  dst_ns.nspname AS target_schema,
  dst.relname AS target_table,
  dst_col.attname AS target_column,
  con.conname AS constraint_name
FROM pg_catalog.pg_constraint AS con
JOIN pg_catalog.pg_class AS src ON src.oid = con.conrelid
JOIN pg_catalog.pg_namespace AS src_ns ON src_ns.oid = src.relnamespace
JOIN pg_catalog.pg_class AS dst ON dst.oid = con.confrelid
JOIN pg_catalog.pg_namespace AS dst_ns ON dst_ns.oid = dst.relnamespace
JOIN LATERAL unnest(con.conkey) WITH ORDINALITY AS src_key(attnum, ord) ON true
JOIN LATERAL unnest(con.confkey) WITH ORDINALITY AS dst_key(attnum, ord)
  ON dst_key.ord = src_key.ord
JOIN pg_catalog.pg_attribute AS src_col
  ON src_col.attrelid = src.oid AND src_col.attnum = src_key.attnum
JOIN pg_catalog.pg_attribute AS dst_col
  ON dst_col.attrelid = dst.oid AND dst_col.attnum = dst_key.attnum
WHERE con.contype = 'f'
  AND (src_ns.nspname = 'public' OR dst_ns.nspname = 'public')
ORDER BY source_schema, source_table, constraint_name, src_key.ord;

-- Public RPC metadata: signature, argument names, owner, SECURITY DEFINER, search_path, and ACL.
-- Deliberately excludes function definitions/source text.
SELECT
  n.nspname AS schema_name,
  p.proname AS function_name,
  pg_catalog.pg_get_function_identity_arguments(p.oid) AS identity_arguments,
  p.proargnames AS argument_names,
  pg_catalog.pg_get_function_result(p.oid) AS return_type,
  p.prosecdef AS security_definer,
  pg_catalog.pg_get_userbyid(p.proowner) AS owner_name,
  p.proconfig AS function_settings,
  p.proacl AS function_acl
FROM pg_catalog.pg_proc AS p
JOIN pg_catalog.pg_namespace AS n ON n.oid = p.pronamespace
WHERE n.nspname = 'public'
  AND p.prokind = 'f'
ORDER BY p.proname, identity_arguments;

-- Table grants visible through information_schema.
SELECT
  table_name,
  grantee,
  privilege_type,
  is_grantable
FROM information_schema.table_privileges
WHERE table_schema = 'public'
ORDER BY table_name, grantee, privilege_type;

-- Function EXECUTE grants visible through information_schema.
SELECT
  routine_name,
  grantee,
  privilege_type,
  is_grantable
FROM information_schema.routine_privileges
WHERE routine_schema = 'public'
ORDER BY routine_name, grantee;
