# Function and Migration Reconciliation

Checked against the live Supabase catalog on 2026-12-04. This is a read-only comparison; no database functions, grants, or data were changed.

## Scope and method

- Compared selected production function signatures, definitions, SECURITY DEFINER flags, search_path settings, and ACLs with SQL migration files on `main`.
- Reviewed the request authorization/demo/completion and usage aggregation/retention path, plus selected API-key, workspace, invitation, and admin-log functions.
- This is a targeted audit, not a byte-for-byte reconciliation of all 67 database functions. Any item not directly inspected is marked unresolved.

## Findings

### 1. Request authorization and server-secret guard

Production functions:
- `public.bmg_authorize_api_request(text,text,text,text)`
- `public.bmg_authorize_demo_request(text,text,text,text)`
- `public.bmg_complete_api_request(bigint,integer,integer,text)`

The current production definitions check the supplied server secret against a SHA-256 digest stored in `private.api_demo_config` before proceeding. The completion RPC also validates usage ID, HTTP status, and latency, and only completes a still-pending usage row within the 24-hour window.

Related migration chain exists in `main`:
- `20261120010000_harden_profile_and_api_authorization.sql`
- `20261120071000_secure_public_demo_rpc.sql`
- `20261123080007_secure_api_key_authorization_rpc.sql`
- `20261126065015_harden_usage_completion_and_rpc_grants.sql`
- `20261126180000_extend_usage_completion_latency_window.sql`
- `20261121204500_add_weighted_usage_rollups_and_analytics_periods.sql`
- `20261127093056_monthly_usage_counters_and_four_day_analytics.sql`
- subsequent scope/quota migrations.

Status: **migration chain represented, but production has drift from the committed sequence** (details below).

### 2. Confirmed ACL drift: API authorization RPC

The production ACL for `public.bmg_authorize_api_request(text,text,text,text)` currently includes:
- `anon`
- `authenticated`
- `service_role`

The committed migration `20261126065015_harden_usage_completion_and_rpc_grants.sql` explicitly revokes execution from `public` and `authenticated`, then grants it to `anon` and `service_role`. No later migration in the inspected chain re-grants `authenticated`.

Status: **confirmed production/repository ACL mismatch**.

Security interpretation: this is excess permission compared with the committed policy, but it is not by itself proof of an exploitable vulnerability because the function validates the server secret before authorizing an API key. It should still be reconciled deliberately. No production grant was changed during this audit.

### 3. Confirmed definition drift: completion latency ceiling

Production `public.bmg_complete_api_request` accepts latency values up to **300,000 ms**.

The latest inspected migration defining this function, `20261126180000_extend_usage_completion_latency_window.sql`, sets the maximum to **180,000 ms**. The earlier migration used 120,000 ms.

Status: **confirmed production/repository definition mismatch**. The reason for the production 300-second ceiling is not established by the inspected migration history. Do not overwrite it automatically; first verify the route/function timeout contract and intended maximum.

### 4. Monthly counters and aggregation

Production `private.bmg_get_monthly_usage` reads from `private.api_usage_monthly_counters` and adds unaggregated raw usage. Production `private.bmg_aggregate_api_usage` writes both hourly analytics and monthly counters before marking raw rows aggregated.

The same core design is present in `20261127093056_monthly_usage_counters_and_four_day_analytics.sql`. The current production aggregation definition includes later scope fields (organization/project) and their conflict keys, consistent with the later scope/quota work.

Status: **represented by a migration chain and later scope evolution**; not a clean single-file snapshot.

### 5. Four-day hourly analytics retention

Production `private.bmg_cleanup_expired_platform_data` now deletes hourly analytics older than four days while retaining monthly counters. This matches the corrective migration `20261204031120_resume_four_day_hourly_analytics_retention.sql`.

Status: **matched to the corrective migration**.

### 6. Demo retention and platform cleanup

Production platform cleanup removes demo usage, request telemetry, hourly analytics, expired/revoked platform records, and archived workspace/service data according to its current retention windows. The inspected migration chain starts in:
- `20261127082250_platform_data_retention_and_workspace_deletion.sql`
- `20261127082458_extend_platform_retention_for_archived_services_and_cron_runs.sql`
- `20261127082726_pause_hourly_history_purge_until_monthly_counters.sql`
- `20261204031120_resume_four_day_hourly_analytics_retention.sql`

Production has the later four-day hourly deletion restored. The separately scheduled `nox-demo-usage-retention` job is not represented as a separate scheduling migration in the inspected migration directory; demo cleanup is also performed by the platform cleanup function.

Status: **cleanup function represented; standalone demo cron schedule not found in inspected migration files**.

### 7. Selected key, workspace, invitation, and admin functions

The inspected production definitions show these controls:
- API key creation requires an authenticated user, a valid key format, verified TOTP, recent AAL2/TOTP evidence, active account status, and project/workspace membership or ownership.
- API key update is owner-scoped; admin update checks the admin helper and validates scope/expiry input.
- Admin API-key deletion checks `private.bmg_is_admin()` and delegates to the internal deletion function.
- Workspace archive/delete paths check the authenticated owner, protect the default personal workspace, revoke affected keys/invitations, and record audit events.
- Organization invitations require management permission; responses are restricted to the addressed recipient and pending invitation.
- Organization key revocation requires verified MFA, recent AAL2/TOTP, and an ownership/admin relationship.
- Both admin request-log overloads (7 and 9 arguments) explicitly check `private.bmg_is_admin()`.

Status: **sampled authorization guards present**. This does not constitute a complete body audit of every administrative function.

## Rebuild implications

1. The existing `supabase/migrations` directory is not a self-contained bootstrap for a fresh database; the earlier rebuild report documents the missing base-schema history.
2. The production database contains function evolution and permission state that cannot safely be reconstructed by applying the current files blindly.
3. Before any clean rebuild, produce a complete schema/function/grant export and reconcile the two confirmed differences above.
4. Do not create a new database, Supabase branch, or test environment without the user's explicit approval.
5. Do not apply any of the suggested reconciliation changes to production until the intended ACL and completion timeout are confirmed.

## Remaining work

- Finish semantic comparison for every remaining production function and every function-related migration.
- Verify all function owners, ACLs, `search_path` settings, trigger dependencies, and cron job definitions in a machine-readable snapshot.
- Export/verify Supabase Auth provider and URL configuration separately; these settings are not included in PostgreSQL catalog exports.
- Then validate the five Nox service routes and their contracts without replacing upstream providers or making unapproved external calls.
