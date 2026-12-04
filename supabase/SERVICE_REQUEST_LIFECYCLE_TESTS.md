# NOX Service Request Lifecycle and Verification Report

**Review date:** 2026-12-04  
**Repository:** `T7-T7/Bmg-Apis`  
**Branch:** `main`  
**Production project:** `bmg-apis`  
**Scope:** Five managed AI services, Nox Core request pipeline, Supabase RPC authorization and usage completion.

> This report separates source-level verification, live database verification, and live provider integration tests. A code inspection is not represented as a successful external provider call.

## Executive status

- Five service routes are registered and delegate through the Nox Core compatibility adapter.
- All five route files declare `maxDuration = 300`.
- The registry metadata for all five services now matches the 300-second route ceiling.
- The Supabase RPC transport uses the server-only `SUPABASE_SECRET_KEY`, not the public anon key.
- Live Supabase ACL verification confirms that the three internal authorization/completion RPCs are executable by `service_role` only. `bmg_get_public_status()` remains intentionally public.
- The available Vercel log window contained only OpenAPI GET requests; it did not contain evidence of POST requests to the five AI routes.
- Production HTTP rejection tests were executed against all five routes with no key and with a malformed key. All ten requests returned HTTP 401 before provider execution.
- The complete provider-success path is still **not yet verified** because it requires a valid test API key and invokes external providers.

## 1. Service inventory

| Service | Internal slug | Public route | Upstream |
| --- | --- | --- | --- |
| Gemini | `aql-gemini` | `/api/v1/ai/gemini` | Gemini adapter |
| GPTFree | `gptfree` | `/api/v1/ai/gptfree` | GPTFree agent stream |
| GPT-6 | `chatgpt` | `/api/v1/ai/chatgpt` | ChatGPT Web adapter (unofficial) |
| Star X | `star-x` | `/api/v1/ai/star-x` | PhotoRoom AI tools |
| Image analysis tool | `image-analysis-tool` | `/api/v1/ai/image-analysis-tool` | Lens appbackend (unofficial) |

All five are POST services with a shared OPTIONS preflight handler. The route-level function maximum is 300 seconds.

## 2. Request lifecycle

The source review confirms this shared sequence:

1. **Method gate and request context** — Nox Core creates a request ID, rejects unsupported methods, and passes a request-scoped execution context to the service route.
2. **Request parsing** — each route validates JSON shape and service-specific required fields; bounded body readers enforce route byte limits.
3. **Authorization header parsing** — the shared auth manager parses supported API-key bearer formats. Malformed authorization is rejected before upstream execution.
4. **Access boundary** — external requests without a key are rejected. The no-key website demo path is allowed only when the request Origin exactly matches the configured NOX website origin. Origin is a browser boundary, not cryptographic proof; demo access must still pass server-side demo authorization, fingerprinting, quotas, and rate limits.
5. **Supabase authorization** — the managed access manager creates a request-scoped Supabase transport and calls the API-key or demo authorization RPC with the server-side RPC secret. Supabase remains authoritative for service availability, maintenance, key status, scopes, account status, quotas, and usage authorization.
6. **Provider execution** — only after authorization succeeds does the route call its existing provider adapter. This review does not replace any upstream provider.
7. **Usage completion** — the managed usage manager calls the completion RPC with usage ID, HTTP status, elapsed milliseconds, and the server secret. Routes pass completion failures to structured server logging. The Image analysis route guards completion against duplicate invocation.
8. **Response boundary** — Nox Core adds request ID, service slug, manager identity, server timing, no-store, and nosniff headers. Route-specific response bodies and status mappings remain in the route implementation.

## 3. Per-service source review

### Gemini
- Route: `app/api/v1/ai/gemini/route.ts`
- Required input: non-empty `prompt`; optional `instruction` and `sessionId`.
- Prompt limit: 30,000 characters.
- JSON body limit: 1 MiB.
- Requires API key for external requests; website demo requests use the demo authorization path.
- Uses the shared API authorization and usage-completion managers.
- Function ceiling: 300 seconds.
- **Not verified in this review:** live Gemini upstream response and actual usage completion after a real provider response.

