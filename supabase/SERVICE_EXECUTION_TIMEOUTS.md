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
