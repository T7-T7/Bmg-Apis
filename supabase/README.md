# Supabase Database Rebuild Readiness

> Status: documentation only. This file does not create, reset, migrate, or modify any database.

## Current production inventory

The production Supabase project was inspected read-only during the database review on 2026-12-04, except for the separately documented four-day analytics-retention correction already applied to production and recorded in migration `20261204031120_resume_four_day_hourly_analytics_retention`.

Observed inventory at review time:

- 27 application tables: 20 in `public` and 7 in `private`.
- Row Level Security is enabled on all 27 tables.
- 38 RLS policies were observed: 36 across public tables and 2 across private tables.
- 67 database functions.
- 3 custom triggers.
- 5 active scheduled jobs.
- 6 installed extensions: `pg_cron`, `pg_stat_statements`, `pgcrypto`, `plpgsql`, `supabase_vault`, and `vector`.
- No application views or materialized views were observed.
- Monthly quota counters are stored separately from hourly analytics in `private.api_usage_monthly_counters`.
- Hourly analytics retention is four days. Raw API request logs have a separate 24-hour retention policy.

These are point-in-time observations, not a generated schema dump. Re-check the live project before using them for an operational migration.

## Rebuild readiness: NOT READY

The migration directory currently contains incremental changes, not a complete bootstrap history.

The first migration in the current repository history, `20261120010000_harden_profile_and_api_authorization.sql`, expects pre-existing objects such as:

- `public.profiles`
- `private.api_keys`
- `public.api_services`
- `private.api_usage`

The production migration ledger contains 128 entries, while the repository currently has 106 SQL migration files. Some differences are legacy PIX history; others are NOX-related names or equivalent changes recorded under different migration versions. A filename-only comparison is not proof that a schema change is missing or duplicated.

Consequently, do not assume that running the repository migrations against an empty Supabase project will create a working NOX database. No clean-room rebuild has been performed or verified.

## Known migration-history gaps

The production ledger includes important NOX-related entries for which no exact same-named SQL file was found in the repository during the review:

- `create_bmg_apis_core_schema`
- `reset_legacy_pix_public_schema`
- `tighten_bmg_private_and_admin_policies`
- `bmg_api_key_rpc_and_admin`
- `fix_api_key_label_and_admin_profile`
- `enforce_recent_totp_for_api_key_changes`
- `add_api_key_settings_update`
- `reduce_api_hot_path_writes_and_add_rate_indexes`
- `remove_remaining_storage_policy_for_deleted_buckets`
- `restrict_scoped_admin_request_logs_to_authenticated`
- `hold_chatgpt_active_until_vercel_deploy`

This list records exact-name mismatches only. Before reconstructing any of these, compare the live object definitions, grants, policies, triggers, indexes, and the SQL of similarly purposed repository migrations. Do not replay a migration solely because its filename is absent from the ledger.

## Operational safeguards

1. Never run `supabase db reset`, `DROP SCHEMA`, destructive SQL, or a baseline migration against production as part of rebuild preparation.
2. Do not create a new Supabase project, branch, or empty test database without explicit owner approval.
3. Do not copy production secrets, authentication tokens, API keys, or user data into Git or a test fixture.
4. Do not generate a guessed baseline from table names alone. Capture exact definitions for tables, constraints, indexes, RLS policies, grants, functions, triggers, extensions, and scheduled jobs.
5. Preserve the existing service contracts and production data. Database reconstruction must not change the public API behavior.
6. Keep any future baseline or repair SQL separate from the incremental migrations until it has been reviewed and validated in an approved isolated environment.
7. Never mark a migration as applied merely to silence a history mismatch. Verify its effects first.

## Safe rebuild sequence

### Phase A — Capture an authoritative baseline

Export schema-only definitions from the live project, including:

- schemas and ownership;
- tables, columns, defaults, generated expressions, constraints, and sequences;
- indexes, including partial and expression indexes;
- RLS enable/force flags and every policy;
- grants and default privileges;
- functions with full definitions, owners, security mode, search paths, and execute grants;
- triggers;
- extensions and required schemas;
- cron job definitions and referenced functions;
- storage buckets and storage policies, if used;
- Auth provider and redirect configuration through a supported Supabase project configuration export.

Do not include row data or secrets in the baseline artifact.

### Phase B — Reconcile history

For each production ledger entry, classify it as:

- exact repository migration;
- equivalent repository migration under another version/name;
- legacy PIX migration;
- production-only/manual change;
- unresolved.

For each repository migration without an exact ledger entry, compare its actual effects with the live schema before deciding whether it is unapplied, superseded, or represented elsewhere.

### Phase C — Prepare the bootstrap

Only after Phase A and B are complete, create a reviewed baseline migration that builds the required schemas and foundational objects from zero. Then arrange incremental migrations so they apply in dependency order without duplicate object creation or destructive resets.

### Phase D — Validate in an approved isolated environment

After explicit approval to create a test project or branch:

1. Start from an empty database.
2. Apply the baseline and all incremental migrations in order.
3. Compare the resulting schema, policies, grants, functions, triggers, extensions, and cron definitions with the captured production baseline.
4. Run application security tests, type checks, and service integration tests.
5. Verify authentication, API-key authorization, quotas, usage accounting, admin controls, and retention.
6. Do not promote or replace production until the comparison and tests pass and a rollback plan is approved.

## Current blocker

A trustworthy schema-only baseline and a complete semantic reconciliation of the 128 production ledger entries against the 106 repository migration files are still required. Auth provider configuration also needs a supported export; it was not inferable from the SQL catalog inspection.

Until those items are complete, the correct status is **production database operational; empty-database rebuild unverified**.
