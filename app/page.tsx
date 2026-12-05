import Link from "next/link";

function Mark({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path d="M7 8.5 16 4l9 4.5v15L16 28l-9-4.5v-15Z" stroke="currentColor" strokeWidth="1.6" />
      <path d="m7.5 9 8.5 4.5L24.5 9M16 13.5V27M7.5 23 16 18.5 24.5 23" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="16" cy="13.5" r="2" fill="currentColor" />
    </svg>
  );
}

function Arrow({ diagonal = false }: { diagonal?: boolean }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      {diagonal ? <path d="M5 15 15 5M6 5h9v9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M3.5 10h12m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />}
    </svg>
  );
}

function CheckIcon() {
  return <svg viewBox="0 0 18 18" fill="none" aria-hidden="true"><path d="m3.5 9.2 3.4 3.3 7.6-7.2" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

const services = [
  { number: "01", name: "GPTFree", type: "توليد النصوص والمحادثة", endpoint: "/api/v1/ai/gptfree", note: "ردود نصية مع دعم سجل المحادثة." },
  { number: "02", name: "Gemini", type: "توليد النصوص", endpoint: "/api/v1/ai/gemini", note: "واجهة موحدة للوصول إلى خدمة Gemini." },
  { number: "03", name: "ChatGPT", type: "محادثات الذكاء الاصطناعي", endpoint: "/api/v1/ai/chatgpt", note: "طلبات محادثة عبر جلسة Nox." },
  { number: "04", name: "Star X", type: "إنشاء وتعديل الصور", endpoint: "/api/v1/ai/star-x", note: "إنشاء الصور وتعديل المشهد والخلفية والإضاءة." },
  { number: "05", name: "Image Analysis", type: "فهم الصور وتحليلها", endpoint: "/api/v1/ai/image-analysis-tool", note: "أرسل صورة واحصل على تحليل نصي." },
];

const problems = [
  { n: "01", title: "تكاملات متفرقة", body: "كل خدمة لها طريقة اتصال وطلب واستجابة مختلفة، فتتحول إضافة ميزة جديدة إلى شغل متكرر." },
  { n: "02", title: "تعقيد قبل كتابة المنتج", body: "إدارة المفاتيح والتفويض والأخطاء وحدود الاستخدام تستهلك وقتًا كان المفروض يروح لبناء منتجك." },
  { n: "03", title: "صيانة أكثر من اللازم", body: "تغيّر مصدر خدمة واحدة قد يفرض تعديلات في أكثر من مكان داخل تطبيقك." },
];

const steps = [
  { n: "01", title: "اتصل بـ Nox", body: "استخدم نقطة النهاية المناسبة من واجهة Nox بدل بناء تكامل منفصل لكل خدمة." },
  { n: "02", title: "أرسل طلبك", body: "استخدم صيغة الطلب الموثقة ومفتاح Nox الخاص بتطبيقك." },
  { n: "03", title: "استقبل النتيجة", body: "تتعامل Nox مع دورة الطلب وتعيد لك الاستجابة عبر واجهة موحدة." },
];

export default function HomePage() {
  return (
    <main className="nox-home" dir="rtl">
      <header className="site-header">
        <div className="header-inner">
          <Link href="/" className="brand" aria-label="Nox الصفحة الرئيسية">
            <span className="brand-symbol"><Mark /></span>
            <span className="brand-word"><strong>NOX</strong><small> NEXUS OF XPERIENCE</small></span>
          </Link>

          <nav className="desktop-nav" aria-label="التنقل الرئيسي">
            <a href="#problem">المشكلة</a>
            <a href="#how">كيف تعمل</a>
            <a href="#services">الخدمات</a>
            <a href="#developers">للمطورين</a>
          </nav>

          <Link className="header-cta" href="/api/openapi.json">
            <span>استكشف API</span><Arrow diagonal />
          </Link>
        </div>
      </header>

      <section className="hero section-shell">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-dot" /> بنية API للمطورين وصنّاع المنتجات</div>
          <h1>خدماتك الذكية.<br /><span>من واجهة API واحدة.</span></h1>
          <p className="hero-lead">Nox تجمع لك خدمات الذكاء الاصطناعي وأدوات الصور خلف واجهة موحّدة، عشان تركز على بناء منتجك بدل ما تضيع وقتك في ربط كل خدمة وإدارتها لوحدها.</p>
          <div className="hero-actions">
            <Link href="/api/openapi.json" className="button button-primary">ابدأ بالتكامل <Arrow /></Link>
            <a href="#how" className="button button-secondary">اكتشف كيف تعمل <span className="play-icon">↙</span></a>
          </div>
          <div className="hero-proofline">
            <span><CheckIcon /> واجهة موحّدة</span>
            <i />
            <span><CheckIcon /> توثيق API واضح</span>
            <i />
            <span><CheckIcon /> تحكم من Nox</span>
          </div>
        </div>

        <div className="hero-visual" aria-label="رسم توضيحي لمسار الطلب عبر Nox">
          <div className="visual-topline"><span>REQUEST FLOW</span><span className="visual-live"><i /> NOX GATEWAY</span></div>
          <div className="flow-client">
            <span className="flow-icon client-icon"><svg viewBox="0 0 24 24" fill="none"><rect x="3.5" y="4" width="17" height="13" rx="2" stroke="currentColor" strokeWidth="1.5"/><path d="M8 21h8m-4-4v4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg></span>
            <span><strong>تطبيقك</strong><small>Web · Mobile · Backend</small></span>
            <code>POST</code>
          </div>
          <div className="flow-connector"><span /><small>طلب واحد</small><span /></div>
          <div className="gateway-node">
            <div className="gateway-brand"><Mark /><span><strong>NOX</strong><small>UNIFIED API GATEWAY</small></span></div>
            <div className="gateway-tags"><span>Auth</span><span>Usage</span><span>Routing</span></div>
          </div>
          <div className="flow-branches"><i /><i /><i /></div>
          <div className="flow-services">
            <div><b className="service-glyph glyph-text">T</b><span>Text AI</span></div>
            <div><b className="service-glyph glyph-image">▧</b><span>Image AI</span></div>
            <div><b className="service-glyph glyph-vision">◉</b><span>Vision</span></div>
          </div>
          <div className="visual-bottomline"><span>ONE INTEGRATION</span><span>YOUR PRODUCT, YOUR FOCUS.</span></div>
        </div>
        <div className="hero-index"><span>01</span><span className="index-line" /><span>منصة واحدة. مسار أوضح.</span></div>
      </section>

      <section className="trust-strip" aria-label="مبادئ Nox">
        <div className="trust-inner">
          <span className="trust-label">مصممة لتسهيل شغلك كمطور</span>
          <div className="trust-item"><b>01</b><span>تكامل مركزي</span></div>
          <div className="trust-item"><b>02</b><span>تفويض عبر Nox</span></div>
          <div className="trust-item"><b>03</b><span>مسارات موثقة</span></div>
          <div className="trust-item"><b>04</b><span>خدمات متعددة</span></div>
        </div>
      </section>

      <section className="problem-section section-shell" id="problem">
        <div className="section-heading">
          <div><span className="section-kicker">THE PROBLEM</span><h2>وقتك للمميزات،<br />مش لمطاردة التكاملات.</h2></div>
          <p>أنت عايز تضيف ذكاء اصطناعي لمنتجك. لكن بدل ما تبدأ في بناء التجربة، بتلاقي نفسك بتتعامل مع تفاصيل اتصال مختلفة قبل ما تكتب سطر مفيد للمستخدم.</p>
        </div>
        <div className="problem-grid">
          {problems.map((item) => <article className="problem-card" key={item.n}>
            <span className="card-number">{item.n}</span>
            <div className="problem-mark"><span /><span /><span /></div>
            <h3>{item.title}</h3>
            <p>{item.body}</p>
          </article>)}
        </div>
      </section>

      <section className="solution-section" id="how">
        <div className="section-shell solution-inner">
          <div className="solution-intro">
            <span className="section-kicker">THE NOX APPROACH</span>
            <h2>بدل خمس طرق مختلفة،<br /><span>ابدأ من نقطة واحدة.</span></h2>
            <p>Nox هي طبقة الاتصال التي تقف بين تطبيقك والخدمات التي تستخدمها. أنت تتعامل مع واجهة Nox، وهي تدير استقبال الطلب وتطبيق قواعد الوصول وتنسيق التنفيذ.</p>
            <Link href="/api/openapi.json" className="text-link">راجع مواصفات API <Arrow diagonal /></Link>
          </div>
          <div className="steps-list">
            {steps.map((step, index) => <article className="step-row" key={step.n}>
              <span className="step-number">{step.n}</span>
              <div><h3>{step.title}</h3><p>{step.body}</p></div>
              {index === 2 ? <span className="step-check"><CheckIcon /></span> : <span className="step-arrow"><Arrow /></span>}
            </article>)}
          </div>
        </div>
      </section>

      <section className="services-section section-shell" id="services">
        <div className="section-heading services-heading">
          <div><span className="section-kicker">AVAILABLE SERVICES</span><h2>الأدوات التي تحتاجها،<br />في مكان واحد.</h2></div>
          <p>ابدأ بالخدمات المتاحة حاليًا عبر Nox. كل خدمة لها نقطة نهاية موثقة، وتقدر تراجع تفاصيل الطلب والاستجابة قبل دمجها في تطبيقك.</p>
        </div>
        <div className="services-list">
          {services.map((service) => <article className="service-row" key={service.number}>
            <span className="service-number">{service.number}</span>
            <div className="service-main"><h3>{service.name}</h3><span>{service.type}</span></div>
            <p className="service-note">{service.note}</p>
            <code className="service-endpoint" dir="ltr">{service.endpoint}</code>
            <span className="service-arrow"><Arrow diagonal /></span>
          </article>)}
        </div>
        <div className="services-footnote"><span className="footnote-dot" /> قائمة الخدمات تعكس المسارات الموجودة في المشروع حاليًا. راجع التوثيق لمعرفة متطلبات كل خدمة وحدودها.</div>
      </section>

      <section className="developer-section" id="developers">
        <div className="section-shell developer-grid">
          <div className="developer-copy">
            <span className="section-kicker">BUILT FOR DEVELOPERS</span>
            <h2>من أول طلب،<br /><span>لأول ميزة في منتجك.</span></h2>
            <p>مش محتاج تحفظ تفاصيل كل مزود. اقرأ مواصفات Nox، اختَر المسار المناسب، وابدأ في بناء التجربة اللي مستخدمك مستنيها.</p>
            <div className="developer-points">
              <span><CheckIcon /> مواصفات OpenAPI قابلة للقراءة</span>
              <span><CheckIcon /> مفتاح وصول واحد تديره Nox</span>
              <span><CheckIcon /> استجابات وأخطاء موثقة لكل مسار</span>
            </div>
            <Link href="/api/openapi.json" className="button button-primary">افتح مرجع API <Arrow /></Link>
          </div>
          <div className="code-window" dir="ltr">
            <div className="code-window-head"><span className="window-lights"><i /><i /><i /></span><span>request.js</span><span className="code-language">JAVASCRIPT</span></div>
            <pre><code><span className="code-purple">const</span> response = <span className="code-purple">await</span> <span className="code-yellow">fetch</span>(
  <span className="code-green">"https://nox.bmg-inc.web.id/api/v1/ai/gptfree"</span>,
  {'{'}
    method: <span className="code-green">"POST"</span>,
    headers: {'{'}
      <span className="code-green">"Content-Type"</span>: <span className="code-green">"application/json"</span>,
      <span className="code-green">"Authorization"</span>: <span className="code-green">"Bearer nox_..."</span>
    {'}'},
    body: <span className="code-yellow">JSON</span>.stringify({'{'}
      message: <span className="code-green">"اشرح لي REST API"</span>
    {'}'})
  {'}'}
);

<span className="code-purple">const</span> result = <span className="code-purple">await</span> response.<span className="code-yellow">json</span>();</code></pre>
            <div className="code-window-foot"><span><i /> مثال توضيحي — استخدم مفتاحك الفعلي</span><span>01 / 01</span></div>
          </div>
        </div>
      </section>

      <section className="final-cta section-shell">
        <div className="cta-mark"><Mark /></div>
        <span className="section-kicker">YOUR NEXT BUILD STARTS HERE</span>
        <h2>خلّي التكامل علينا.<br /><span>وابنِ اللي في دماغك.</span></h2>
        <p>ابدأ من التوثيق، اختبر شكل الطلب، وخلي Nox نقطة اتصال خدماتك.</p>
        <div className="hero-actions">
          <Link href="/api/openapi.json" className="button button-primary">ابدأ مع Nox <Arrow /></Link>
          <a href="https://chat.whatsapp.com/JvIsngFNWwIEvacsMqKUzX?s=cl&p=a&iam=2" target="_blank" rel="noreferrer" className="button button-secondary">تواصل مع الدعم <Arrow diagonal /></a>
        </div>
      </section>

      <footer className="site-footer">
        <div className="footer-inner">
          <Link href="/" className="brand footer-brand"><span className="brand-symbol"><Mark /></span><span className="brand-word"><strong>NOX</strong><small>NEXUS OF XPERIENCE</small></span></Link>
          <span className="footer-note">واجهة واحدة لخدماتك البرمجية.</span>
          <div className="footer-links"><Link href="/api/openapi.json">API Reference</Link><Link href="/docs.md">Documentation</Link><a href="https://chat.whatsapp.com/JvIsngFNWwIEvacsMqKUzX?s=cl&p=a&iam=2" target="_blank" rel="noreferrer">Support</a></div>
          <span className="copyright">© 2026 Bmg, Inc.</span>
        </div>
      </footer>
    </main>
  );
}
