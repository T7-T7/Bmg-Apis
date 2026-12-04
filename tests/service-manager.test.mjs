import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("server service manifest contains the five immutable registered services", () => {
  const manager = read("../lib/server/service-manager.ts");
  for (const slug of ['"aql-gemini"', "gptfree", '"star-x"', '"image-analysis-tool"', '"chatgpt"']) assert.ok(manager.includes(slug));
  assert.ok(manager.includes("Object.freeze"));
  assert.ok(manager.includes("getManagedService"));
  assert.ok(manager.includes("listManagedServices"));
  assert.ok(manager.includes('authorization: "supabase-rpc"'));
  assert.ok(!manager.includes("new Function("));
  assert.ok(!manager.includes("eval("));
});

test("registered services have unique routes and bounded runtime metadata", () => {
  const manager = read("../lib/server/service-manager.ts");
  const routes = [...manager.matchAll(/route: "(\/api\/v1\/ai\/[^"]+)"/g)].map((match) => match[1]);
  assert.equal(routes.length, 5);
  assert.equal(new Set(routes).size, routes.length);
  assert.equal((manager.match(/maxDuration: 300/g) || []).length, 5);
  assert.doesNotMatch(manager, /maxDuration: (?:60|120|180),/);
});

test("all registered API routes delegate through the compatibility adapter", () => {
  const routes = [
    ["../app/api/v1/ai/gemini/route.ts", 'executeManagedService("aql-gemini", request'],
    ["../app/api/v1/ai/gptfree/route.ts", 'executeManagedService("gptfree", request'],
    ["../app/api/v1/ai/star-x/route.ts", 'executeManagedService("star-x", request'],
    ["../app/api/v1/ai/image-analysis-tool/route.ts", 'executeManagedService("image-analysis-tool", request'],
    ["../app/api/v1/ai/chatgpt/route.ts", 'executeManagedService("chatgpt", request'],
  ];
  for (const [path, call] of routes) {
    const source = read(path);
    assert.ok(source.includes(call), path);
    assert.ok(source.includes("managedServiceOptions()"), path);
    assert.ok(source.includes("export async function OPTIONS()"), path);
  }
});

test("core engine owns request identity, method gate, response headers and failure boundary", () => {
  const engine = read("../lib/core/engine/executor.ts");
  for (const fragment of [
    "randomUUID", "request.method !== service.method", "X-Request-Id",
    "X-Service-Manager", "X-Service-Slug", "Server-Timing",
    "X-Content-Type-Options", "onFailure(requestId", "new Response(response.body",
  ]) assert.ok(engine.includes(fragment), fragment);
});

test("service manager delegates lifecycle execution to Nox Core", () => {
  const manager = read("../lib/server/service-manager.ts");
  for (const fragment of [
    "executeRequestPipeline", 'managerName: "Nox Core"', 'Cache-Control": "no-store"',
    "Origin is a browser boundary, not a cryptographic identity mechanism",
  ]) assert.ok(manager.includes(fragment), fragment);
});

test("managed API routes share one consistent CORS preflight policy", () => {
  const manager = read("../lib/server/service-manager.ts");
  for (const fragment of [
    "function managedServiceOptions(): Response", "status: 204", "new Response(null",
    'Access-Control-Allow-Origin": "*"', 'Access-Control-Allow-Methods": "POST, OPTIONS"',
    'Access-Control-Allow-Headers": "Content-Type, Authorization"',
    'Access-Control-Max-Age": "86400"', 'Cache-Control": "no-store"',
  ]) assert.ok(manager.includes(fragment), fragment);
});


