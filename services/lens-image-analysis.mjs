import crypto from "node:crypto";

const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const MAX_UPSTREAM_BYTES = 1024 * 1024;
const DEFAULT_BASE_URL = "https://lensapp.io/appbackend";

function detectImageType(buffer) {
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return { contentType: "image/jpeg", extension: "jpg" };
  if (buffer.length >= 8 && buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return { contentType: "image/png", extension: "png" };
  if (buffer.length >= 12 && buffer.toString("ascii", 0, 4) === "RIFF" && buffer.toString("ascii", 8, 12) === "WEBP") return { contentType: "image/webp", extension: "webp" };
  return null;
}

export function decodeLensImage(input) {
  if (typeof input !== "string" || input.length < 100 || input.length > Math.ceil(MAX_IMAGE_BYTES * 4 / 3) + 256) {
    throw new Error("حجم بيانات الصورة غير صالح أو يتجاوز 10 MB.");
  }
  let encoded = input;
  const dataUri = /^data:(image\/(?:jpeg|png|webp));base64,([\s\S]+)$/i.exec(input);
  if (input.startsWith("data:")) {
    if (!dataUri) throw new Error("صيغة الصورة المدعومة هي JPEG أو PNG أو WebP بصيغة Base64.");
    encoded = dataUri[2];
  }
  if (!/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(encoded)) {
    throw new Error("بيانات الصورة Base64 غير صالحة.");
  }
  const buffer = Buffer.from(encoded, "base64");
  if (!buffer.length || buffer.length > MAX_IMAGE_BYTES || buffer.toString("base64") !== encoded) {
    throw new Error("بيانات الصورة فارغة أو تتجاوز 10 MB.");
  }
  const detected = detectImageType(buffer);
  if (!detected || (dataUri && dataUri[1].toLowerCase() !== detected.contentType)) {
    throw new Error("محتوى الصورة لا يطابق JPEG أو PNG أو WebP المدعوم.");
  }
  return { buffer, ...detected };
}

export function createLensSignature(secret, time, device) {
  if (typeof secret !== "string" || !secret.trim()) throw new Error("LENS_SECRET is not configured.");
  return crypto.createHmac("sha256", secret).update(time + "." + device).digest("hex");
}

function resolveLensEndpoint(baseUrl = process.env.LENS_BASE_URL || DEFAULT_BASE_URL) {
  const url = new URL(baseUrl);
  if (url.protocol !== "https:" || url.hostname !== "lensapp.io" || url.username || url.password ||
      (url.port && url.port !== "443") || url.search || url.hash) {
    throw new Error("LENS_BASE_URL must be an HTTPS Lens endpoint on lensapp.io.");
  }
  url.pathname = url.pathname.replace(/\/+$/, "") + "/chat.php";
  return url.toString();
}

async function readBoundedJson(response) {
  const declared = Number(response.headers.get("content-length") || 0);
  if (declared > MAX_UPSTREAM_BYTES) {
    await response.body?.cancel().catch(() => undefined);
    throw new Error("Lens response exceeded the 1 MB limit.");
  }
  if (!response.body) throw new Error("Lens returned an empty response.");
  const reader = response.body.getReader();
  const chunks = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > MAX_UPSTREAM_BYTES) {
        await reader.cancel().catch(() => undefined);
        throw new Error("Lens response exceeded the 1 MB limit.");
      }
      chunks.push(Buffer.from(value));
    }
  } finally {
    reader.releaseLock();
  }
  return JSON.parse(Buffer.concat(chunks, total).toString("utf8"));
}

export async function analyzeLensImage(image, userPrompt = "حلل هذه الصورة بالتفصيل") {
  const secret = process.env.LENS_SECRET;
  if (!secret) throw new Error("LENS_SECRET is not configured.");
  const time = Math.floor(Date.now() / 1000).toString();
  const device = crypto.randomUUID().toUpperCase();
  const signature = createLensSignature(secret, time, device);
  const formData = new FormData();
  formData.append("image", new Blob([image.buffer], { type: image.contentType }), "analyze." + image.extension);
  formData.append("lang", "ar");
  formData.append("messages", JSON.stringify([{
    role: "user",
    content: "المستخدم أرفق صورة وطلب: " + JSON.stringify(userPrompt) +
      ".\nمهمتك: وصف الصورة بدقة مع التركيز على ما يخدم طلب المستخدم. أجب باللغة العربية فقط وبأسلوب واضح ومنظم."
  }]));

  const timeoutMs = Number(process.env.LENS_TIMEOUT_MS || 30_000);
  if (!Number.isSafeInteger(timeoutMs) || timeoutMs < 1000 || timeoutMs > 60_000) {
    throw new Error("LENS_TIMEOUT_MS must be between 1000 and 60000.");
  }
  const response = await fetch(resolveLensEndpoint(), {
    method: "POST",
    headers: {
      "User-Agent": "okhttp/4.12.0",
      "X-App-Time": time,
      "X-App-Device": device,
      "X-App-Signature": signature
    },
    body: formData,
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(timeoutMs)
  });
  if (!response.ok) {
    await response.body?.cancel().catch(() => undefined);
    throw new Error("Lens returned HTTP " + response.status + ".");
  }
  const data = await readBoundedJson(response);
  if (!data || data.success !== true) throw new Error("Lens rejected the image analysis request.");
  const reply = [data.reply, data.response, data.text].find(value => typeof value === "string" && value.trim());
  return typeof reply === "string" ? reply.trim().slice(0, 50_000) : "";
}
