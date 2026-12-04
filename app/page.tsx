import Image from "next/image";
import Link from "next/link";
import { getHealthPayload } from "@/lib/services/health";
import noxLogo from "../logo_nox.jpg";
import chatgptLogo from "../logo_chatgpt.jpg";
import geminiLogo from "../logo_gemini.jpg";
import starXLogo from "../logo_Star_x.jpg";

type IconName = "grid" | "book" | "activity" | "arrow" | "spark" | "layers" | "shield" | "message" | "image" | "eye" | "external" | "users" | "zap" | "code" | "check" | "server" | "lock" | "route" | "terminal" | "globe" | "cpu";

function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, string> = {
    grid: "M3 3h7v7H3z M14 3h7v7h-7z M14 14h7v7h-7z M3 14h7v7H3z",
    book: "M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21z M4 5.5v15 M8 7h8 M8 11h8",
    activity: "M3 12h4l3-8 4 16 3-8h4",
    arrow: "M5 12h14 M13 6l6 6-6 6",
    spark: "m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z",
    layers: "m12 3 9 5-9 5-9-5 9-5z M3 12l9 5 9-5 M3 16l9 5 9-5",
    shield: "M12 3 20 6v5c0 5-3.4 8.5-8 10-4.6-1.5-8-5-8-10V6z M9 12l2 2 4-4",
    message: "M4 5h16v11H9l-5 4z M8 9h8 M8 12h5",
    image: "M4 4h16v16H4z M4 15l5-5 4 4 3-3 4 4 M15 8h.01",
    eye: "M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12z M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z",
    external: "M14 4h6v6 M20 4l-9 9 M18 13v6H5V6h6",
    users: "M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8",
    zap: "m13 2-3 9h7l-6 11 2-9H6l7-11z",
    code: "m8 17-5-5 5-5 M16 7l5 5-5 5 M14 4l-4 16",
    check: "m5 12 4 4L19 6",
    server: "M4 5h16v6H4z M4 14h16v5H4z M8 8h.01 M8 16.5h.01 M12 8h5 M12 16.5h5",
    lock: "M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3",
    route: "M5 6h.01 M19 18h.01 M5 6c0 8 14 2 14 12 M5 6v.01 M19 18v.01",
    terminal: "M4 5h16v14H4z M7 9l3 3-3 3 M12 15h5",
    globe: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z M2 12h20 M12 2a15 15 0 0 1 0 20 M12 2a15 15 0 0 0 0 20",
    cpu: "M9 9h6v6H9z M9 2v4 M15 2v4 M9 18v4 M15 18v4 M2 9h4 M2 15h4 M18 9h4 M18 15h4 M6 6h12v12H6z",
  };
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]} /></svg>;
}

const services = [
  { name: "ChatGPT", subtitle: "ذكاء اصطناعي للمحادثة", group: "توليد النصوص", description: "ردود محادثة تعتمد على الجلسات عبر بوابة Nox.", endpoint: "/api/v1/ai/chatgpt", logo: "chatgpt", tone: "chatgpt" },
  { name: "GPTFree", subtitle: "توليد النصوص", group: "توليد النصوص", description: "ردود نصية مع إمكانية الاحتفاظ بسجل المحادثة.", endpoint: "/api/v1/ai/gptfree", logo: "chatgpt", tone: "chatgpt" },
  { name: "Gemini", subtitle: "ذكاء اصطناعي متعدد الوسائط", group: "توليد النصوص", description: "توليد النصوص through the Gemini service interface.", endpoint: "/api/v1/ai/gemini", logo: "gemini", tone: "gemini" },
  { name: "Star X", subtitle: "توليد الصور & editing", group: "أدوات الصور", description: "أنشئ الصور وعدّل المشاهد وغيّر الخلفيات وحسّن الإضاءة.", endpoint: "/api/v1/ai/star-x", logo: "starx", tone: "starx" },
  { name: "Vision", subtitle: "فهم الصور", group: "تحليل الصور", description: "حلّل الصور المرسلة وأعد النتيجة في صورة نصية.", endpoint: "/api/v1/ai/image-analysis-tool", logo: "starx", tone: "vision" },
];

