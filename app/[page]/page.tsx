import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import noxLogo from "../../logo_nox.jpg";
import chatgptLogo from "../../logo_chatgpt.jpg";
import geminiLogo from "../../logo_gemini.jpg";
import starXLogo from "../../logo_Star_x.jpg";
import { getHealthPayload } from "@/lib/services/health";

type PageKey = "keys" | "models" | "playground" | "usage" | "upgrade" | "documentation" | "status" | "settings" | "chat";

const pageInfo: Record<PageKey, { title: string; eyebrow: string; description: string }> = {
  keys: { title: "مفاتيح API", eyebrow: "إدارة الوصول", description: "أنشئ بيانات الاعتماد التي تستخدمها تطبيقاتك للوصول إلى Nox وأدرها." },
  models: { title: "النماذج والخدمات", eyebrow: "دليل الخدمات", description: "استكشف واجهات الخدمات المتاحة حاليًا عبر بوابة Nox." },
  playground: { title: "ساحة التجربة", eyebrow: "الاختبار التفاعلي", description: "مساحة لاختبار نقاط نهاية Nox قبل ربطها بتطبيقك." },
  usage: { title: "الاستخدام والحدود", eyebrow: "تحليلات الحساب", description: "راجع استهلاك الطلبات وفترات الحصص وحدود الاستخدام." },
  upgrade: { title: "الخطط والترقية", eyebrow: "خطة الحساب", description: "تعرّف على الخطط المتاحة وسعة الحساب." },
  documentation: { title: "التوثيق", eyebrow: "موارد المطوّرين", description: "المراجع التقنية للمصادقة ونقاط النهاية وأجسام الطلبات والاستجابات." },
  status: { title: "حالة النظام", eyebrow: "حالة المنصة", description: "معلومات الحالة الحالية للتطبيق كما تعرضها نقطة فحص Nox." },
  settings: { title: "الإعدادات", eyebrow: "التفضيلات والأمان", description: "تفضيلات الحساب وعناصر التحكم الأمنية لمساحة عمل Nox." },
  chat: { title: "محادثة Nox", eyebrow: "محادثة الذكاء الاصطناعي", description: "مساحة محادثة لاستخدام خدمات الذكاء الاصطناعي عبر Nox." },
};

const models = [
  { name: "ChatGPT", category: "توليد النصوص", description: "ردود محادثة تعتمد على الجلسات.", endpoint: "/api/v1/ai/chatgpt", logo: "chatgpt" },
  { name: "GPTFree", category: "توليد النصوص", description: "ردود نصية مع إمكانية الاحتفاظ بسجل المحادثة.", endpoint: "/api/v1/ai/gptfree", logo: "chatgpt" },
  { name: "Gemini", category: "توليد النصوص", description: "توليد النصوص عبر واجهة خدمة Gemini.", endpoint: "/api/v1/ai/gemini", logo: "gemini" },
  { name: "Star X", category: "أدوات الصور", description: "توليد الصور وتعديل المشاهد وتغيير الخلفيات وتحسين الإضاءة.", endpoint: "/api/v1/ai/star-x", logo: "starx" },
  { name: "Vision", category: "تحليل الصور", description: "فهم الصور وتحليلها نصيًا.", endpoint: "/api/v1/ai/image-analysis-tool", logo: "starx" },
];

const navigation: { href: string; label: string; symbol: string }[] = [
  { href: "/", label: "الرئيسية", symbol: "▦" },
  { href: "/keys", label: "مفاتيح API", symbol: "⌑" },
  { href: "/models", label: "النماذج والخدمات", symbol: "◈" },
  { href: "/playground", label: "ساحة التجربة", symbol: "⌘" },
  { href: "/usage", label: "الاستخدام والحدود", symbol: "⌁" },
  { href: "/upgrade", label: "الخطط والترقية", symbol: "↖" },
  { href: "/documentation", label: "التوثيق", symbol: "▤" },
  { href: "/status", label: "حالة النظام", symbol: "◉" },
  { href: "/settings", label: "الإعدادات", symbol: "⚙" },
  { href: "/chat", label: "محادثة Nox", symbol: "◌" },
];

