# NOX Database Rebuild Readiness

> Audit status: documentation only. This file does not create, reset, migrate, or modify any Supabase project.

## Purpose

Record what is currently known about rebuilding the NOX database, distinguish verified production state from repository migration history, and define the safe work required before a clean rebuild can be attempted.

## Current verified production shape

The production database inspection recorded:

- 27 tables: 20 in `public` and 7 in `private`.
- 67 database functions.
- 3 custom triggers.
- 5 active `pg_cron` jobs.
- 6 installed extensions.
- RLS enabled on all inspected `public` and `private` tables.
- 38 RLS policies across 22 tables (36 public, 2 private).
- No views or materialized views were present in the inspected schemas.

These are audit observations, not a portable schema definition. Re-check the live database before relying on them for a future migration.

## Rebuild blocker

The current `main` branch does not contain a complete bootstrap schema for an empty NOX database.

The earliest tracked NOX migration assumes that core objects already exist, including:

- `public.profiles`
- `private.api_keys`
- `public.api_services`
- `private.api_usage`

The repository's `supabase/` directory contains migration files, but no authoritative baseline schema snapshot or complete bootstrap migration was found during the audit. Therefore, applying the tracked migrations to a blank project is not a verified or supported rebuild procedure.

**Do not run the current migration directory against an empty or production database as a rebuild shortcut.**

## Migration history reconciliation

The audit compared the production Supabase migration ledger with filenames in the repository:

- Production migration ledger: 128 entries.
- SQL migration files in the repository: 106.
- 37 ledger entries had no exact filename match in the repository.
  - 25 are legacy PIX migrations.
  - 12 are NOX or other relevant entries.
- 15 repository migration filenames had no exact ledger-name match.

These are filename/version differences, not proof that 52 schema changes are missing. Some changes are represented in production under a different migration version or name. Semantic SQL comparison is required before classifying any item as missing.

There are also duplicate timestamp prefixes among repository migrations. Do not rename, reorder, or execute those files without checking their contents and the production ledger first.

## Important production behaviors to preserve

The audit identified these behaviors as important compatibility requirements:

1. API usage request records have a 24-hour retention process.
2. Hourly analytics are retained for four days; monthly quota counters are stored independently and must not be deleted as part of hourly analytics cleanup.
3. Plan expiration runs hourly.
4. Demo usage retention runs every 15 minutes.
5. Platform retention cleanup runs every five minutes.
6. API authorization, demo authorization, and request completion RPCs validate a server-side secret.
7. Admin request-log RPC overloads include an admin authorization check.
8. Organization/workspace ownership, archived-state handling, API-key revocation, invitations, quotas, and audit history have interdependent database behavior.

Do not simplify or replace these functions based only on their names. Preserve their current contracts and verify their callers before changing them.

## Security notes from the audit

- All inspected public/private tables had RLS enabled.
- Five private tables had no explicit RLS policies; access is consequently constrained by RLS and grants. Do not add broad policies merely to make tests pass.
- Four public SECURITY DEFINER functions were executable by anon:
  - API request authorization (server-secret guarded).
  - Demo request authorization (server-secret guarded).
  - API request completion (server-secret guarded).
  - Public platform status read (intentionally public).
- The three server-secret guarded RPCs must remain protected by the server-side secret check. Never expose that secret to browser code or a `NEXT_PUBLIC_*` variable.
- An advisor warning or SECURITY DEFINER declaration alone is not proof of an exploitable vulnerability. Review function bodies, grants, caller identity checks, and secret checks together.

## Safe rebuild preparation plan

### Phase A — Capture the production reference

Before writing a bootstrap migration, capture and version-control a reviewed schema reference containing:

- Table definitions, columns, defaults, generated columns, constraints, and indexes.
- RLS enabled/forced state, policies, and table grants.
- Function definitions, owners, SECURITY DEFINER settings, search paths, and EXECUTE grants.
- Trigger definitions.
- Extension requirements.
- Cron job definitions and the functions they invoke.
- Required Auth configuration documented separately from SQL.

Exclude all live user data, API keys, passwords, session material, HMAC secrets, service-role keys, and other credentials.

### Phase B — Reconcile migration history

For every ledger-only and repository-only migration:

1. Compare the SQL semantics, not just filenames.
2. Identify whether the behavior is present in the current production schema.
3. Identify whether it is already represented by another migration.
4. Mark the item as equivalent, obsolete, missing, or unresolved.
5. Do not delete or rewrite historical migration files merely to make the counts match.

### Phase C — Build a deterministic bootstrap

Only after Phase A and B:

1. Prepare a reviewed baseline schema for a blank database.
2. Split foundational objects from later incremental migrations.
3. Ensure dependency order for schemas, extensions, tables, functions, grants, RLS, triggers, and cron.
4. Make migration execution deterministic and safe to repeat where appropriate.
5. Verify the resulting schema against the production reference using catalog-level comparisons.

### Phase D — Validate in an isolated environment

A clean rebuild must be tested against a separate empty Supabase environment. **Creating a new database, Supabase branch, or test environment requires explicit owner approval first.** No such environment was created during this audit.

After approval and provisioning, validate:

- All migrations apply in order without manual intervention.
- Schema, indexes, constraints, grants, RLS, functions, triggers, extensions, and cron match the reviewed reference.
- Auth providers and redirect settings are configured separately and correctly.
- Existing API contracts and authorization/usage flows pass integration tests.
- No production credentials or user data are copied into the test environment.

## Current decision

**Rebuild readiness: NOT READY.**

The production schema has been inspected, but the repository does not yet provide a complete, verified bootstrap path. The next safe deliverable is a sanitized production schema reference plus a semantic migration reconciliation. A clean-environment test must wait for explicit approval.

## Change safety

- Target branch: `main`.
- This document is informational only.
- No production schema or data changes are authorized by this document.
- Do not create a test database, Supabase branch, or alternate environment without explicit approval.
