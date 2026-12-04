# NOX Production Schema Reference

> Read-only catalog capture from Supabase project `v5` (`qjcosavomxrgnccadpio`), captured 2026-12-04 UTC. No application rows, credentials, API keys, secret hashes, or user records are included.

This is a structural inventory, not a runnable bootstrap dump. It complements [REBUILD_STATUS.md](./REBUILD_STATUS.md). Re-capture before any rebuild because production may change.

## Database platform

- PostgreSQL: 17.11
- Extensions:
  - `pg_cron` 1.6.4
  - `pg_stat_statements` 1.11
  - `pgcrypto` 1.3
  - `plpgsql` 1.0
  - `supabase_vault` 0.3.1
  - `vector` 0.8.2

## Table inventory

All 27 listed tables have RLS enabled. The policy counts below are catalog counts; they do not replace the actual policy expressions and grants.

### public (20 tables)

| Table | Columns (ordered) | Policies | Indexes |
|---|---|---:|---:|
| `api_admin_limits` | id, requests_per_minute, max_api_keys, daily_weighted_limit, monthly_weighted_limit, updated_at, updated_by | 1 | 2 |
| `api_plan_limits` | plan, requests_per_minute, max_api_keys, daily_weighted_limit, monthly_weighted_limit, updated_at, updated_by | 4 | 2 |
| `api_scope_default_limits` | service_slug, requests_per_minute, daily_weighted_limit, monthly_weighted_limit, updated_by, updated_at | 1 | 2 |
| `api_service_dependencies` | id, service_id, depends_on_service_id, dependency_type, description, created_by, created_at | 1 | 5 |
| `api_service_versions` | id, service_id, version, snapshot, change_note, created_by, created_at | 2 | 3 |
| `api_services` | id, slug, name, description, category, endpoint_path, http_method, docs_markdown, status, source_type, owner_id, healthcheck_config, last_health_status, last_health_check_at, created_at, updated_at, archived_at, current_version, weight | 4 | 5 |
| `audit_logs` | id, actor_id, action, entity_type, entity_id, details, created_at | 2 | 3 |
| `incident_updates` | id, incident_id, status, message, created_by, created_at | 2 | 3 |
| `incidents` | id, title, description, severity, status, affected_services, started_at, resolved_at, created_by, updated_at | 1 | 3 |
| `maintenance_windows` | id, service_id, enabled, message, starts_at, ends_at, updated_by, updated_at | 1 | 3 |
| `organization_invitations` | id, organization_id, project_id, email, recipient_user_id, role, invited_by, expires_at, accepted_at, declined_at, revoked_at, created_at, organization_name | 1 | 3 |
| `organization_members` | organization_id, user_id, role, invited_by, created_at | 1 | 2 |
| `organization_service_limits` | organization_id, service_slug, requests_per_minute, daily_weighted_limit, monthly_weighted_limit, updated_by, updated_at | 1 | 2 |
| `organizations` | id, name, kind, owner_id, created_at, updated_at, is_default_workspace, archived_at, deletion_requested_at, purge_after, deletion_was_archived | 1 | 3 |
| `profiles` | id, email, display_name, avatar_url, role, created_at, updated_at, plan, plan_source, plan_expires_at, plan_grace_until, account_status, updated_by | 2 | 2 |
| `project_members` | project_id, user_id, role, created_at | 1 | 2 |
| `project_service_limits` | project_id, service_slug, requests_per_minute, updated_by, updated_at, daily_weighted_limit, monthly_weighted_limit | 1 | 2 |
| `projects` | id, organization_id, name, slug, description, created_by, created_at, updated_at | 1 | 3 |
| `user_feedback` | id, user_id, title, details, page_path, rating, status, created_at, updated_at | 4 | 2 |
| `user_notifications` | id, user_id, title, body, type, metadata, read_at, created_at | 4 | 2 |

### private (7 tables)