### GPTFree
- Route: `app/api/v1/ai/gptfree/route.ts`
- Required input: non-empty `message`; history is bounded to the latest 20 items; message limit is 30,000 characters.
- JSON body limit: 1 MiB; upstream response is bounded to 4 MiB.
- Firebase authentication calls use a 10-second timeout; GPTFree agent request uses a 90-second timeout and retries once after an upstream 401/403 with refreshed authentication.
- Uses shared Nox authorization and usage completion.
- Function ceiling: 300 seconds.
- **Not verified in this review:** Firebase token acquisition, live GPTFree stream parsing, and real usage completion.

### GPT-6
- Route: `app/api/v1/ai/chatgpt/route.ts`
- Required input: non-empty `message`; session ID is bounded to 12,000 characters.
- JSON body limit: 1 MiB; message limit: 30,000 characters.
- Uses shared Nox authorization and usage completion.
- Existing provider stream wait is 260 seconds; this is separate from the 300-second function ceiling.
- **Not verified in this review:** live ChatGPT Web response/session behavior and real usage completion.

### Star X
- Route: `app/api/v1/ai/star-x/route.ts`
- Provider: existing PhotoRoom-based implementation.
- Uses shared Nox authorization and usage completion.
- Existing provider timeout is 150 seconds; this is separate from the 300-second function ceiling.
- **Not verified in this review:** live image-provider result, image output validation, and real usage completion.

### Image analysis tool
- Route: `app/api/v1/ai/image-analysis-tool/route.ts`
- Required input: `image` as Base64; accepted image formats and decoded-size limit are enforced by the route decoder.
- JSON body limit: 15 MiB; decoded image limit: 10 MiB.
- Uses `LENS_SECRET` server-side and a fixed Lens endpoint; no user-supplied upstream URL is accepted.
- Lens timeout defaults to 30 seconds and is configurable from 1,000 to 60,000 milliseconds.
- Uses shared Nox authorization and an idempotent completion guard.
- Empty provider reply is treated as an upstream failure.
- **Not verified in this review:** live Lens response, image interpretation quality, and real usage completion.

## 4. Live Supabase permission verification

Read-only catalog query executed against production on 2026-12-04:

| RPC | anon | authenticated | service_role |
| --- | --- | --- | --- |
| `bmg_authorize_api_request` | denied | denied | allowed |
| `bmg_authorize_demo_request` | denied | denied | allowed |
| `bmg_complete_api_request` | denied | denied | allowed |
| `bmg_get_public_status` | allowed | allowed | allowed |

The first three functions are backend-only. Public status remains public by design. This confirms the live ACL state at review time; it does not prove that the configured production secret key has been rotated after the earlier chat exposure.

The completion RPC accepts latency up to 300,000 milliseconds. The three internal RPCs must continue to be called only by Nox Core using the server-only Supabase secret key and the separate server RPC secret.

## 5. Automated tests and their limits

The repository test command is:

```bash
npm run test:security
```

It runs Node's built-in test runner over `tests/*.test.mjs`.

The existing service-manager tests are source-contract tests. They inspect service registration, route delegation, method/response headers, CORS policy, API-key parsing, authorization manager usage, request body limits, and usage completion delegation. They do **not** make HTTP requests to provider endpoints or prove real provider availability.

The test suite was executed in an isolated Vercel sandbox after installing dependencies with `npm install --no-audit --no-fund` (the repository does not currently include a lockfile, so `npm ci` cannot run).

**Executed result:** `npm run test:security` — 125 tests passed, 0 failed. The Next.js production build also completed successfully with `npm run build`. The build emitted non-fatal warnings for deprecated Edge Runtime usage and Node's `MODULE_TYPELESS_PACKAGE_JSON` reparsing.

The tests are primarily source-contract/unit tests. They do not prove upstream provider availability or a successful production usage record.

## 6. Production runtime log evidence

