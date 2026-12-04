import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("Nox Core owns request-scoped Supabase RPC client configuration", () => {
  const manager = read("../lib/core/managers/supabase-rpc-manager.ts");
  for (const fragment of [
    'import { createClient } from "@supabase/supabase-js"',
    "export type ManagedSupabaseRpc",
    "export function createManagedSupabaseRpc()",
    "process.env.NEXT_PUBLIC_SUPABASE_URL",
    "process.env.SUPABASE_SECRET_KEY",
    'key.startsWith("sb_secret_")',
    "persistSession: false",
    "autoRefreshToken: false",
    "client.rpc(procedure, args as never)",
  ]) assert.ok(manager.includes(fragment), fragment);
  assert.doesNotMatch(manager, /NEXT_PUBLIC_SUPABASE_ANON_KEY/);
});

test("Nox access manager creates and shares the request-scoped RPC transport", () => {
  const access = read("../lib/core/managers/managed-access-manager.ts");
  assert.ok(access.includes("createManagedSupabaseRpc()"));
  assert.ok(access.includes("authorizeManagedRequest({"));
  assert.ok(access.includes("completeManagedUsageTracking({"));
  assert.ok(access.includes("usageId: authorization.usageId"));
  assert.ok(access.includes("return Object.freeze({"));
});

test("each AI route obtains its shared RPC transport through Nox access manager", () => {
  const routes = [
    "../app/api/v1/ai/gemini/route.ts",
    "../app/api/v1/ai/gptfree/route.ts",
    "../app/api/v1/ai/star-x/route.ts",
    "../app/api/v1/ai/image-analysis-tool/route.ts",
  ];

  for (const path of routes) {
    const route = read(path);
    assert.ok(route.includes("authorizeManagedServiceRequest"), path);
    assert.ok(route.includes("access.completeUsage"), path);
    assert.ok(!route.includes("completeManagedUsageTracking"), path);
    assert.ok(!route.includes("rpc,"), path);
    assert.ok(!route.includes("createManagedSupabaseRpc("), path);
    assert.ok(!route.includes("authorizeManagedRequest("), path);
    assert.ok(!route.includes('@supabase/supabase-js'), path);
    assert.ok(!route.includes("createClient("), path);
  }
});
