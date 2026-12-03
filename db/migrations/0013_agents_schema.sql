-- Additive AGENTS schema for AI agents (empty tables only; catalog sync populates rows and views).
CREATE SCHEMA IF NOT EXISTS agents;
CREATE SCHEMA IF NOT EXISTS agents_views;
CREATE SCHEMA IF NOT EXISTS agents_evals;

CREATE TABLE IF NOT EXISTS agents.root (
  provider TEXT NOT NULL,
  key TEXT NOT NULL,
  content TEXT NOT NULL,
  PRIMARY KEY (provider, key)
);

CREATE TABLE IF NOT EXISTS agents.skill_use (
  provider TEXT NOT NULL,
  skill_key TEXT NOT NULL,
  use_kind TEXT NOT NULL,
  object_ref TEXT NOT NULL,
  PRIMARY KEY (provider, skill_key, use_kind, object_ref)
);

CREATE TABLE IF NOT EXISTS agents.tables (
  table_name TEXT PRIMARY KEY,
  schema_name TEXT NOT NULL DEFAULT 'public',
  domain TEXT,
  description TEXT NOT NULL,
  primary_key TEXT,
  row_filter TEXT NOT NULL DEFAULT 'TRUE',
  excluded BOOLEAN NOT NULL DEFAULT FALSE,
  owner_spec TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS agents.columns (
  table_name TEXT NOT NULL,
  column_name TEXT NOT NULL,
  data_type TEXT,
  description TEXT NOT NULL,
  pii BOOLEAN NOT NULL DEFAULT FALSE,
  example_values TEXT,
  PRIMARY KEY (table_name, column_name)
);

CREATE TABLE IF NOT EXISTS agents.joins (
  join_name TEXT PRIMARY KEY,
  from_table TEXT NOT NULL,
  to_table TEXT NOT NULL,
  join_type TEXT NOT NULL,
  sql_expression TEXT NOT NULL,
  description TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS agents_evals.results (
  run_id TEXT NOT NULL,
  mode TEXT NOT NULL,
  question_id TEXT NOT NULL,
  model TEXT NOT NULL,
  expected DOUBLE PRECISION,
  answer DOUBLE PRECISION,
  correct BOOLEAN NOT NULL,
  queries INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (run_id, mode, question_id)
);