function PageSidebar({ active }: { active: PageKey }) {
  const activeHref = `/${active}`;
  return (
    <>
      <input className="sidebar-toggle portal-sidebar-toggle" type="checkbox" id="portal-sidebar-toggle" aria-label="فتح قائمة الصفحات" />
      <aside className="sidebar portal-sidebar">
        <label className="sidebar-close" htmlFor="portal-sidebar-toggle" aria-label="إغلاق القائمة">×</label>
        <Link className="brand" href="/" aria-label="Nox الرئيسية">
          <Image src={noxLogo} alt="Nox" width={105} height={42} priority />
          <span className="brand-name">Nox<small>منصة API</small></span>
        </Link>
        <nav className="side-nav" aria-label="التنقل بين الصفحات">
          {navigation.map((item) => <Link key={item.href} className={item.href === activeHref ? "nav-link active" : "nav-link"} href={item.href}><span className="portal-nav-symbol">{item.symbol}</span><span>{item.label}</span>{item.href === activeHref && <span className="active-dot" />}</Link>)}
        </nav>

        <div className="sidebar-bottom">
          <section className="help-card" aria-label="الدعم والمساعدة">
            <div className="help-art" aria-hidden="true"><span className="help-orb orb-a" /><span className="help-orb orb-b" /><span className="help-symbol"><span aria-hidden="true">✉</span></span></div>
            <strong>تحتاج إلى مساعدة؟</strong>
            <p>فريق دعم Nox جاهز لمساعدتك والإجابة عن استفساراتك.</p>
            <a href="https://chat.whatsapp.com/JvIsngFNWwIEvacsMqKUzX?s=cl&p=a&iam=2" target="_blank" rel="noreferrer"><span aria-hidden="true">✉</span> تواصل مع الدعم</a>
          </section>
        </div>
      </aside>
      <label className="sidebar-backdrop" htmlFor="portal-sidebar-toggle" aria-label="إغلاق قائمة الصفحات" />
    </>
  );
}

function ServiceMark({ logo }: { logo: string }) {
  const src = logo === "gemini" ? geminiLogo : logo === "starx" ? starXLogo : chatgptLogo;
  return <span className="service-logo portal-service-logo"><Image src={src} alt="" fill sizes="44px" /></span>;
}

function ComingSoon({ title, detail }: { title: string; detail: string }) {
  return <section className="portal-empty-state"><span className="portal-empty-icon">◌</span><span className="eyebrow">وحدة مساحة العمل</span><h2>{title}</h2><p>{detail}</p><span className="portal-state-tag">الواجهة قيد التجهيز</span></section>;
}

