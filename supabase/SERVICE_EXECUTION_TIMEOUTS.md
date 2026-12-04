# Nox Service Execution Timeouts

All five service routes request a maximum Vercel Function execution duration of **300 seconds**.

| Service | Route | Function maximum |
| --- | --- | ---: |
| Gemini | `/api/v1/ai/gemini` | 300 seconds |
| GPTFree | `/api/v1/ai/gptfree` | 300 seconds |
| GPT-6 | `/api/v1/ai/chatgpt` | 300 seconds |
| Star X | `/api/v1/ai/star-x` | 300 seconds |
| Image analysis tool | `/api/v1/ai/image-analysis-tool` | 300 seconds |

## Important distinction

The 300-second value is the maximum execution window requested for the Vercel Function. It does not automatically extend an upstream provider's own timeout. Provider-specific network deadlines remain independent and should be adjusted only after checking that provider's behavior and the route's streaming/response handling.

The usage-completion RPC accepts latency values from 0 through 300,000 milliseconds so requests within the route ceiling can be recorded.

## Internal Supabase RPC access

Only `service_role` may execute these backend functions:

- `public.bmg_authorize_api_request(text, text, text, text)`
- `public.bmg_authorize_demo_request(text, text, text, text)`
- `public.bmg_complete_api_request(bigint, integer, integer, text)`

Nox Core uses `SUPABASE_SECRET_KEY` server-side. It must never use a `NEXT_PUBLIC_` prefix or be imported into client components. The public status function remains public by design.


## Registry consistency

The server-side `SERVICE_REGISTRY` metadata and all five Next.js route exports are expected to declare the same 300-second function ceiling. The registry is descriptive metadata used by Nox Core; it does not override the platform's route-level `maxDuration`.

## Provider-side deadlines (separate from the 300-second function ceiling)

The following source-level deadlines were confirmed during the 2026-12-04 route review:

- GPTFree agent request: 90 seconds.
- Lens image analysis: configurable via `LENS_TIMEOUT_MS`, default 30 seconds, accepted range 1–60 seconds.
- GPT-6 streaming wait: 260 seconds (existing implementation).
- Star X provider timeout: 150 seconds (existing implementation).

These are upstream/network deadlines, not Vercel function limits. Gemini's provider deadline must be read from its current server adapter before being stated as a fixed value. Do not silently raise upstream deadlines to 300 seconds; that is a separate behavior change.
