import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("API key update RPC is not executable by anonymous/public roles", () => {
  const sql = read("../supabase/migrations/20261121030941_tighten_api_rpc_execute_grants.sql");
  assert.match(sql, /revoke all on function public\.bmg_update_api_key\(uuid, text, timestamptz\) from public, anon/i);
  assert.match(sql, /grant execute on function public\.bmg_update_api_key\(uuid, text, timestamptz\) to authenticated/i);
});

test("API key authorization RPC requires the server secret and rejects the legacy signature", () => {
  const sql = read("../supabase/migrations/20261123080007_secure_api_key_authorization_rpc.sql");
  assert.match(sql, /p_server_secret text/i);
  assert.match(sql, /private\.api_demo_config/i);
  assert.match(sql, /extensions\.digest\(convert_to\(p_server_secret/i);
  assert.match(sql, /drop function public\.bmg_authorize_api_request\(text,text,text\)/i);
  for (const path of [
    "../app/api/v1/ai/gemini/route.ts",
    "../app/api/v1/ai/gptfree/route.ts",
    "../app/api/v1/ai/star-x/route.ts",
    "../app/api/v1/ai/chatgpt/route.ts",
  ]) {
    const route = read(path);
    assert.ok(route.includes("serverSecret: process.env.BMG_DEMO_RPC_SECRET"), path);
    assert.ok(route.includes("authorizeManagedServiceRequest"), path);
    assert.ok(!route.includes("p_server_secret:"), path);
  }
});

test("protected routes are verified on the server before rendering", () => {
  const proxy = read("../proxy.ts");
  assert.match(proxy, /supabase\.auth\.getClaims\(\)/);
  assert.match(proxy, /protectedRoute && !claims/);
  assert.match(proxy, /NextResponse\.redirect/);
  assert.match(proxy, /Cache-Control/);
});

test("server-only credentials are not referenced by browser application modules", () => {
  const roots = ["../app", "../components", "../lib/supabase"];
  const forbidden = /process\.env\.(?:SUPABASE_SERVICE_ROLE_KEY|SUPABASE_SECRET_KEY|BMG_DEMO_RPC_SECRET|GPTFREE_FIREBASE_API_KEY|CHATGPT_SESSION_SECRET|GEMINI_SESSION_SECRET)/;
  const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return entry.name === "api" && dir.endsWith("/app") ? [] : walk(path);
    return /\.(?:ts|tsx|js|jsx)$/.test(entry.name) && !path.includes("/api/") ? [path] : [];
  });
  for (const root of roots) for (const file of walk(new URL(root, import.meta.url).pathname)) {
    assert.doesNotMatch(readFileSync(file, "utf8"), forbidden, file);
  }
});