function PageContent({ page }: { page: PageKey }) {
  if (page === "models") return <section className="portal-model-grid">{models.map((model, i) => <article className="service-card portal-model-card" key={model.name}><div className="service-card-head"><ServiceMark logo={model.logo} /><span className="service-number">0{i + 1} <i /></span></div><div className="service-group">{model.category}</div><h3>{model.name}</h3><p>{model.description}</p><div className="endpoint-line"><code>{model.endpoint}</code></div><Link className="service-open" href="/documentation">API reference <span>→</span></Link></article>)}</section>;

  if (page === "documentation") return <section className="portal-resource-grid"><a className="portal-resource-card" href="/docs.md"><span className="portal-resource-icon">▤</span><span className="eyebrow">مرجع شامل</span><h2>توثيق API</h2><p>المصادقة ونقاط النهاية وصيغ الطلبات وأمثلة الاستجابات وسلوك كل خدمة.</p><strong>فتح التوثيق ↗</strong></a><a className="portal-resource-card" href="/api/openapi.json"><span className="portal-resource-icon">{"{}"}</span><span className="eyebrow">صيغة قابلة للقراءة آليًا</span><h2>مخطط OpenAPI</h2><p>استكشف مواصفات API المنشورة لأدوات المطوّرين المتوافقة.</p><strong>View مخطط OpenAPI ↗</strong></a><div className="portal-note"><strong>الطلبات الخارجية</strong><p>استخدم مفتاح Nox API صالحًا في ترويسة Authorization بصيغة Bearer. لا تكشف المفاتيح السرية في كود المتصفح أو المستودعات العامة.</p></div></section>;

  if (page === "status") {
    const health = getHealthPayload();
    return <section className="obs-status" aria-label="حالة النظام"><div className="obs-status-heading"><span className="obs-status-icon">⌁</span><div><span className="obs-eyebrow">مراقبة المنصة</span><h2>{health.status === "online" ? "خدمات Nox الأساسية تعمل" : "تعذّر تأكيد حالة المنصة"}</h2><p>قراءة مباشرة من نقطة فحص التطبيق. لا تمثل هذه النتيجة ضمانًا لتوفر مزوّدي الخدمات الخارجيين.</p></div><span className={health.status === "online" ? "obs-state obs-state-ok" : "obs-state obs-state-warn"}><i/>{health.status === "online" ? "يعمل" : "غير مؤكد"}</span></div><div className="obs-status-metrics"><article><small>حالة التطبيق</small><strong>{health.checks.application.toUpperCase()}</strong><span>فحص التطبيق</span></article><article><small>الخدمة</small><strong>{health.shortName}</strong><span>معرّف الخدمة</span></article><article><small>الجهة المالكة</small><strong>{health.owner}</strong><span>بيانات تعريف المنصة</span></article><article><small>آخر فحص</small><strong>{new Date(health.timestamp).toLocaleString("ar-EG", { dateStyle: "medium", timeStyle: "short" })}</strong><span>وقت الاستجابة</span></article></div><div className="obs-status-foot"><span>تُحدّث البيانات عند إعادة تحميل الصفحة</span><a href="/api/health">عرض تفاصيل الفحص <span>←</span></a></div></section>;
  }

  if (page === "keys") return <ComingSoon title="إدارة مفاتيح API غير متصلة بعد" detail="هذه الصفحة مهيأة لإنشاء المفاتيح وتسميتها وتحديد صلاحيتها وإلغائها وحذفها بأمان. لم نضف سجلات أو عناصر تحكم وهمية." />;
  if (page === "playground") return <ComingSoon title="يجري تجهيز واجهة ساحة التجربة" detail="ستستدعي مساحة الاختبار خدمات Nox عبر مسار الاختبار الداخلي المعتمد. لا يتم إرسال أي طلب تجريبي من هذه الصفحة حاليًا." />;
  if (page === "usage") return <ComingSoon title="بيانات الاستخدام غير متصلة بعد" detail="ستظهر أعداد الطلبات وفترات الحصص وحدود معدل الطلبات وسجل الاستخدام بعد ربط مصدر بيانات الحساب." />;
  if (page === "upgrade") return <ComingSoon title="يجري تجهيز إدارة الخطط" detail="يجب أن تأتي أسماء الخطط والأسعار والحصص وإجراءات الترقية من إعدادات الاشتراكات الفعلية للمنصة. لا نعرض أسعارًا أو حدودًا افتراضية." />;
  return <ComingSoon title="يجري تجهيز إعدادات الحساب" detail="سيتم ربط الملف الشخصي والمصادقة والإشعارات والمظهر وإعدادات الأمان بنظام الحساب قبل تفعيل عناصر التحكم." />;
}

export default async function PortalPage({ params }: { params: Promise<{ page: string }> }) {
  const { page: slug } = await params;
  if (!(slug in pageInfo)) notFound();
  const page = slug as PageKey;
  const info = pageInfo[page];

  return <div className="nox-shell portal-shell">
    <PageSidebar active={page} />
    <main className="main-panel portal-main">
      <header className="topbar"><div className="topbar-leading"><label className="sidebar-open" htmlFor="portal-sidebar-toggle" aria-label="Open navigation"><span /><span /><span /></label><div className="breadcrumbs"><Link href="/">Workspace</Link><b>/</b><strong>{info.title}</strong></div></div><div className="topbar-actions"><span className="environment"><i /> الإنتاج</span><span className="topbar-divider" /><span className="topbar-label">منصة Nox API</span><Link href="/login" className="user-avatar" aria-label="تسجيل الدخول">د</Link></div></header>
      <div className="page-content portal-content">
        <section className="welcome-row portal-welcome"><div><div className="eyebrow"><span className="eyebrow-line" /> {info.eyebrow}</div><h1>{info.title}</h1><p className="welcome-subtitle">{info.description}</p></div><span className="portal-page-mark">NOX / {String(navigation.findIndex((item) => item.href === "/" + page) + 2).padStart(2, "0")}</span></section>
        <PageContent page={page} />
        <footer className="portal-footer"><div className="footer-brand"><Image src={noxLogo} alt="Nox" width={30} height={30} /><span><strong>Nox</strong><small>NEXUS OF XPERIENCE</small></span></div><span>© 2026 Bmg, Inc.</span><Link href="/">العودة إلى الرئيسية ↑</Link></footer>
      </div>
    </main>
  </div>;
}
