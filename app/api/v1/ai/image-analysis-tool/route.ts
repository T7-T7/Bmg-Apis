import { NextRequest, NextResponse } from "next/server";
import { executeManagedService, isWebsiteTestRequest, managedServiceOptions } from "@/lib/server/service-manager";
import type { ExecutionContext } from "@/lib/core/engine/executor";
import { parseApiKeyAuthorization, createDemoClientHash } from "@/lib/core/managers/auth-manager";
import { authorizeManagedServiceRequest } from "@/lib/core/managers/managed-access-manager";
import { PayloadTooLargeError, readJsonRequestBody } from "@/lib/core/managers/request-manager";
import { analyzeLensImage, decodeLensImage } from "@/services/lens-image-analysis.mjs";

export const runtime = "nodejs";
export const maxDuration = 60;
const MAX_BODY_BYTES = 15 * 1024 * 1024;
const MAX_PROMPT_CHARS = 4000;

function error(message: string, status: number) {
  const code = status === 400 ? "INVALID_REQUEST"
    : status === 401 ? "UNAUTHORIZED"
    : status === 403 ? "FORBIDDEN"
    : status === 413 ? "PAYLOAD_TOO_LARGE"
    : status === 429 ? "RATE_LIMITED"
    : status === 503 ? "SERVICE_UNAVAILABLE"
    : status === 504 ? "UPSTREAM_TIMEOUT" : "UPSTREAM_ERROR";
  const headers: Record<string, string> = { "Access-Control-Allow-Origin": "*", "Cache-Control": "no-store" };
  if (status === 429 || status === 503 || status === 504) headers["Retry-After"] = "30";
  return NextResponse.json({ success: false, error: message, code }, { status, headers });
}

function clientHash(request: NextRequest) {
  return createDemoClientHash(request, process.env.GEMINI_SESSION_SECRET, "GEMINI_SESSION_SECRET is not configured.");
}

async function authorize(request: NextRequest, token: string | null) {
  if (!token && !isWebsiteTestRequest(request)) {
    return { ok: false as const, response: error("يلزم إرسال API Key صالح للطلبات الخارجية.", 401) };
  }
  const access = await authorizeManagedServiceRequest({
    token,
    serviceSlug: "image-analysis-tool",
    clientHash: () => clientHash(request),
    serverSecret: process.env.BMG_DEMO_RPC_SECRET,
  });
  const result = access.authorization;
  if (!result.authorized) {
    if (!token) {
      const limited = result.reason === "rate_limited";
      return { ok: false as const, response: error(limited ? "وصلت إلى حد التجربة المجانية." : result.message || "الخدمة غير متاحة حاليًا.", limited ? 429 : 503) };
    }
    const status = result.reason === "rate_limited" ? 429
      : result.reason === "account_suspended" || result.reason === "insufficient_scope" ? 403
      : result.reason === "maintenance" || result.reason === "service_unavailable" ? 503 : 401;
    const message = result.reason === "rate_limited" ? "تجاوزت حدود الاستخدام المسموح بها لحسابك أو مفتاحك."
      : result.reason === "maintenance" ? (result.message || "الخدمة تحت الصيانة مؤقتًا.")
      : result.reason === "service_unavailable" ? "الخدمة غير متاحة حاليًا."
      : result.reason === "account_suspended" ? "تم إيقاف الحساب مؤقتًا."
      : result.reason === "insufficient_scope" ? "مفتاح API لا يملك صلاحية هذه الخدمة."
      : "مفتاح API غير صالح أو ملغى أو منتهي الصلاحية.";
    return { ok: false as const, response: error(message, status) };
  }
  return { ok: true as const, completeUsage: access.completeUsage };
}

async function handlePost(request: NextRequest, context: ExecutionContext) {
  const apiKey = parseApiKeyAuthorization(request.headers.get("authorization") ?? "");
  if (!apiKey.valid) return error("صيغة ترويسة Authorization غير صحيحة.", 401);

  let body: unknown;
  try {
    body = await readJsonRequestBody(request, MAX_BODY_BYTES);
  } catch (cause) {
    if (cause instanceof PayloadTooLargeError) return error("حجم الطلب يتجاوز 15 MB.", 413);
    return error("يجب إرسال جسم الطلب بصيغة JSON صحيحة.", 400);
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) return error("جسم الطلب غير صالح.", 400);
  const data = body as Record<string, unknown>;
  if (typeof data.image !== "string" || !data.image) return error("الحقل image مطلوب بصيغة Base64.", 400);
  const prompt = typeof data.prompt === "string" && data.prompt.trim() ? data.prompt.trim() : "حلل هذه الصورة بالتفصيل واذكر كل ما تراه";
  if (prompt.length > MAX_PROMPT_CHARS) return error("تجاوز prompt الحد الأقصى البالغ 4000 حرف.", 413);

  const startedAt = Date.now();
  let finishUsage: ((statusCode: number) => Promise<void>) | null = null;
  let usageFinished = false;
  const complete = async (statusCode: number) => {
    if (!finishUsage || usageFinished) return;
    usageFinished = true;
    await finishUsage(statusCode);
  };

  try {
    const access = await authorize(request, apiKey.token);
    if (!access.ok) return access.response;
    finishUsage = (statusCode) => access.completeUsage({
      statusCode, startedAt,
      onError: (cause) => console.error("[Nox usage completion]", {
        requestId: context.requestId, error: cause instanceof Error ? cause.message : cause
      })
    });

    let image: { buffer: Buffer; contentType: string; extension: string };
    try {
      image = decodeLensImage(data.image);
    } catch (cause) {
      await complete(400);
      return error(cause instanceof Error ? cause.message : "بيانات الصورة غير صالحة.", 400);
    }
    if (!process.env.LENS_SECRET) {
      await complete(503);
      return error("خدمة تحليل الصور غير مهيأة: يلزم ضبط LENS_SECRET في إعدادات الخادم.", 503);
    }

    const reply = await analyzeLensImage(image, prompt);
    if (!reply) {
      await complete(502);
      return error("لم تُرجع أداة تحليل الصور محتوى صالحًا.", 502);
    }
    await complete(200);
    return NextResponse.json({
      success: true, reply, prompt, provider: "star-x", service: "image-analysis-tool",
      access: apiKey.token ? "api_key" : "demo"
    }, { headers: { "Access-Control-Allow-Origin": "*", "Cache-Control": "no-store" } });
  } catch (cause) {
    const timedOut = cause instanceof Error && cause.name === "TimeoutError";
    await complete(timedOut ? 504 : 502);
    console.error("[Nox Image analysis tool]", {
      requestId: context.requestId, errorName: cause instanceof Error ? cause.name : "UnknownError"
    });
    return error(timedOut ? "انتهت مهلة الاتصال بخدمة تحليل الصور." : "تعذر تنفيذ أداة تحليل الصور حاليًا.", timedOut ? 504 : 502);
  }
}

export async function OPTIONS() {
  return managedServiceOptions();
}

export async function POST(request: NextRequest) {
  return executeManagedService("image-analysis-tool", request, (context) => handlePost(request, context));
}
