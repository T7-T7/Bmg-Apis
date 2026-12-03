"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const ENDPOINT = "/api/v1/ai/image-analysis-tool";
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const MAX_PROMPT_CHARS = 4000;

function formatBytes(bytes: number) {
  return bytes < 1024 * 1024 ? Math.ceil(bytes / 1024) + " KB" : (bytes / 1024 / 1024).toFixed(2) + " MB";
}

export function LensImageDetails() {
  return <>
    <header className="ex-heading">
      <span>STAR X · IMAGE ANALYSIS</span>
      <h1>Image analysis tool</h1>
      <p>أداة لفهم محتوى الصور ووصف العناصر والإجابة عن الأسئلة المرتبطة بالصورة باللغة العربية.</p>
    </header>
    <section className="ex-card" style={{ display: "grid", gap: 16 }}>
      <div className="ex-card-head"><div><h2 style={{ margin: 0 }}>Image analysis tool</h2><p className="ex-muted">مزود الخدمة: Star X</p></div><span className="ex-status">POST · Active</span></div>
      <p>أرسل صورة واحدة مع تعليمات اختيارية. إذا لم ترسل prompt، ستستخدم الخدمة تعليمات افتراضية لتحليل الصورة بالتفصيل باللغة العربية.</p>
      <div className="ex-model-grid">
        <article className="ex-card"><h3>تحليل محتوى الصورة</h3><p>التعرف على العناصر والمشاهد والتفاصيل المرئية ووصفها.</p></article>
        <article className="ex-card"><h3>أسئلة مخصصة</h3><p>وجّه التحليل إلى شيء محدد داخل الصورة باستخدام prompt.</p></article>
        <article className="ex-card"><h3>إجابة عربية</h3><p>صياغة النتيجة باللغة العربية وبأسلوب واضح ومنظم.</p></article>
      </div>
      <div className="ex-facts">
        <span>المسار <b dir="ltr">{ENDPOINT}</b></span>
        <span>المزود <b>Star X</b></span>
        <span>المدخل <b>Base64 / Data URI</b></span>
        <span>الصيغ <b>JPEG · PNG · WebP</b></span>
        <span>حجم الصورة <b>10 MB كحد أقصى</b></span>
        <span>طول التعليمات <b>4,000 حرف</b></span>
        <span>الاستجابة <b>JSON · reply</b></span>
      </div>
      <div className="ex-notice" role="note">مصدر التنفيذ هو Lens appbackend غير الرسمي، وليس واجهة عامة موثقة من Lens. قد تتغير الواجهة أو تتوقف دون إشعار. تتولى Nox الاتصال بالمصدر؛ لا تحتاج إلى إعداد تكامل Lens منفصل.</div>
      <div className="ex-actions"><Link href="/models/image-analysis-tool/test">اختبر أداة تحليل الصور</Link><Link href="/docs/services">التوثيق</Link></div>
    </section>
    <div className="ex-test-back"><Link href="/models">كل الخدمات</Link><Link href="/reference">مرجع API</Link></div>
  </>;
}