| Table | Columns (ordered) | Policies | Indexes | FORCE RLS |
|---|---|---:|---:|---|
| `api_demo_config` | id, secret_hash | 0 | 1 | yes |
| `api_demo_usage` | id, client_hash, service_slug, request_method, created_at | 0 | 2 | yes |
| `api_keys` | id, user_id, label, key_prefix, key_hash, scopes, created_at, last_used_at, expires_at, revoked_at, organization_id, project_id | 1 | 5 | no |
| `api_scope_pool_limits` | id, requests_per_minute, daily_weighted_limit, monthly_weighted_limit, updated_at, updated_by | 0 | 2 | no |
| `api_usage` | id, api_key_id, user_id, service_slug, request_method, status_code, latency_ms, created_at, service_weight, aggregated_at, organization_id, project_id | 1 | 9 | no |
| `api_usage_hourly` | bucket_hour, user_id, service_slug, status_code, request_count, success_count, error_count, latency_count, total_latency_ms, weighted_usage, updated_at, organization_id, project_id | 0 | 5 | no |
| `api_usage_monthly_counters` | period_start, user_id, organization_id, project_id, service_slug, request_count, weighted_usage, updated_at, id | 0 | 5 | no |

The private schema has two explicit policies, both on `api_keys` and `api_usage`, scoped to `service_role`. The other private tables rely on RLS with no permissive policy and on their database grants. Do not add broad policies as a convenience.

Important special case: `private.api_usage_hourly` has no conventional primary key. It is protected by a unique expression index on its aggregation scope. Do not add a synthetic primary key without reviewing all aggregation and upsert callers.

## Custom triggers

| Table | Trigger | Event | Function |
|---|---|---|---|
| `public.api_service_dependencies` | `api_service_dependencies_prevent_cycle` | BEFORE INSERT OR UPDATE OF service_id, depends_on_service_id | `public.bmg_prevent_service_dependency_cycle()` |
| `public.organizations` | `organizations_scope_pool_owner_lock` | BEFORE INSERT OR DELETE OR UPDATE | `private.bmg_lock_scope_pool_owner()` |
| `public.profiles` | `profiles_create_personal_workspace` | AFTER INSERT | `private.bmg_create_personal_workspace_for_profile()` |

## Scheduled jobs

All five jobs were active at capture time.

| Job | Schedule | Command |
|---|---|---|
| `bmg-api-usage-aggregation` | `5,10,20,30,40,50 * * * *` | `select private.bmg_aggregate_api_usage()` |
| `bmg-api-usage-retention-24h` | `15 * * * *` | Delete aggregated `private.api_usage` rows older than 24 hours |
| `bmg-plan-expiration` | `0 * * * *` | `select private.bmg_expire_user_plans()` |
| `nox-demo-usage-retention` | `*/15 * * * *` | Delete demo usage older than 24 hours |
| `nox-platform-retention-cleanup` | `*/5 * * * *` | `select private.bmg_cleanup_expired_platform_data()` |

The platform cleanup function includes the four-day cleanup of hourly analytics. Monthly counters are separate and must be preserved.

## Function inventory and security-sensitive groups

The production catalog audit found 67 functions across `public` and `private`. A separate generated Supabase TypeScript declaration is useful for API typing, but it is not a substitute for the function source, ownership, grants, or SQL definitions.

Security-sensitive function groups to preserve and audit as a unit:

- Authorization and usage lifecycle: `bmg_authorize_api_request`, `bmg_authorize_demo_request`, `bmg_complete_api_request`.
- Usage aggregation and cleanup: `bmg_aggregate_api_usage`, `bmg_get_monthly_usage`, `bmg_cleanup_expired_platform_data`.
- Account/key management: `bmg_create_api_key`, `bmg_update_api_key`, `bmg_delete_api_key`, `bmg_revoke_organization_api_key`, admin key functions.
- Workspace/project access: organization membership, invitations, project creation, archiving, deletion and quota functions.
- Admin read/write operations: admin analytics, request logs, audit logs, service configuration and account administration.

Four public SECURITY DEFINER functions were executable by `anon` in the inspected ACLs. Three require the server-side secret check (`bmg_authorize_api_request`, `bmg_authorize_demo_request`, `bmg_complete_api_request`); `bmg_get_public_status` is the intended public status reader. This is an ACL inventory, not a complete security audit of all 67 functions.

## Sequences

The catalog exposed four sequences:

- `private.api_demo_usage_id_seq`
- `private.api_usage_id_seq`
- `private.api_usage_monthly_counters_id_seq`
- `public.audit_logs_id_seq`

## What this reference does not include

This file intentionally does not include full function bodies, exact grants for every table/sequence, Auth provider configuration, Storage policies, data rows, secrets, or a runnable SQL schema dump. Those items require separate verified exports. In particular, Supabase Auth provider settings are project configuration and must not be inferred from database catalogs.

**Rebuild status remains NOT READY.** Use this inventory as a checklist for the next export and semantic migration comparison, not as instructions to bootstrap a new database.