The latest 15-minute Vercel runtime-log query returned only five GET requests (`/login` and `/api/openapi.json`) and did not expose the ten AI-route POST probes. The probes did return the application's `X-Request-Id` values, listed below, but the available Vercel log result did not contain corresponding POST entries, so Vercel request-log correlation remains incomplete. A prior 24-hour query was rejected because the Hobby plan does not retain runtime logs for that duration.

## 7. Verification matrix

| Layer | Result | Evidence |
| --- | --- | --- |
| Five route files and registered slugs | Source verified | Route and registry inspection |
| 300-second route exports | Source verified | All five route files |
| Registry timeout metadata | Mismatch found; correction included with this report | Registry source and tests |
| Server-only Supabase RPC transport | Source verified | `supabase-rpc-manager.ts` |
| Production RPC grants | Live verified | Read-only PostgreSQL ACL query |
| 300-second completion ceiling | Previously verified; retained | Production RPC definition |
| Usage completion logic | Source reviewed | Managed access and usage managers |
| Automated Node test execution | Passed: 125 / 125 | Isolated Vercel sandbox, Node test runner |
| Missing-key POST rejection | Passed: 5 / 5 HTTP 401 | Production alias; one request per service; response code `UNAUTHORIZED` |
| Malformed-key POST rejection | Passed: 5 / 5 HTTP 401 | Production alias; malformed Bearer token; response code `UNAUTHORIZED` |
| Real usage record lifecycle | Not run | Requires a successful authorized provider request |
| Production runtime logs | Partial | Ten app request IDs captured; matching Vercel POST entries not returned |

### Production authorization probe IDs

All ten probes were sent to `https://nox.bmg-inc.web.id` after the latest production deployment reached `READY`. Each returned HTTP 401 with `code: UNAUTHORIZED`.

| Service | Missing-key request ID | Malformed-key request ID |
| --- | --- | --- |
| Gemini | `25730a95-8932-4cd8-a4ca-76b65c23d789` | `c54f31c2-4190-42bf-9f7d-ad584cc887cb` |
| GPTFree | `91af426a-de0b-4974-a938-2bc7b290b66e` | `6df36d96-0b44-4ca6-9949-5c9cc764400c` |
| GPT-6 | `758678ef-6746-46e6-8d39-4205e585d899` | `376e1692-fbae-48e2-aa08-2f1815042834` |
| Star X | `c5c4b9ab-6b7a-487c-b955-d91e64857772` | `f1706583-c72a-43db-a7b4-e566468ef998` |
| Image analysis tool | `571f5536-7c58-4efe-a1bd-33d45ce3602d` | `46cb1415-d686-4ffd-b571-de7932bf8f8a` |

These probes validate the rejection boundary only. They are not successful provider executions and must not create completed usage rows.

## 8. Required next validation

The no-key and malformed-key gates are now verified for all five services. To complete the success path, run one controlled POST per service with a dedicated test API key and minimal valid payload, then correlate each response's `X-Request-Id` with Vercel logs and the corresponding usage row. Remaining negative cases include revoked/expired key, insufficient scope, maintenance, rate limit, invalid body, oversized body, upstream timeout, and provider error.

Use a controlled test key and a low-cost/minimal prompt or image. Do not send secrets into logs or this report. A separate empty database or Supabase branch is not required for these HTTP tests and must not be created without explicit approval.

## 9. Change log

- 2026-12-04: backend-only RPC grants verified in production.
- 2026-12-04: all five route-level execution limits verified at 300 seconds.
- 2026-12-04: stale service registry timeout metadata identified and aligned to the route limit.
- 2026-12-04: automated source-contract coverage extended to all five routes and the server-only Supabase RPC key.
- 2026-12-04: executed 125 automated Node tests successfully and completed a successful Next.js production build in an isolated Vercel sandbox.
- 2026-12-04: all five production service routes rejected requests without an API key (5/5 HTTP 401).
- 2026-12-04: all five production service routes rejected malformed Bearer credentials (5/5 HTTP 401).
- 2026-12-04: successful upstream provider calls and usage-row completion remain pending; no provider-success claim is made.