export function LensImageTest() {
  const [file, setFile] = useState<File | null>(null);
  const [prompt, setPrompt] = useState("");
  const [preview, setPreview] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [reply, setReply] = useState("");
  const [raw, setRaw] = useState("");
  const [elapsed, setElapsed] = useState<number | null>(null);

  useEffect(() => {
    if (!file) { setPreview(""); return; }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  function selectFile(next: File | null) {
    setError(""); setReply(""); setRaw("");
    if (!next) { setFile(null); return; }
    if (!["image/jpeg", "image/png", "image/webp"].includes(next.type)) {
      setError("اختر صورة JPEG أو PNG أو WebP فقط."); return;
    }
    if (next.size > MAX_IMAGE_BYTES) {
      setError("حجم الصورة يتجاوز الحد الأقصى البالغ 10 MB."); return;
    }
    setFile(next);
  }

  async function run() {
    if (busy || !file) return;
    if (prompt.length > MAX_PROMPT_CHARS) { setError("التعليمات يجب ألا تتجاوز 4,000 حرف."); return; }
    setBusy(true); setError(""); setReply(""); setRaw("");
    const started = performance.now();
    try {
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error("تعذر قراءة ملف الصورة."));
        reader.onload = () => {
          const value = String(reader.result || "");
          const comma = value.indexOf(",");
          if (comma < 0) reject(new Error("تعذر تحويل الصورة إلى Base64."));
          else resolve(value.slice(comma + 1));
        };
        reader.readAsDataURL(file);
      });
      const response = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: base64, ...(prompt.trim() ? { prompt: prompt.trim() } : {}) })
      });
      const data = await response.json().catch(() => ({}));
      const serialized = JSON.stringify(data, null, 2);
      setRaw(serialized);
      if (!response.ok || data.success !== true || typeof data.reply !== "string") {
        throw new Error(String(data.error || data.message || "تعذر تحليل الصورة. HTTP " + response.status));
      }
      setReply(data.reply);
      setElapsed(Math.round(performance.now() - started));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "حدث خطأ غير معروف أثناء تحليل الصورة.");
      setElapsed(Math.round(performance.now() - started));
    } finally {
      setBusy(false);
    }
  }

  return <>
    <header className="ex-heading">
      <span>STAR X · LIVE IMAGE ANALYSIS TEST</span>
      <h1>اختبار Image analysis tool</h1>
      <p>ارفع صورة واكتب ما تريد معرفته عنها. ستظهر نتيجة التحليل كنص عربي.</p>
    </header>
    <div className="ex-playground-grid ex-model-test">
      <section className="ex-card" style={{ display: "grid", gap: 14 }}>
        <div className="ex-test-model-head"><b>Image analysis tool</b><small>Star X · Image understanding</small></div>
        <label>الصورة (JPEG / PNG / WebP)
          <input type="file" accept="image/jpeg,image/png,image/webp" onChange={event => selectFile(event.target.files?.[0] || null)} />
        </label>
        {file && <p className="ex-muted">{file.name} · {formatBytes(file.size)}</p>}
        {preview && <img src={preview} alt="معاينة الصورة المختارة" style={{ width: "100%", maxHeight: 320, objectFit: "contain", borderRadius: 12 }} />}
        <label>تعليمات التحليل (اختياري)
          <textarea rows={5} maxLength={MAX_PROMPT_CHARS} value={prompt} onChange={event => setPrompt(event.target.value)} placeholder="مثال: صف محتويات الصورة، وحدد الأشياء الظاهرة والألوان والتفاصيل المهمة." />
        </label>
        <p className="ex-muted">اترك التعليمات فارغة للحصول على تحليل عام. حد الصورة 10 MB، وحد التعليمات 4,000 حرف.</p>
        <p className="ex-muted">اختبار الموقع الرسمي لا يحتاج إلى إدخال API Key. الاستخدام من خارج الموقع يتطلب مفتاح Nox صالحًا.</p>
        {error && <p className="ex-error" role="alert">{error}</p>}
        <button className="ex-primary ex-run-test" disabled={busy || !file} onClick={run}>{busy ? "جارٍ تحليل الصورة…" : "حلّل الصورة"}</button>
      </section>
      <section className="ex-card">
        <div className="ex-card-head"><h3>نتيجة التحليل</h3>{elapsed !== null && <small>{elapsed} ms</small>}</div>
        {reply ? <><p className="ex-good">اكتمل تحليل الصورة.</p><div className="ex-test-output" style={{ whiteSpace: "pre-wrap", lineHeight: 1.9 }}>{reply}</div><details><summary>عرض استجابة JSON</summary><pre className="ex-test-output">{raw}</pre></details></> : error ? <div className="ex-test-empty"><span>!</span><p>لم يكتمل التحليل. راجع رسالة الخطأ وحاول مرة أخرى.</p></div> : <div className="ex-test-empty"><span>—</span><p>ستظهر هنا إجابة أداة تحليل الصور بعد تشغيل الاختبار.</p></div>}
      </section>
    </div>
    <div className="ex-test-back"><Link href="/models/image-analysis-tool">تفاصيل الخدمة</Link><Link href="/models">كل الخدمات</Link></div>
  </>;
}