function ServiceLogo({ type }: { type: string }) {
  const src = type === "gemini" ? geminiLogo : type === "starx" ? starXLogo : chatgptLogo;
  return <span className={`service-logo service-logo-${type}`}><Image src={src} alt="" fill sizes="42px" /></span>;
}

function PublicHome() {
  return (
    <main className="nox-public-home" dir="rtl">
      <header className="public-header">
        <Link href="/" className="public-brand"><Image src={noxLogo} alt="Nox" width={52} height={42} priority /><span><b>Nox</b><small>منصة API</small></span></Link>
        <nav aria-label="روابط المنصة"><Link href="/models">الخدمات</Link><Link href="/documentation">التوثيق</Link><Link href="/status">حالة النظام</Link></nav>
        <div className="public-header-actions"><Link className="public-login" href="/login">تسجيل الدخول</Link><Link className="public-start" href="/login">ابدأ الآن <Icon name="arrow" size={15}/></Link></div>
      </header>

      <section className="public-hero">
        <div className="public-hero-copy">
          <span className="public-kicker"><i/> بوابة API موحّدة للمطورين</span>
          <h1>اربط تطبيقك بخدمات الذكاء الاصطناعي، <em>من بوابة واحدة.</em></h1>
          <p>تتعامل Nox مع المصادقة وإدارة مفاتيح API وتوجيه الطلبات ومتابعة الاستخدام، لتتكامل مع خدمات متعددة من خلال واجهة موحّدة.</p>
          <div className="public-hero-actions"><Link href="/login" className="public-start public-start-large">ابدأ مع Nox <Icon name="arrow" size={16}/></Link><Link href="/documentation" className="public-doc-link">اقرأ توثيق المطورين</Link></div>
          <div className="public-trust"><span><Icon name="shield" size={15}/> مصادقة مركزية</span><span><Icon name="route" size={15}/> نقاط نهاية موحّدة</span><span><Icon name="activity" size={15}/> متابعة الاستخدام</span></div>
        </div>
        <div className="public-code-wrap">
          <div className="public-code-card">
            <div className="public-code-top"><span><i/><i/><i/></span><b>مثال سريع · cURL</b><small>POST</small></div>
            <pre dir="ltr"><code>{[
              "curl -X POST https://nox.bmg-inc.web.id/api/v1/ai/chatgpt \\",
              '  -H "Authorization: Bearer nox_YOUR_API_KEY" \\',
              '  -H "Content-Type: application/json" \\',
              '  -d \'{"message":"Hello, Nox!"}\'',
            ].join("\\n")}</code></pre>>
            <div className="public-code-bottom"><span><i/> يتطلب مفتاح API صالحًا</span><Link href="/documentation">تفاصيل الطلب <Icon name="arrow" size={13}/></Link></div>
          </div>
          <div className="public-code-note"><span><Icon name="lock" size={16}/></span><div><b>مفتاح واحد لإدارة الوصول</b><small>أنشئ مفتاحك من حسابك واستخدمه في طلباتك الخارجية.</small></div></div>
        </div>
      </section>

      <section className="public-benefits">
        <div className="public-section-heading"><span>لماذا Nox؟</span><h2>طبقة واحدة لإدارة تكاملك</h2><p>بدل تكرار إعدادات كل خدمة، تتعامل مع بوابة موحدة لإدارة دورة الطلب.</p></div>
        <div className="public-benefit-grid">
          <article><span><Icon name="shield"/></span><h3>مصادقة موحّدة</h3><p>إدارة مفاتيح الوصول والتحقق من الطلبات من خلال Nox.</p></article>
          <article><span><Icon name="route"/></span><h3>توجيه مركزي</h3><p>استدعِ نقاط نهاية Nox دون بناء تكامل منفصل مع كل مزوّد.</p></article>
          <article><span><Icon name="activity"/></span><h3>تحكم في الاستخدام</h3><p>تابع الاستهلاك والحدود من مساحة عملك.</p></article>
        </div>
      </section>

      <section className="public-services">
        <div className="public-section-heading"><span>الخدمات</span><h2>ابدأ من نقطة النهاية المناسبة</h2><p>تعرّف على الخدمات المنشورة وتفاصيل كل واجهة قبل دمجها.</p></div>
        <div className="public-service-list">
          {services.map((service,index)=><Link href="/models" key={service.name}><span className="public-service-index">0{index+1}</span><ServiceLogo type={service.logo}/><span className="public-service-info"><b>{service.name}</b><small>{service.group} · {service.subtitle}</small></span><Icon name="arrow" size={16}/></Link>)}
        </div>
        <Link className="public-doc-link public-all-services" href="/models">عرض جميع الخدمات <Icon name="arrow" size={14}/></Link>
      </section>

      <section className="public-final-cta"><div><span>جاهز للبدء؟</span><h2>أنشئ حسابك وابدأ أول طلب API.</h2><p>سجّل الدخول، أنشئ مفتاح Nox API، ثم اتبع دليل الربط.</p></div><Link href="/login" className="public-start public-start-large">ابدأ الآن <Icon name="arrow" size={16}/></Link></section>

      <footer className="public-footer"><Link href="/" className="public-brand"><Image src={noxLogo} alt="Nox" width={38} height={32}/><span><b>Nox</b><small>نيكسس أوف إكسبيرينس</small></span></Link><div><Link href="/documentation">التوثيق</Link><Link href="/status">حالة النظام</Link><a href="https://chat.whatsapp.com/JvIsngFNWwIEvacsMqKUzX?s=cl&p=a&iam=2" target="_blank" rel="noreferrer">الدعم</a></div><small>© 2026 Bmg, Inc.</small></footer>
    </main>
  );
}