test("public demo RPC is server-secret protected, serialized and quota-limited", () => {
  const migration = read("../supabase/migrations/20261120071000_secure_public_demo_rpc.sql");
  assert.match(migration, /p_server_secret text/i);
  assert.match(migration, /private\.api_demo_config/i);
  assert.match(migration, /extensions\.digest\(convert_to\(p_server_secret/i);
  assert.match(migration, /pg_advisory_xact_lock/i);
  assert.match(migration, /v_limit:=case when p_service_slug='aql-gemini' then 4 else 20 end/i);
  assert.match(migration, /created_at>now\(\)-interval '1 minute'/i);
  assert.match(migration, /created_at<now\(\)-interval '24 hours'/i);
  assert.match(migration, /revoke all on function public\.bmg_authorize_demo_request\(text,text,text,text\) from public,authenticated/i);
  assert.match(migration, /grant execute on function public\.bmg_authorize_demo_request\(text,text,text,text\) to anon,service_role/i);
});

test("all no-key demo paths require the configured website origin and server-side RPC", () => {
  const routes = [
    "../app/api/v1/ai/gemini/route.ts",
    "../app/api/v1/ai/gptfree/route.ts",
    "../app/api/v1/ai/star-x/route.ts",
    "../app/api/v1/ai/chatgpt/route.ts",
  ];
  for (const path of routes) {
    const route = read(path);
    assert.match(route, /if\s*\(!token\s*&&\s*!isWebsiteTestRequest\(request\)\)/, path);
    assert.match(route, /serverSecret:\s*process\.env\.BMG_DEMO_RPC_SECRET/, path);
    assert.match(route, /authorizeManagedServiceRequest/, path);
  }
  const manager = read("../lib/server/service-manager.ts");
  assert.match(manager, /origin === configuredOrigin/);
  assert.match(manager, /Origin is a browser boundary, not a cryptographic identity mechanism/);
  const auth = read("../lib/core/managers/auth-manager.ts");
  assert.match(auth, /createHmac\("sha256", secret\)/);
  assert.match(auth, /x-vercel-forwarded-for/);
});

test("AI API routes enforce explicit bounded JSON request sizes", () => {
  const gemini = read("../app/api/v1/ai/gemini/route.ts");
  const gptfree = read("../app/api/v1/ai/gptfree/route.ts");
  const starX = read("../app/api/v1/ai/star-x/route.ts");
  const chatgpt = read("../app/api/v1/ai/chatgpt/route.ts");
  const manager = read("../lib/core/managers/request-manager.ts");
  for (const route of [gemini, gptfree, chatgpt]) {
    assert.ok(route.includes("1_048_576"));
    assert.ok(route.includes("readJsonRequestBody(request,"));
    assert.ok(route.includes("PayloadTooLargeError"));
    assert.ok(!route.includes("await request.text()"));
  }
  assert.ok(starX.includes("const MAX_BODY = 4 * 1024 * 1024;"));
  assert.ok(starX.includes("حجم الطلب يتجاوز 4 MB."));
  assert.ok(starX.includes("readJsonRequestBody(request, MAX_BODY)"));
  assert.ok(starX.includes("PayloadTooLargeError"));
  assert.ok(!starX.includes("await request.text()"));
  assert.ok(manager.includes("request.body?.getReader()"));
  assert.ok(manager.includes("await reader.cancel()"));
  assert.ok(manager.includes('new TextDecoder("utf-8", { fatal: true })'));
  assert.ok(manager.includes("Preserve the size-limit error if the underlying stream cannot cancel."));
});

test("Star X image downloads pin validated public DNS results and enforce a 4 MB cap", () => {
  const service = read("../services/photoroom.mjs");
  assert.ok(service.includes("const MAX_IMAGE_BYTES = 4 * 1024 * 1024;"));
  assert.ok(service.includes("resolveHost(hostname, { all: true, verbatim: true })"));
  assert.match(service, /isPublicAddress/);
  assert.match(service, /resolvePublicHttpsTarget\(value, resolveHost = lookup\)/);
  assert.match(service, /httpsRequest/);
  assert.match(service, /redirects <= MAX_IMAGE_REDIRECTS/);
  assert.ok(service.includes("callback(null, address, family)"));
  assert.match(service, /Authorization = authorization/);
  assert.ok(service.includes(`target.hostname === 'photoroom.com'`));
  assert.match(service, /readResponseTextBounded/);
  assert.ok(!service.includes("fetch(input,"));
  assert.ok(!service.includes("fetch(imageUrl,"));
});

test("API authorization enforces account-wide plan, minute and weighted quotas atomically", () => {
  const sql = read("../supabase/migrations/20261126063955_enforce_account_plan_usage_limits.sql");
  assert.match(sql, /nox_api_account:/);
  assert.match(sql, /for update/i);
  assert.match(sql, /api_admin_limits/i);
  assert.match(sql, /api_plan_limits/i);
  assert.match(sql, /v_recent_count>=v_requests_per_minute/i);
  assert.match(sql, /api_usage_hourly/i);
  assert.match(sql, /v_daily_usage\+v_usage_weight>v_daily_limit/i);
  assert.match(sql, /v_monthly_usage\+v_usage_weight>v_monthly_limit/i);
  assert.match(sql, /p_server_secret text/i);
});;;

test("GPTFree upstream and Firebase timeouts fit the 300-second Vercel route ceiling", () => {
  const route = read("../app/api/v1/ai/gptfree/route.ts");
  const duration = Number(route.match(/maxDuration\s*=\s*(\d+)/)?.[1]);
  const firebaseTimeouts = [...route.matchAll(/AbortSignal\.timeout\((\d+)_000\)/g)].map((match) => Number(match[1]));
  assert.equal(duration, 300);
  assert.deepEqual(firebaseTimeouts.sort((a, b) => a - b), [10, 10, 90]);
  assert.ok(10 + 10 + 90 < duration, "Firebase refresh + fresh auth + provider timeout must fit the route budget");
});

test("administrator role boundaries are enforced by the database RPC", () => {
  const sql = read("../supabase/migrations/20261121173724_protect_admin_role_boundaries.sql");
  assert.match(sql, /v_actor_role='admin' and v_target_role<>'user'/i);
  assert.match(sql, /Administrators cannot modify another administrator/i);
  assert.match(sql, /Only the owner can grant administrator access/i);
  assert.match(sql, /v_target_role='owner'/i);
});

test("admin request log RPC is role-gated and never returns network/device identifiers", () => {
  const sql = read("../supabase/migrations/20261121173846_add_admin_request_log_center.sql");
  assert.match(sql, /if not private\.bmg_is_admin\(\) then/i);
  assert.match(sql, /created_at>=now\(\)-make_interval\(hours=>v_hours\)/i);
  assert.match(sql, /revoke all on function public\.bmg_admin_get_request_logs[\s\S]*from public,anon/i);
  assert.match(sql, /grant execute on function public\.bmg_admin_get_request_logs[\s\S]*to authenticated/i);
  assert.doesNotMatch(sql, /ip_address|user_agent|device_id|request_body/i);
});

test("admin audit log RPC is restricted to administrators and paginates safely", () => {
  const sql = read("../supabase/migrations/20261121174122_add_admin_audit_log_center.sql");
  assert.match(sql, /if not private\.bmg_is_admin\(\) then/i);
  assert.match(sql, /least\(greatest\(coalesce\(p_page_size,25\),1\),100\)/i);
  assert.match(sql, /revoke all on function public\.bmg_admin_get_audit_logs[\s\S]*from public,anon/i);
  assert.match(sql, /grant execute on function public\.bmg_admin_get_audit_logs[\s\S]*to authenticated/i);
});

test("service dependency management is admin-only and rejects cycles", () => {
  const sql = read("../supabase/migrations/20261121174225_add_service_dependency_management.sql");
  assert.match(sql, /enable row level security/i);
  assert.match(sql, /using \(private\.bmg_is_admin\(\)\)/i);
  assert.match(sql, /Service dependency would create a cycle/i);
  assert.match(sql, /before insert or update of service_id,depends_on_service_id/i);
  assert.match(sql, /unique\(service_id,depends_on_service_id\)/i);
});

test("incident updates are public-readable but admin-write-only and append-only", () => {
  const sql = read("../supabase/migrations/20261121174453_add_incident_update_timeline.sql");
  assert.match(sql, /enable row level security/i);
  assert.match(sql, /for select to anon,authenticated using \(true\)/i);
  assert.match(sql, /for insert to authenticated with check \(private\.bmg_is_admin\(\)/i);
  assert.match(sql, /grant select on public\.incident_updates to anon,authenticated/i);
  assert.doesNotMatch(sql, /grant update|grant delete/i);
});

test("public status RPC exposes only bounded public incident updates", () => {
  const sql = read("../supabase/migrations/20261121174553_publish_incident_updates_on_status_page.sql");
  assert.match(sql, /limit 20/i);
  assert.match(sql, /'message',u\.message/i);
  assert.match(sql, /'created_at',u\.created_at/i);
  assert.doesNotMatch(sql, /created_by|actor_email|ip_address|user_agent/i);
  assert.match(sql, /grant execute on function public\.bmg_get_public_status\(\) to anon,authenticated/i);
});

test("API key deletion is permanent, serialized with authorization, and audited without secrets", () => {
  const sql = read("../supabase/migrations/20261122231638_hard_delete_api_keys.sql");
  assert.match(sql, /pg_advisory_xact_lock/i);
  assert.match(sql, /delete from private\.api_usage/i);
  assert.match(sql, /delete from private\.api_keys/i);
  assert.match(sql, /bmg_revoke_api_key[\s\S]*select public\.bmg_delete_api_key/i);
  assert.match(sql, /bmg_admin_revoke_api_key[\s\S]*select public\.bmg_admin_delete_api_key/i);
  assert.match(sql, /api_key\.admin_delete|api_key\.delete/i);
  assert.doesNotMatch(sql, /set revoked_at\s*=/i);
  const notificationCleanup = read("../supabase/migrations/20261122233346_hard_delete_api_key_notifications.sql");
  assert.match(notificationCleanup, /delete from public\.user_notifications/i);
  assert.match(notificationCleanup, /metadata->>'key_id'/i);
});

test("retired admin features are unscheduled and removed without cascading unrelated tables", () => {
  const sql = read("../supabase/migrations/20261122232258_remove_retired_admin_features.sql");
  assert.match(sql, /nox-reports-scheduler/i);
  assert.match(sql, /nox-webhook-delivery-worker/i);
  assert.match(sql, /drop table if exists public\.api_submissions/i);
  assert.match(sql, /drop table if exists public\.api_webhooks/i);
  assert.match(sql, /drop table if exists public\.api_webhook_deliveries/i);
  assert.match(sql, /drop table if exists public\.report_templates/i);
  assert.match(sql, /drop table if exists public\.report_runs/i);
  assert.match(sql, /drop table if exists public\.report_run_attempts/i);
  assert.match(sql, /drop table if exists private\.api_health_checks/i);
  assert.match(sql, /delete from vault\.secrets/i);
  assert.match(sql, /drop function if exists public\.bmg_webhook_claim_deliveries/i);
  assert.match(sql, /drop function if exists private\.bmg_reports_tick/i);
  assert.doesNotMatch(sql, /drop table[^;]*cascade/i);
  const extensionCleanup = read("../supabase/migrations/20261122233505_remove_unused_pg_net_extension.sql");
  assert.match(extensionCleanup, /drop extension if exists pg_net/i);
});

test("unused PostgreSQL extensions are removed and feedback RLS policies are optimized", () => {
  const extensions = read("../supabase/migrations/20261122234644_remove_unused_http_and_uuid_ossp.sql");
  assert.match(extensions, /drop extension if exists http/i);
  assert.match(extensions, /drop extension if exists "uuid-ossp"/i);

  const feedback = read("../supabase/migrations/20261122234750_optimize_feedback_rls_policies.sql");
  assert.match(feedback, /\(select auth\.uid\(\)\)/i);
  assert.match(feedback, /Users and admins can read feedback/i);
  assert.match(feedback, /\(select private\.bmg_is_admin\(\)\)/i);
  assert.doesNotMatch(feedback, /create policy "Admins can read all feedback"/i);
});


test("admin profile updates reject actors without a profile role", () => {
  const sql = read("../supabase/migrations/20261123075727_harden_admin_profile_missing_role_guard.sql");
  assert.match(sql, /v_actor_role is null or v_actor_role not in \('admin','owner'\)/i);
});


test("Gemini retries share one provider deadline within the 300-second Vercel route ceiling", () => {
  const service = read("../lib/server/gemini.ts");
  const route = read("../app/api/v1/ai/gemini/route.ts");
  const budget = Number(service.match(/REQUEST_BUDGET_MS\s*=\s*([\d_]+)/)?.[1]?.replaceAll("_", ""));
  const routeLimit = Number(route.match(/maxDuration\s*=\s*(\d+)/)?.[1]);
  assert.equal(routeLimit, 300);
  assert.equal(budget, 50_000);
  assert.match(service, /function timeoutFor\(deadline: number\)/);
  assert.doesNotMatch(service, /AbortSignal\.timeout\(CONFIG\.timeout\)/);
  assert.equal((service.match(/AbortSignal\.timeout\(timeoutFor\(deadline\)\)/g) || []).length, 4);
  assert.match(service, /askGeminiMethod2\(prompt, instruction, previous, deadline\)/);
  assert.match(service, /bootstrap\(deadline\)/);
});


test("usage completion retries transient failures and accepts idempotent RPC acknowledgements", () => {
  const manager = read("../lib/core/managers/usage-manager.ts");
  const migration = read("../supabase/migrations/20261126065015_harden_usage_completion_and_rpc_grants.sql");
  assert.match(manager, /COMPLETION_ATTEMPTS = 3/);
  assert.match(manager, /150 \* 2 \*\* attempt/);
  assert.match(manager, /result\.completed !== true/);
  assert.match(manager, /onError\(lastError\)/);
  const accessMigration = read("../supabase/migrations/20261204053954_lock_internal_rpc_and_set_300s_completion.sql");
  for (const statement of [
    "revoke all on function public.bmg_authorize_api_request(text, text, text, text) from public, anon, authenticated;",
    "grant execute on function public.bmg_authorize_api_request(text, text, text, text) to service_role;",
    "revoke all on function public.bmg_authorize_demo_request(text, text, text, text) from public, anon, authenticated;",
    "grant execute on function public.bmg_authorize_demo_request(text, text, text, text) to service_role;",
    "revoke all on function public.bmg_complete_api_request(bigint, integer, integer, text) from public, anon, authenticated;",
    "grant execute on function public.bmg_complete_api_request(bigint, integer, integer, text) to service_role;",
  ]) assert.ok(accessMigration.includes(statement), statement);
  assert.match(migration, /already_completed/);
  assert.match(migration, /status_code is not null/);
});


test("usage completion database window covers Star X provider and route deadlines", () => {
  const migration = read("../supabase/migrations/20261204053954_lock_internal_rpc_and_set_300s_completion.sql");
  const route = read("../app/api/v1/ai/star-x/route.ts");
  assert.match(migration, /p_latency_ms > 300000/);
  assert.match(route, /maxDuration = 300/);
  assert.match(route, /timeoutMs: 150000/);
  assert.match(migration, /create or replace function public\.bmg_complete_api_request\(\s*p_usage_id bigint,\s*p_status_code integer,\s*p_latency_ms integer,\s*p_server_secret text/s);
});

test("ChatGPT route duration fits the 300-second usage completion window", () => {
  const migration = read("../supabase/migrations/20261127151000_chatgpt_usage_completion_window.sql");
  const route = read("../app/api/v1/ai/chatgpt/route.ts");
  const client = read("../lib/server/chatgpt.ts");
  assert.match(migration, /p_latency_ms > 300000/);
  assert.match(route, /maxDuration = 300/);
  assert.match(client, /TIMEOUT_MS = 260_000/);
});

test("usage completion rejects missing or negative database acknowledgements", () => {
  const manager = read("../lib/core/managers/usage-manager.ts");
  assert.match(manager, /result === null/);
  assert.match(manager, /!\("completed" in result\)/);
  assert.match(manager, /result\.completed !== true/);
  assert.match(manager, /invalid_acknowledgement/);
});

test("Nox Core owns the usage completion RPC, retry policy and managed request lifecycle", () => {
  const manager = read("../lib/core/managers/usage-manager.ts");
  for (const fragment of [
    "completeManagedUsageTracking", "bmg_complete_api_request",
    "p_usage_id: usageId as number", "p_status_code: statusCode",
    "p_latency_ms: Math.max(0, Date.now() - startedAt)",
    "p_server_secret: serverSecret", "completeUsageTracking({",
  ]) assert.ok(manager.includes(fragment), fragment);

  const access = read("../lib/core/managers/managed-access-manager.ts");
  assert.ok(access.includes("completeManagedUsageTracking({"));
  assert.ok(access.includes("usageId: authorization.usageId"));
  assert.ok(access.includes("serverSecret,"));
  assert.ok(access.includes("statusCode,"));

  const routes = [
    "../app/api/v1/ai/gemini/route.ts",
    "../app/api/v1/ai/gptfree/route.ts",
    "../app/api/v1/ai/star-x/route.ts",
    "../app/api/v1/ai/chatgpt/route.ts",
  ];
  for (const path of routes) {
    const route = read(path);
    assert.ok(route.includes("access.completeUsage"), path);
    assert.ok(!route.includes("completeManagedUsageTracking"), path);
    assert.ok(!/rpc\(["\x27]bmg_complete_api_request/.test(route), path);
    assert.ok(!route.includes("p_usage_id:"), path);
    assert.equal(route.includes("p_server_secret"), false, path);
    assert.ok(route.includes("startedAt,"), path);
  }
});

test("usage completion retains service-specific status codes and timing boundaries", () => {
  const routes = [
    ["../app/api/v1/ai/gemini/route.ts", "finishUsage(502)", "finishUsage(200)"],
    ["../app/api/v1/ai/gptfree/route.ts", "finishUsage(502)", "finishUsage(200)"],
    ["../app/api/v1/ai/star-x/route.ts", "finishUsage(502)", "finishUsage(200)"],
  ];
  for (const [path, failure, success] of routes) {
    const route = read(path);
    assert.ok(route.includes(failure), path);
    assert.ok(route.includes(success), path);
    assert.ok(route.includes("const startedAt = Date.now()") || route.includes("const startedAt=Date.now()"), path);
  }
});

test("account quotas serialize requests across every API key owned by the account", () => {
  const sql = read("../supabase/migrations/20261126063955_enforce_account_plan_usage_limits.sql");
  assert.match(sql, /pg_advisory_xact_lock\(hashtextextended\('nox_api_account:'\|\|found_key\.user_id::text,0\)\)/i);
  assert.match(sql, /where u\.user_id=found_key\.user_id[\s\S]*u\.created_at>v_now-interval '1 minute'/i);
  assert.match(sql, /where u\.user_id=found_key\.user_id[\s\S]*u\.aggregated_at is null/i);
  assert.match(sql, /v_daily_usage\+v_usage_weight>v_daily_limit/i);
  assert.match(sql, /v_monthly_usage\+v_usage_weight>v_monthly_limit/i);
  assert.match(sql, /insert into private\.api_usage\(api_key_id,user_id,service_slug,request_method,service_weight\)/i);
});

test("hourly usage rollup locks pending rows and marks them aggregated in the same transaction", () => {
  const sql = read("../supabase/migrations/20261121204500_add_weighted_usage_rollups_and_analytics_periods.sql");
  assert.match(sql, /for update skip locked/i);
  assert.match(sql, /on conflict\(bucket_hour,user_id,service_slug,status_code\) do update/i);
  assert.match(sql, /request_count=private\.api_usage_hourly\.request_count\+excluded\.request_count/i);
  assert.match(sql, /weighted_usage=private\.api_usage_hourly\.weighted_usage\+excluded\.weighted_usage/i);
  assert.match(sql, /update private\.api_usage u[\s\S]*set aggregated_at=now\(\)[\s\S]*where u\.id=p\.id/i);
  assert.match(sql, /created_at < now\(\) - interval '10 minutes'/i);
});

test("quota calculations include both hourly aggregates and events not yet rolled up", () => {
  const authorization = read("../supabase/migrations/20261126063955_enforce_account_plan_usage_limits.sql");
  const analytics = read("../supabase/migrations/20261121230000_add_hourly_usage_and_full_plan_limits.sql");
  for (const sql of [authorization, analytics]) {
    assert.match(sql, /from private\.api_usage_hourly[\s\S]*union all[\s\S]*from private\.api_usage[\s\S]*aggregated_at is null/i);
    assert.match(sql, /weighted_usage/i);
  }
  assert.match(authorization, /v_daily_usage\+v_usage_weight>v_daily_limit/i);
  assert.match(authorization, /v_monthly_usage\+v_usage_weight>v_monthly_limit/i);
});

test("usage completion is idempotent and cannot overwrite a completed usage record", () => {
  const sql = read("../supabase/migrations/20261126065015_harden_usage_completion_and_rpc_grants.sql");
  assert.match(sql, /where id = p_usage_id[\s\S]*and status_code is null[\s\S]*and created_at >= now\(\) - interval '24 hours'/i);
  assert.match(sql, /select exists\([\s\S]*where id = p_usage_id and status_code is not null/i);
  assert.match(sql, /already_completed/);
  const manager = read("../lib/core/managers/usage-manager.ts");
  assert.match(manager, /COMPLETION_ATTEMPTS = 3/);
  assert.match(manager, /result\.completed !== true/);
  assert.match(manager, /onError\(lastError\)/);
});

test("API key creation uses the database's fixed NOX key format", () => {
  const page = read("../components/approved-pages.tsx");
  const migration = read("../supabase/migrations/20261125175134_api_key_prefix_nox_fixed_length.sql");
  assert.match(page, /new Uint8Array\(39\)/);
  assert.match(page, /const raw="nox_"\+token/);
  assert.match(page, /replace\(\/\\\+\/g,"-"\)/);
  assert.match(page, /replace\(\/\\\/\/g,"_"\)/);
  assert.match(migration, /length\(p_key\) <> 56/);
  assert.match(migration, /\^nox_\[A-Za-z0-9_-\]\{52\}\$/);
});

test("API key deletion RPCs resolve auth helpers with an empty search path", () => {
  const migration = read("../supabase/migrations/20261126190000_fix_api_key_delete_auth_resolution.sql");
  assert.equal((migration.match(/set search_path = ''/g) || []).length, 2);
  assert.equal((migration.match(/auth\.uid\(\)/g) || []).length, 3);
  assert.match(migration, /auth\.jwt\(\)/);
  assert.match(migration, /auth\.mfa_factors/);
  assert.match(migration, /aal2/);
  assert.match(migration, /private\.bmg_delete_api_key_internal\(p_id, v_actor, v_actor, false\)/);
  assert.match(migration, /private\.bmg_delete_api_key_internal\(p_id, null, v_actor, true\)/);
  assert.match(migration, /grant execute on function public\.bmg_delete_api_key\(uuid\) to authenticated/i);
});


test("API key update RPC resolves auth helpers with a restricted search path", () => {
  const migration = read("../supabase/migrations/20261126200000_fix_api_key_update_auth_search_path.sql");
  assert.match(migration, /auth\.uid\(\)/);
  assert.match(migration, /auth\.jwt\(\)/);
  assert.match(migration, /set search_path = ''/);
  assert.match(migration, /grant execute on function public\.bmg_update_api_key\(uuid, text, timestamptz\) to authenticated/i);
});


test("API key creation and deletion require a recent verified TOTP while name updates do not", () => {
  const migration = read("../supabase/migrations/20261126211000_require_mfa_and_add_invitation_inbox_support.sql");
  const create = migration.slice(migration.indexOf("create or replace function public.bmg_create_api_key"), migration.indexOf("create or replace function public.bmg_delete_api_key"));
  const remove = migration.slice(migration.indexOf("create or replace function public.bmg_delete_api_key"), migration.indexOf("create or replace function public.bmg_authorize_api_request"));
  const update = migration.slice(migration.indexOf("create or replace function public.bmg_update_api_key"), migration.indexOf("alter table public.organizations"));
  assert.match(create, /Two-factor authentication required/);
  assert.match(create, /Recent authenticator verification required/);
  assert.match(create, /auth\.mfa_factors/);
  assert.match(remove, /Two-factor authentication required/);
  assert.match(remove, /Recent authenticator verification required/);
  assert.match(remove, /bmg_delete_api_key_internal/);
  assert.doesNotMatch(update, /auth\.mfa_factors|auth\.jwt|Recent authenticator verification required/);
  const ui = read("../components/approved-pages.tsx");
  const keyWorkspace = ui.slice(ui.indexOf("export function ApiKeysWorkspace"), ui.indexOf("export function CreateApiKeyWorkspace"));
  const createWorkspace = ui.slice(ui.indexOf("export function CreateApiKeyWorkspace"), ui.indexOf("export function SettingsWorkspace"));
  assert.match(keyWorkspace, /saveName\(\).*?performUpdate\(\)/);
  assert.match(keyWorkspace, /beginSensitiveAction\(\{kind:"delete",row\}\)/);
  assert.match(createWorkspace, /db\.auth\.mfa\.challenge/);
  assert.match(createWorkspace, /db\.auth\.mfa\.verify/);
  assert.match(createWorkspace, /onClick=\{requestCreate\}/);
});

test("organization workspaces, project membership and invitation inbox use authenticated RPCs", () => {
  const migration = read("../supabase/migrations/20261126210000_add_workspaces_projects_invitations_and_key_mfa.sql");
  const followup = read("../supabase/migrations/20261126211000_require_mfa_and_add_invitation_inbox_support.sql");
  for (const table of ["organizations","organization_members","projects","project_members","organization_invitations","project_service_limits"]) {
    assert.ok(migration.toLowerCase().includes("create table if not exists public."+table.toLowerCase()));
  }
  assert.match(migration, /enable row level security/);
  assert.match(migration, /bmg_create_organization/);
  assert.match(migration, /bmg_create_project/);
  assert.match(migration, /bmg_invite_organization_member/);
  assert.match(migration, /bmg_respond_to_organization_invitation/);
  assert.match(followup, /organization_name/);
  const inbox = read("../components/notifications-center.tsx");
  assert.match(inbox, /organization_invitations/);
  assert.match(inbox, /bmg_respond_to_organization_invitation/);
  assert.match(inbox, /قبول الدعوة/);
  const portal = read("../components/portal.tsx");
  assert.ok(portal.includes("/dashboard/notifications"));
});


test("API keys are assigned to a project only when the actor has project key-creation access", () => {
  const migration = read("../supabase/migrations/20261126213000_enable_project_specific_api_keys.sql");
  assert.match(migration, /p_project_id uuid default null/i);
  assert.match(migration, /auth\.mfa_factors/);
  assert.match(migration, /Recent authenticator verification required/);
  assert.match(migration, /m\.role in \('owner','admin'\)/i);
  assert.match(migration, /pm\.role in \('owner','developer'\)/i);
  assert.match(migration, /insert into private\.api_keys\(user_id,organization_id,project_id/i);
  assert.match(migration, /revoke all on function public\.bmg_create_api_key\(text,text,timestamptz,uuid\) from public,anon/i);
  const ui = read("../components/approved-pages.tsx");
  const create = ui.slice(ui.indexOf("export function CreateApiKeyWorkspace"), ui.indexOf("export function SettingsWorkspace"));
  assert.match(create, /projectOptions/);
  assert.match(create, /p_project_id:projectId/);
  assert.match(create, /اختر المشروع/);
});