test("shared auth manager preserves supported bearer formats and demo fingerprint boundary", () => {
  const auth = read("../lib/core/managers/auth-manager.ts");
  assert.ok(auth.includes("parseApiKeyAuthorization"));
  assert.ok(auth.includes("nox_live_"));
  assert.ok(auth.includes("bmg_live_"));
  assert.ok(auth.includes("createDemoClientHash"));
  assert.ok(auth.includes("createHmac"));
  for (const path of [
    "../app/api/v1/ai/gemini/route.ts",
    "../app/api/v1/ai/gptfree/route.ts",
    "../app/api/v1/ai/star-x/route.ts",
    "../app/api/v1/ai/image-analysis-tool/route.ts",
    "../app/api/v1/ai/chatgpt/route.ts",
  ]) {
    const route = read(path);
    assert.ok(route.includes("parseApiKeyAuthorization"), path);
    assert.ok(route.includes("createDemoClientHash"), path);
    assert.ok(!route.includes("createHmac"), path);
    assert.ok(!route.includes(".match(/^Bearer"), path);
  }
});

test("all AI routes delegate usage completion and RPC contract to Nox Core", () => {
  const usage = read("../lib/core/managers/usage-manager.ts");
  assert.ok(usage.includes("completeManagedUsageTracking"));
  assert.ok(usage.includes("completeUsageTracking"));
  assert.ok(usage.includes("if (!usageId) return"));
  assert.ok(usage.includes("onError(lastError)"));
  const access = read("../lib/core/managers/managed-access-manager.ts");
  assert.ok(access.includes("completeManagedUsageTracking({"));
  assert.ok(access.includes("serverSecret,"));
  for (const path of [
    "../app/api/v1/ai/gemini/route.ts",
    "../app/api/v1/ai/gptfree/route.ts",
    "../app/api/v1/ai/star-x/route.ts",
  ]) {
    const route = read(path);
    assert.ok(route.includes("access.completeUsage"), path);
    assert.ok(!route.includes("completeManagedUsageTracking"), path);
    assert.ok(!/rpc\(["']bmg_complete_api_request/.test(route), path);
    assert.ok(!route.includes("p_usage_id:"), path);
  }
});


test("shared request manager enforces byte limits while preserving route-specific limits", () => {
  const manager = read("../lib/core/managers/request-manager.ts");
  for (const fragment of [
    "PayloadTooLargeError", "readJsonRequestBody", "content-length",
    "request.body?.getReader()", "total > maxBytes", "TextDecoder", "JSON.parse",
  ]) assert.ok(manager.includes(fragment), fragment);
  const routes = [
    ["../app/api/v1/ai/gemini/route.ts", "MAX_BODY_BYTES"],
    ["../app/api/v1/ai/gptfree/route.ts", "MAX_BODY"],
    ["../app/api/v1/ai/star-x/route.ts", "MAX_BODY"],
  ];
  for (const [path, limit] of routes) {
    const route = read(path);
    assert.ok(route.includes("readJsonRequestBody(request, " + limit + ")"), path);
    assert.ok(route.includes("instanceof PayloadTooLargeError"), path);
    assert.ok(!route.includes("request.body?.getReader()"), path);
  }
});

test("all five services delegate Supabase authorization RPC execution to Nox Core", () => {
  const authorization = read("../lib/core/managers/authorization-manager.ts");
  const access = read("../lib/core/managers/managed-access-manager.ts");
  for (const fragment of [
    "authorizeManagedRequest", "bmg_authorize_api_request",
    "bmg_authorize_demo_request", "p_server_secret: serverSecret",
    "p_service_slug: serviceSlug", "clientHash()",
    "result?.authorized === true", "Number(result?.usage_id) || null",
  ]) assert.ok(authorization.includes(fragment), fragment);
  assert.ok(access.includes("createManagedSupabaseRpc()"));
  assert.ok(access.includes("authorizeManagedRequest({"));

  for (const path of [
    "../app/api/v1/ai/gemini/route.ts",
    "../app/api/v1/ai/gptfree/route.ts",
    "../app/api/v1/ai/star-x/route.ts",
  ]) {
    const route = read(path);
    assert.ok(route.includes("authorizeManagedServiceRequest"), path);
    assert.ok(route.includes("serviceSlug:"), path);
    assert.ok(route.includes("serverSecret: process.env.BMG_DEMO_RPC_SECRET"), path);
    assert.ok(!route.includes('rpc("bmg_authorize_api_request"'), path);
    assert.ok(!route.includes('rpc("bmg_authorize_demo_request"'), path);
  }
});

test("authorization refactor keeps public denial mapping in each service route", () => {
  const expected = [
    ["../app/api/v1/ai/gemini/route.ts", "تجاوزت حدود الاستخدام المسموح بها لحسابك أو مفتاحك."],
    ["../app/api/v1/ai/gptfree/route.ts", "تجاوزت حدود الاستخدام المسموح بها لحسابك أو مفتاحك."],
    ["../app/api/v1/ai/star-x/route.ts", "تجاوزت حدود الاستخدام المسموح بها لحسابك أو مفتاحك."],
  ];
  for (const [path, message] of expected) assert.ok(read(path).includes(message), path);
});


test("Nox Core passes its execution context into each service route", () => {
  const manager = read("../lib/server/service-manager.ts");
  assert.ok(manager.includes("handler: (context: ExecutionContext) => Promise<Response>"));
  assert.ok(manager.includes("handler,"));

  for (const path of [
    "../app/api/v1/ai/gemini/route.ts",
    "../app/api/v1/ai/gptfree/route.ts",
    "../app/api/v1/ai/star-x/route.ts",
  ]) {
    const route = read(path);
    assert.ok(route.includes("context: ExecutionContext"), path);
    assert.ok(route.includes("(context) => handlePost(request, context)"), path);
    assert.ok(route.includes("requestId: context.requestId"), path);
  }
});

test("usage completion failures carry the originating Nox request id", () => {
  for (const path of [
    "../app/api/v1/ai/gemini/route.ts",
    "../app/api/v1/ai/gptfree/route.ts",
    "../app/api/v1/ai/star-x/route.ts",
  ]) {
    const route = read(path);
    assert.match(route, /requestId:\s*context\.requestId/);
    assert.match(route, /error:\s*cause instanceof Error\s*\?\s*cause\.message\s*:\s*cause/);
    assert.ok(route.includes("context.requestId"), path);
  }
});


test("all five production route declarations match the 300-second registry ceiling", () => {
  const routes = [
    "../app/api/v1/ai/gemini/route.ts",
    "../app/api/v1/ai/gptfree/route.ts",
    "../app/api/v1/ai/chatgpt/route.ts",
    "../app/api/v1/ai/star-x/route.ts",
    "../app/api/v1/ai/image-analysis-tool/route.ts",
  ];
  for (const path of routes) {
    const source = read(path);
    assert.match(source, /export const maxDuration = 300;/, path);
    assert.match(source, /executeManagedService\(/, path);
  }
});

test("internal Supabase RPC transport requires the server-only secret key", () => {
  const transport = read("../lib/core/managers/supabase-rpc-manager.ts");
  assert.ok(transport.includes('process.env.SUPABASE_SECRET_KEY'));
  assert.ok(transport.includes('key.startsWith("sb_secret_")'));
  assert.ok(!transport.includes("NEXT_PUBLIC_SUPABASE_ANON_KEY"));
  assert.ok(!transport.includes("NEXT_PUBLIC_SUPABASE_SECRET_KEY"));
});

test("every registered route uses the shared authorization and usage lifecycle", () => {
  const routes = [
    "../app/api/v1/ai/gemini/route.ts",
    "../app/api/v1/ai/gptfree/route.ts",
    "../app/api/v1/ai/chatgpt/route.ts",
    "../app/api/v1/ai/star-x/route.ts",
    "../app/api/v1/ai/image-analysis-tool/route.ts",
  ];
  for (const path of routes) {
    const source = read(path);
    assert.ok(source.includes("authorizeManagedServiceRequest"), path);
    assert.ok(source.includes("parseApiKeyAuthorization"), path);
    assert.ok(source.includes("serverSecret: process.env.BMG_DEMO_RPC_SECRET"), path);
    assert.ok(source.includes("completeUsage") || source.includes("access.completeUsage"), path);
  }
});