export default async function HomePage() {
  const { cookies } = await import("next/headers");
  const { createServerClient } = await import("@supabase/ssr");
  const cookieStore = await cookies();
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  let user: { id: string; email?: string; user_metadata?: Record<string, unknown> } | null = null;
  if (supabaseUrl && supabaseKey) {
    const supabase = createServerClient(supabaseUrl, supabaseKey, {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: (cookiesToSet) => {
          try { cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options)); } catch {}
        },
      },
    });
    const { data } = await supabase.auth.getUser();
    user = data.user;
  }
  if (!user) return <PublicHome />;

  const health = getHealthPayload();
  const online = health.status === "online";

  return (
    <div className="nox-shell">
      <input className="sidebar-toggle" type="checkbox" id="mobile-sidebar-toggle" aria-label="Toggle navigation" />
      <aside className="sidebar">
        <label className="sidebar-close" htmlFor="mobile-sidebar-toggle" aria-label="إغلاق القائمة">×</label>
        <Link className="brand" href="/" aria-label="Nox الرئيسية">
          <Image src={noxLogo} alt="Nox" width={105} height={42} priority />
          <span className="brand-name">Nox<small>منصة API</small></span>
        </Link>
        <nav className="side-nav" aria-label="التنقل بين الصفحات">
          <Link className="nav-link active" href="/"><Icon name="grid" /><span>الرئيسية</span><span className="active-dot" /></Link>
          <Link className="nav-link" href="/keys"><Icon name="shield" /><span>مفاتيح API</span></Link>
          <Link className="nav-link" href="/models"><Icon name="layers" /><span>النماذج والخدمات</span></Link>
          <Link className="nav-link" href="/playground"><Icon name="terminal" /><span>ساحة التجربة</span></Link>
          <Link className="nav-link" href="/usage"><Icon name="activity" /><span>الاستخدام والحدود</span></Link>
          <Link className="nav-link" href="/upgrade"><Icon name="zap" /><span>الخطط والترقية</span></Link>
          <Link className="nav-link" href="/documentation"><Icon name="book" /><span>التوثيق</span></Link>
          <Link className="nav-link" href="/status"><Icon name="check" /><span>حالة النظام</span></Link>
          <Link className="nav-link" href="/settings"><Icon name="lock" /><span>الإعدادات</span></Link>
          <Link className="nav-link" href="/chat"><Icon name="message" /><span>محادثة Nox</span></Link>
        </nav>

        <div className="sidebar-bottom">
          <section className="help-card" aria-label="الدعم والمساعدة">
            <div className="help-art" aria-hidden="true"><span className="help-orb orb-a" /><span className="help-orb orb-b" /><span className="help-symbol"><Icon name="message" size={17} /></span></div>
            <strong>تحتاج إلى مساعدة؟</strong>
            <p>فريق دعم Nox جاهز لمساعدتك والإجابة عن استفساراتك.</p>
            <a href="https://chat.whatsapp.com/JvIsngFNWwIEvacsMqKUzX?s=cl&p=a&iam=2" target="_blank" rel="noreferrer"><Icon name="message" size={13} /> تواصل مع الدعم</a>
          </section>
        </div>
      </aside>
      <label className="sidebar-backdrop" htmlFor="mobile-sidebar-toggle" aria-label="Close navigation" />

      <main className="main-panel">
        <header className="topbar">
          <div className="topbar-leading">
            <label className="sidebar-open" htmlFor="mobile-sidebar-toggle" aria-label="Open navigation"><span /><span /><span /></label>
            <div className="breadcrumbs"><span>مساحة العمل</span><b>/</b><strong>نظرة عامة</strong></div>
          </div>
          <div className="topbar-actions"><span className="environment"><i /> الإنتاج</span><span className="topbar-divider" /><span className="topbar-label">منصة Nox API</span><span className="account-greeting">{String(user.user_metadata?.full_name || user.user_metadata?.name || user.email?.split("@")[0] || "مستخدم")}</span><span className="user-avatar" aria-label="الحساب">{String(user.user_metadata?.full_name || user.user_metadata?.name || user.email || "م").slice(0,1)}</span></div>
        </header>

        <div className="page-content">
          <section className="welcome-row">
            <div><div className="eyebrow"><span className="eyebrow-line" /> مساحة عمل Nox</div><h1>مرحبًا، {String(user.user_metadata?.full_name || user.user_metadata?.name || user.email?.split("@")[0] || "مطورنا")}</h1><p className="welcome-subtitle">نظرة سريعة على حسابك وخدمات Nox المتاحة لك.</p></div>
            <div className="welcome-meta"><span className="meta-live"><i /> البوابة مباشرة</span><span>إصدار API <b>v1</b></span></div>
          </section>

          <section className="metric-grid" aria-label="Platform overview">
            <article className="metric-card metric-status"><div className="metric-top"><span>حالة البوابة</span><span className="metric-icon"><Icon name="activity" /></span></div><div className="metric-main">{online ? "تعمل" : "غير مؤكدة"}<span className={online ? "metric-indicator" : "metric-indicator offline"} /></div><div className="metric-foot">{online ? "نقطة فحص الحالة تستجيب" : "لم تؤكد نقطة فحص الحالة أنها تعمل"}</div></article>
            <article className="metric-card"><div className="metric-top"><span>الخدمات المتاحة</span><span className="metric-icon"><Icon name="layers" /></span></div><div className="metric-main">05</div><div className="metric-foot">واجهات الخدمات المنشورة</div></article>
            <article className="metric-card"><div className="metric-top"><span>نطاق API</span><span className="metric-icon"><Icon name="code" /></span></div><div className="metric-main">v1</div><div className="metric-foot">نطاق موحّد لنقاط النهاية</div></article>
            <article className="metric-card"><div className="metric-top"><span>مصادقة الطلب</span><span className="metric-icon"><Icon name="lock" /></span></div><div className="metric-main metric-auth">Bearer <span>مفتاح API</span></div><div className="metric-foot">للطلبات الخارجية عبر API</div></article>
          </section>

          <section className="feature-grid">
            <article className="feature-card welcome-feature">
              <div className="feature-copy"><div className="feature-kicker"><span /> بوابة واحدة · إمكانات متعددة</div><h2>خدماتك.<br /><em>عبر بوابة Nox واحدة.</em></h2><p>اربط تطبيقك بطبقة Nox API. تتم إدارة المصادقة والتحكم في الوصول وحدود الاستخدام وتنسيق الطلبات من خلال واجهة موحّدة.</p><div className="hero-points"><span><Icon name="shield" size={14} /> مصادقة مُدارة</span><span><Icon name="zap" size={14} /> طلبات موحّدة</span></div><Link href="/documentation" className="feature-link">استكشف توثيق API <Icon name="arrow" size={15} /></Link></div>
              <div className="nox-visual" aria-hidden="true"><div className="visual-ring ring-one" /><div className="visual-ring ring-two" /><div className="visual-ring ring-three" /><div className="visual-core"><span className="core-mark"><i /><i /><i /><i /></span><b>Nox</b><small>بوابة API</small></div><span className="visual-node visual-node-a"><Icon name="message" size={16} /></span><span className="visual-node visual-node-b"><Icon name="image" size={16} /></span><span className="visual-node visual-node-c"><Icon name="eye" size={16} /></span><span className="visual-node visual-node-d"><Icon name="layers" size={16} /></span><span className="visual-caption">منصة مترابطة واحدة</span></div>
              <span className="feature-watermark">Nox / 01</span>
            </article>
            <article className="distribution-card">
              <div className="card-heading"><div><span className="eyebrow">دليل الخدمات</span><h3>توزيع الخدمات</h3></div><span className="heading-icon"><Icon name="layers" /></span></div>
              <div className="mix-visual-row">
                <div className="mix-donut" role="img" aria-label="Five available service interfaces"><div><strong>05</strong><span>نقاط نهاية</span></div></div>
                <div className="mix-chart">
                  <div className="mix-row"><div><span><i className="legend-dot text-dot" />خدمات نصية</span><b>03</b></div><span className="mix-track"><i className="mix-text" /></span></div>
                  <div className="mix-row"><div><span><i className="legend-dot image-dot" />توليد الصور</span><b>01</b></div><span className="mix-track"><i className="mix-image" /></span></div>
                  <div className="mix-row"><div><span><i className="legend-dot vision-dot" />تحليل الصور</span><b>01</b></div><span className="mix-track"><i className="mix-vision" /></span></div>
                </div>
              </div>
              <a href="/models" className="card-action">استكشف دليل الخدمات <Icon name="arrow" size={14} /></a>
            </article>
          </section>

          <section className="section-heading" id="services"><div><div className="eyebrow">متاحة عبر Nox</div><h2>دليل الخدمات</h2><p>تتوفر كل خدمة عبر نقطة نهاية موثّقة خاصة بها في Nox.</p></div><Link className="text-link" href="/documentation">مرجع API الكامل <Icon name="arrow" size={14} /></Link></section>
          <section className="services-grid">
            {services.map((service, index) => <article className="service-card" key={service.name}>
              <div className="service-card-head"><ServiceLogo type={service.logo} /><span className="service-number">0{index + 1} <i /></span></div>
              <div className="service-group">{service.group}</div><h3>{service.name}</h3><div className="service-subtitle">{service.subtitle}</div><p>{service.description}</p>
              <div className="endpoint-line"><code>{service.endpoint}</code></div>
              <Link className="service-open" href="/documentation">مرجع API <Icon name="arrow" size={14} /></Link>
            </article>)}
          </section>

          <section className="section-heading flow-heading" id="request-flow"><div><div className="eyebrow">كيف تعمل المنصة</div><h2>طلب واحد. ودورة معالجة مُدارة.</h2><p>يمر كل طلب خارجي عبر بوابة Nox قبل تنفيذ الخدمة.</p></div></section>
          <section className="request-flow" aria-label="Nox request lifecycle">
            <div className="flow-step"><span className="flow-icon"><Icon name="terminal" size={20} /></span><small>01 · العميل</small><strong>تطبيقك</strong><p>يرسل طلبًا إلى نقطة نهاية في Nox.</p></div>
            <span className="flow-connector"><i /></span>
            <div className="flow-step flow-step-active"><span className="flow-icon"><Icon name="route" size={20} /></span><small>02 · البوابة</small><strong>طبقة Nox API</strong><p>تستقبل الطلب الوارد وتوجّهه.</p></div>
            <span className="flow-connector"><i /></span>
            <div className="flow-step"><span className="flow-icon"><Icon name="shield" size={20} /></span><small>03 · التحكم</small><strong>الوصول والاستخدام</strong><p>تطبّق قواعد المصادقة والتحكم في الاستخدام.</p></div>
            <span className="flow-connector"><i /></span>
            <div className="flow-step"><span className="flow-icon"><Icon name="cpu" size={20} /></span><small>04 · التنفيذ</small><strong>بيئة تشغيل الخدمة</strong><p>تنسّق التنفيذ وتعيد النتيجة.</p></div>
          </section>

          <section className="bottom-grid">
            <article className="quickstart-panel"><div className="panel-heading"><span className="panel-icon"><Icon name="zap" /></span><div><span className="eyebrow">دليل الربط</span><h3>اربط تطبيقك بمنصة Nox</h3></div></div><div className="steps-row"><div className="step"><span>01</span><div><strong>اختر نقطة النهاية</strong><small>اختر الخدمة المناسبة لاستخدامك.</small></div></div><div className="step"><span>02</span><div><strong>صادِق على الطلب</strong><small>استخدم مفتاح Nox API صالحًا في الطلبات الخارجية.</small></div></div><div className="step"><span>03</span><div><strong>اقرأ الاستجابة</strong><small>اتبع بنية الطلب والاستجابة.</small></div></div></div><Link className="quickstart-link" href="/documentation">افتح توثيق المطوّرين <Icon name="arrow" size={14} /></Link></article>
            <article className="system-panel"><div className="card-heading"><div><span className="eyebrow">فحص المنصة</span><h3>حالة النظام</h3></div><span className={online ? "health-icon" : "health-icon offline"}><Icon name={online ? "check" : "activity"} /></span></div><div className="health-state"><span className={online ? "health-dot" : "health-dot offline"} />{online ? "البوابة تستجيب" : "لم يتم تأكيد الحالة"}</div><p>الاستجابة الحالية من نقطة فحص Nox. ولا يعني ذلك أن جميع الخدمات المزوّدة متاحة.</p><div className="health-detail"><span>نقطة فحص الحالة</span><code>/api/health</code></div><Link href="/api/health" className="card-action">عرض استجابة فحص الحالة <Icon name="arrow" size={14} /></Link></article>
          </section>
          <footer className="page-footer">
            <div className="footer-main">
              <div className="footer-brand">
                <Image src={noxLogo} alt="Nox" width={38} height={38} />
                <span><strong>Nox</strong><small>نيكسس أوف إكسبيرينس</small><small>بوابة واحدة. إمكانات متعددة.</small></span>
              </div>
              <p className="footer-description">بوابة API موحّدة للوصول إلى الخدمات ومصادقة الطلبات والتحكم في الاستخدام وتنسيق التنفيذ.</p>
              <a className="footer-support" href="https://chat.whatsapp.com/JvIsngFNWwIEvacsMqKUzX?s=cl&p=a&iam=2" target="_blank" rel="noreferrer"><Icon name="message" size={14} /> تواصل مع الدعم <Icon name="arrow" size={13} /></a>
            </div>
            <div className="footer-column"><h4>المنصة</h4><a href="#">الرئيسية</a><a href="/models">دليل الخدمات</a><a href="/documentation">دورة معالجة الطلب</a><a href="/api/health">حالة النظام</a></div>
            <div className="footer-column"><h4>المطوّرون</h4><a href="/documentation">توثيق API</a><a href="/api/openapi.json">مخطط OpenAPI</a><a href="/models">نقاط النهاية المتاحة</a></div>
            <div className="footer-column"><h4>ملاحظات</h4><span>تتطلب الطلبات الخارجية مفتاح Nox API صالحًا.</span><span>قد يعتمد توفر الخدمات على المزوّدين الخارجيين.</span><span>تحقق من نقطة الحالة لمعرفة وضع البوابة الحالي.</span></div>
            <div className="footer-bottom"><span>© 2026 Bmg, Inc. جميع الحقوق محفوظة.</span><span>نيكسس أوف إكسبيرينس <i /> Nox API المنصة</span></div>
          </footer>
        </div>
      </main>
    </div>
  );
}
