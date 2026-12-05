"use client";

import { useEffect, useState } from "react";

const services = [
  { name: "GPT-6", type: "محادثات وكتابة", route: "/api/v1/ai/chatgpt", mark: "G" },
  { name: "Gemini", type: "فهم وتوليد النصوص", route: "/api/v1/ai/gemini", mark: "✳" },
  { name: "GPTFree", type: "محادثات مع سجل", route: "/api/v1/ai/gptfree", mark: "g" },
  { name: "Star X", type: "توليد وتعديل الصور", route: "/api/v1/ai/star-x", mark: "X" },
  { name: "Vision", type: "تحليل الصور", route: "/api/v1/ai/image-analysis-tool", mark: "◉" },
];

const codeSample = `const response = await fetch(
  "https://nox.bmg-inc.web.id/api/v1/ai/gptfree",
  {
    method: "POST",
    headers: {
      "Authorization": "Bearer nox_YOUR_API_KEY",
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      message: "اشرح لي REST API ببساطة"
    })
  }
);

const data = await response.json();
console.log(data);`;

export default function HomePage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [theme, setTheme] = useState<"dark" | "light" | "system">("dark");
  const [systemLight, setSystemLight] = useState(false);
  const [apiStatus, setApiStatus] = useState<"checking" | "online" | "offline">("checking");

  useEffect(() => {
    const saved = localStorage.getItem("nox-theme");
    const initial = saved === "light" || saved === "dark" ? saved : "system";
    setTheme(initial);
    const media = window.matchMedia("(prefers-color-scheme: light)");
    const apply = () => {
      setSystemLight(media.matches);
      document.documentElement.dataset.theme = initial === "system" ? (media.matches ? "light" : "dark") : initial;
    };
    apply();
    media.addEventListener("change", apply);
    fetch("/api/health", { cache: "no-store" })
      .then((r) => { if (!r.ok) throw new Error("offline"); return r.json(); })
      .then((data) => setApiStatus(data.status === "online" ? "online" : "offline"))
      .catch(() => setApiStatus("offline"));
    return () => media.removeEventListener("change", apply);
  }, []);

  function changeTheme(next: "dark" | "light" | "system") {
    setTheme(next);
    localStorage.setItem("nox-theme", next);
    const light = window.matchMedia("(prefers-color-scheme: light)").matches;
    document.documentElement.dataset.theme = next === "system" ? (light ? "light" : "dark") : next;
  }

  return (
    <main className="nox-home" dir="rtl">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Nox الصفحة الرئيسية">
          <span className="brand-mark"><span /></span>
          <span className="brand-copy"><strong>nox</strong><small>API PLATFORM</small></span>
        </a>
        <nav className={menuOpen ? "topnav is-open" : "topnav"} aria-label="التنقل الرئيسي">
          <a href="#why" onClick={() => setMenuOpen(false)}>لماذا Nox؟</a>
          <a href="#services" onClick={() => setMenuOpen(false)}>الخدمات</a>
          <a href="#how" onClick={() => setMenuOpen(false)}>كيف تعمل</a>
          <a href="/docs.md" onClick={() => setMenuOpen(false)}>التوثيق</a>
        </nav>
        <div className="top-actions">
          <a className="button button-quiet top-docs" href="/api/openapi.json">مرجع API <span>↗</span></a>
          <a className="button button-primary top-start" href="/docs.md">ابدأ الآن <span>←</span></a>
          <button className="mobile-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? "إغلاق القائمة" : "فتح القائمة"} aria-expanded={menuOpen}>
            <span /><span />
          </button>
        </div>
      </header>

      <section className="hero section-wrap">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-dot" /> بوابة API موحّدة للمطورين</div>
          <h1>خدمات الذكاء الاصطناعي.<br /><span>واجهة واحدة. تكامل أبسط.</span></h1>
          <p className="hero-description">
            Nox منصة API للمطورين وصنّاع المنتجات. بدل ما تربط كل خدمة بمزوّد مختلف وتدير مفاتيح وطلبات متعددة، اتصل بـ Nox من مكان واحد وابنِ منتجك بالطريقة التي تناسبك.
          </p>
          <div className="hero-actions">
            <a className="button button-primary button-large" href="/docs.md">ابدأ بالتكامل <span>←</span></a>
            <a className="button button-quiet button-large" href="#services">استكشف الخدمات <span>↓</span></a>
          </div>
          <div className="hero-meta">
            <span><i className="meta-check">✓</i> واجهة موحّدة</span>
            <span><i className="meta-check">✓</i> توثيق واضح</span>
            <span><i className="meta-check">✓</i> تحكم من Nox</span>
          </div>
        </div>

        <div className="hero-visual" aria-label="مثال توضيحي لطلب API">
          <div className="visual-topline"><span className="window-dots"><i /><i /><i /></span><span className="mono">nox / request.preview</span><span className="visual-live"><i /> LIVE API</span></div>
          <div className="visual-body">
            <div className="visual-label"><span>REQUEST</span><span className="method">POST</span></div>
            <div className="visual-endpoint mono"><span>nox.bmg-inc.web.id</span><b>/api/v1/ai/gptfree</b></div>
            <div className="visual-code">
              <div><em>01</em><span><i>const</i> response = <strong>await</strong> fetch(</span></div>
              <div><em>02</em><span className="indent"><b>"https://nox.bmg-inc.web.id/..."</b>,</span></div>
              <div><em>03</em><span className="indent">&#123;</span></div>
              <div><em>04</em><span className="indent2">method: <b>"POST"</b>,</span></div>
              <div><em>05</em><span className="indent2">headers: &#123; Authorization: <b>"Bearer nox_..."</b> &#125;,</span></div>
              <div><em>06</em><span className="indent2">body: JSON.stringify(&#123; message &#125;)</span></div>
              <div><em>07</em><span className="indent">&#125;</span></div>
              <div><em>08</em><span>);</span></div>
            </div>
            <div className="visual-response">
              <div className="response-head"><span>RESPONSE</span><span className="response-code"><i /> 200 OK</span></div>
              <div className="response-content"><span className="response-brace">&#123;</span><span><b>"message"</b>: <strong>"تم تنفيذ الطلب بنجاح"</strong></span><span className="response-brace">&#125;</span></div>
            </div>
          </div>
          <div className="visual-foot"><span>طبقة API واحدة</span><span className="mono">JSON · HTTPS · REST</span></div>
          <div className="visual-glow" />
        </div>
      </section>

      <section className="trust-strip section-wrap" aria-label="معلومات المنصة">
        <div className="trust-item"><strong>01</strong><span>نقطة دخول موحّدة</span></div>
        <div className="trust-item"><strong>05</strong><span>واجهات خدمات منشورة</span></div>
        <div className="trust-item"><strong>REST</strong><span>طلبات واضحة للمطورين</span></div>
        <div className="trust-status"><i className={apiStatus === "online" ? "status-dot online" : apiStatus === "offline" ? "status-dot offline" : "status-dot checking"} />{apiStatus === "online" ? "فحص المنصة: يعمل" : apiStatus === "offline" ? "تعذر تأكيد الحالة" : "جارٍ فحص المنصة"}</div>
      </section>

      <section className="problem-section section-wrap" id="why">
        <div className="section-heading">
          <span className="section-kicker">المشكلة التي نحلّها</span>
          <h2>وقت أقل في توصيل الخدمات.<br /><span>ووقت أكثر في بناء منتجك.</span></h2>
          <p>أنت لا تحتاج إلى قضاء يومك في ملاحقة اختلافات التكامل. تحتاج إلى واجهة واضحة تقدر تعتمد عليها في بناء تطبيقك.</p>
        </div>
        <div className="problem-grid">
          <article className="problem-card">
            <span className="card-index">01 / قبل Nox</span>
            <div className="problem-illustration fragmented"><i>API A</i><i>API B</i><i>API C</i><span>•••</span><b>؟</b></div>
            <h3>تكاملات متفرقة</h3>
            <p>كل خدمة لها طريقة طلب مختلفة، وتوثيق مختلف، وتفاصيل لازم تتابعها بنفسك.</p>
          </article>
          <article className="problem-card">
            <span className="card-index">02 / مع Nox</span>
            <div className="problem-illustration unified"><i>N</i><span className="unified-lines"><b /><b /><b /></span><strong>API</strong></div>
            <h3>نقطة اتصال واحدة</h3>
            <p>تتعامل مع Nox مباشرة. المنصة تستقبل الطلب وتدير المصادقة وتنسّق تشغيل الخدمة.</p>
          </article>
          <article className="problem-card">
            <span className="card-index">03 / النتيجة</span>
            <div className="problem-illustration result"><span>request</span><b>→</b><span>response</span><i>✓</i></div>
            <h3>تركيز على منتجك</h3>
            <p>تستخدم واجهات موحّدة وتبني تجربة المستخدم بدل تكرار أعمال الربط في كل مشروع.</p>
          </article>
        </div>
      </section>

      <section className="services-section section-wrap" id="services">
        <div className="section-heading section-heading-row">
          <div><span className="section-kicker">ما الذي يمكنك استخدامه؟</span><h2>خدماتك، من بوابة واحدة.</h2></div>
          <a className="text-link" href="/api/openapi.json">عرض مواصفات API <span>↗</span></a>
        </div>
        <div className="services-grid">
          {services.map((service, index) => (
            <article className="service-card" key={service.name}>
              <div className="service-card-top"><span className={"service-mark mark-" + index}>{service.mark}</span><span className="service-number">0{index + 1}</span></div>
              <h3>{service.name}</h3>
              <p>{service.type}</p>
              <div className="service-route"><span className="mono">{service.route}</span><span className="route-method">POST</span></div>
            </article>
          ))}
        </div>
        <p className="services-note">هذه هي الواجهات المنشورة في المستودع حاليًا. قد تعتمد بعض عمليات المعالجة خلف Nox على مزوّدين أو خدمات تشغيل متخصصة؛ Nox هي نقطة التكامل التي تتعامل معها.</p>
      </section>

      <section className="how-section section-wrap" id="how">
        <div className="how-copy">
          <span className="section-kicker">ابدأ بدون تعقيد</span>
          <h2>من أول طلب API<br /><span>إلى أول ميزة في منتجك.</span></h2>
          <p>خطوات مباشرة: افهم عقد الخدمة، استخدم مفتاح Nox، ثم أرسل طلب HTTP عاديًا من تطبيقك.</p>
          <ol className="steps-list">
            <li><b>01</b><span><strong>اختر الخدمة</strong><small>راجع المسارات والحقول المطلوبة في التوثيق.</small></span></li>
            <li><b>02</b><span><strong>جهّز مفتاح Nox</strong><small>استخدم مفتاح API في ترويسة Authorization.</small></span></li>
            <li><b>03</b><span><strong>أرسل طلبك</strong><small>استقبل الاستجابة وتابع بناء منتجك.</small></span></li>
          </ol>
          <a className="button button-primary" href="/docs.md">اقرأ دليل المطور <span>←</span></a>
        </div>
        <div className="code-panel">
          <div className="code-panel-head"><span><i /> مثال JavaScript</span><button type="button" onClick={() => navigator.clipboard?.writeText(codeSample).catch(() => {})}>نسخ الكود <span>▣</span></button></div>
          <pre dir="ltr"><code>{codeSample}</code></pre>
          <div className="code-panel-foot"><span>JavaScript · Fetch API</span><span>HTTPS</span></div>
        </div>
      </section>

      <section className="closing-section section-wrap">
        <div className="closing-card">
          <div className="closing-orbit orbit-one" /><div className="closing-orbit orbit-two" />
          <span className="section-kicker">الخطوة التالية</span>
          <h2>مشروعك القادم يبدأ<br />من تكامل أبسط.</h2>
          <p>ابدأ من التوثيق، اختر الخدمة المناسبة، وجرّب أول طلب إلى Nox.</p>
          <div className="closing-actions"><a className="button button-primary button-large" href="/docs.md">افتح التوثيق <span>←</span></a><a className="button button-quiet button-large" href="/api/openapi.json">استعرض API</a></div>
        </div>
      </section>

      <footer className="site-footer section-wrap">
        <a className="brand footer-brand" href="/"><span className="brand-mark"><span /></span><span className="brand-copy"><strong>nox</strong><small>API PLATFORM</small></span></a>
        <span className="footer-copy">NEXUS OF XPERIENCE · © 2026 Bmg, Inc.</span>
        <div className="footer-links"><a href="/docs.md">التوثيق</a><a href="/api/openapi.json">OpenAPI</a><a href="/api/health">حالة الخدمة</a></div>
        <div className="theme-control" aria-label="اختيار المظهر">
          <button className={theme === "system" ? "selected" : ""} onClick={() => changeTheme("system")} aria-label="حسب النظام" title="حسب النظام">◐</button>
          <button className={theme === "light" ? "selected" : ""} onClick={() => changeTheme("light")} aria-label="فاتح" title="فاتح">☼</button>
          <button className={theme === "dark" ? "selected" : ""} onClick={() => changeTheme("dark")} aria-label="داكن" title="داكن">◑</button>
        </div>
      </footer>
    </main>
  );
}
