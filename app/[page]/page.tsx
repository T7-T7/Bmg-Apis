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
  keys: { title: "API keys", eyebrow: "ACCESS MANAGEMENT", description: "Create and manage the credentials your applications use to access Nox." },
  models: { title: "Models & services", eyebrow: "SERVICE DIRECTORY", description: "Explore the service interfaces currently exposed through the Nox gateway." },
  playground: { title: "Playground", eyebrow: "INTERACTIVE TESTING", description: "A workspace for trying Nox endpoints before integrating them into your application." },
  usage: { title: "Usage & limits", eyebrow: "ACCOUNT ANALYTICS", description: "Review request consumption, quota periods, and usage limits." },
  upgrade: { title: "Plans & upgrade", eyebrow: "ACCOUNT PLAN", description: "Review plan availability and account capacity." },
  documentation: { title: "Documentation", eyebrow: "DEVELOPER RESOURCES", description: "Technical references for authentication, endpoints, request bodies, and responses." },
  status: { title: "System status", eyebrow: "PLATFORM HEALTH", description: "Current application health information reported by the Nox health endpoint." },
  settings: { title: "Settings", eyebrow: "PREFERENCES & SECURITY", description: "Account preferences and security controls for your Nox workspace." },
  chat: { title: "Nox chat", eyebrow: "AI CONVERSATION", description: "A conversation workspace for using Nox-powered AI services." },
};

const models = [
  { name: "ChatGPT", category: "TEXT GENERATION", description: "Session-based conversational responses.", endpoint: "/api/v1/ai/chatgpt", logo: "chatgpt" },
  { name: "GPTFree", category: "TEXT GENERATION", description: "Text responses with optional conversation history.", endpoint: "/api/v1/ai/gptfree", logo: "chatgpt" },
  { name: "Gemini", category: "TEXT GENERATION", description: "Text generation through the Gemini service interface.", endpoint: "/api/v1/ai/gemini", logo: "gemini" },
  { name: "Star X", category: "IMAGE TOOLS", description: "Image generation, scene editing, background changes, and lighting enhancement.", endpoint: "/api/v1/ai/star-x", logo: "starx" },
  { name: "Vision", category: "IMAGE ANALYSIS", description: "Image understanding and text-based analysis.", endpoint: "/api/v1/ai/image-analysis-tool", logo: "starx" },
];

const navigation: { href: string; label: string; symbol: string }[] = [
  { href: "/", label: "Dashboard", symbol: "▦" },
  { href: "/keys", label: "API keys", symbol: "⌑" },
  { href: "/models", label: "Models & services", symbol: "◈" },
  { href: "/playground", label: "Playground", symbol: "⌘" },
  { href: "/usage", label: "Usage & limits", symbol: "⌁" },
  { href: "/upgrade", label: "Plans & upgrade", symbol: "↗" },
  { href: "/documentation", label: "Documentation", symbol: "▤" },
  { href: "/status", label: "System status", symbol: "◉" },
  { href: "/settings", label: "Settings", symbol: "⚙" },
  { href: "/chat", label: "Nox chat", symbol: "◌" },
];

function PageSidebar({ active }: { active: PageKey }) {
  return (
    <>
      <input className="sidebar-toggle portal-sidebar-toggle" type="checkbox" id="portal-sidebar-toggle" aria-label="Toggle page navigation" />
      <aside className="sidebar portal-sidebar">
        <label className="sidebar-close" htmlFor="portal-sidebar-toggle" aria-label="Close navigation">×</label>
        <Link className="brand" href="/" aria-label="Nox dashboard">
          <Image src={noxLogo} alt="Nox" width={105} height={42} priority />
          <span className="brand-name">Nox<small>API PLATFORM</small></span>
        </Link>
        <div className="workspace-label">WORKSPACE</div>
        <div className="workspace-switch"><span className="workspace-avatar">N</span><span className="workspace-copy"><strong>Nox Console</strong><small>Developer workspace</small></span><span className="workspace-chevron">⌄</span></div>
        <nav className="side-nav" aria-label="Page navigation">
          <span className="nav-caption">PAGES</span>
          {navigation.map((item) => <Link key={item.href} className={item.href === (active === "keys" ? "/keys" : active === "models" ? "/models" : active === "playground" ? "/playground" : active === "usage" ? "/usage" : active === "upgrade" ? "/upgrade" : active === "documentation" ? "/documentation" : active === "status" ? "/status" : active === "chat" ? "/chat" : "/settings") ? "nav-link active" : "nav-link"} href={item.href}><span className="portal-nav-symbol">{item.symbol}</span><span>{item.label}</span>{item.href === (active === "keys" ? "/keys" : active === "models" ? "/models" : active === "playground" ? "/playground" : active === "usage" ? "/usage" : active === "upgrade" ? "/upgrade" : active === "documentation" ? "/documentation" : active === "status" ? "/status" : "/settings") && <span className="active-dot" />}</Link>)}
        </nav>
        <div className="sidebar-bottom">
          <div className="help-card"><div className="help-art"><span className="help-orb orb-a" /><span className="help-orb orb-b" /><span className="help-symbol">?</span></div><strong>Need a hand?</strong><p>Find guides or talk to the Nox support community.</p><a href="https://chat.whatsapp.com/JvIsngFNWwIEvacsMqKUzX?s=cl&p=a&iam=2" target="_blank" rel="noreferrer">CONTACT SUPPORT →</a></div>
          <div className="sidebar-footer"><span className="status-pip" /> Nox platform</div>
          <div className="sidebar-copyright">© 2026 Bmg, Inc.</div>
        </div>
      </aside>
      <label className="sidebar-backdrop" htmlFor="portal-sidebar-toggle" aria-label="Close navigation" />
    </>
  );
}

function ServiceMark({ logo }: { logo: string }) {
  const src = logo === "gemini" ? geminiLogo : logo === "starx" ? starXLogo : chatgptLogo;
  return <span className="service-logo portal-service-logo"><Image src={src} alt="" fill sizes="44px" /></span>;
}

function ComingSoon({ title, detail }: { title: string; detail: string }) {
  return <section className="portal-empty-state"><span className="portal-empty-icon">◌</span><span className="eyebrow">WORKSPACE MODULE</span><h2>{title}</h2><p>{detail}</p><span className="portal-state-tag">INTERFACE IN PREPARATION</span></section>;
}

function PageContent({ page }: { page: PageKey }) {
  if (page === "models") return <section className="portal-model-grid">{models.map((model, i) => <article className="service-card portal-model-card" key={model.name}><div className="service-card-head"><ServiceMark logo={model.logo} /><span className="service-number">0{i + 1} <i /></span></div><div className="service-group">{model.category}</div><h3>{model.name}</h3><p>{model.description}</p><div className="endpoint-line"><code>{model.endpoint}</code></div><Link className="service-open" href="/documentation">API reference <span>→</span></Link></article>)}</section>;

  if (page === "documentation") return <section className="portal-resource-grid"><a className="portal-resource-card" href="/docs.md"><span className="portal-resource-icon">▤</span><span className="eyebrow">COMPLETE REFERENCE</span><h2>API documentation</h2><p>Authentication, endpoints, request formats, response examples, and service-specific behavior.</p><strong>Open documentation ↗</strong></a><a className="portal-resource-card" href="/api/openapi.json"><span className="portal-resource-icon">{"{}"}</span><span className="eyebrow">MACHINE-READABLE</span><h2>OpenAPI schema</h2><p>Explore the published API specification for compatible developer tools.</p><strong>View OpenAPI schema ↗</strong></a><div className="portal-note"><strong>External requests</strong><p>Use a valid Nox API key in the Authorization Bearer header. Never expose secret keys in browser code or public repositories.</p></div></section>;

  if (page === "status") {
    const health = getHealthPayload();
    return <section className="portal-status-panel"><div className="portal-status-top"><span className="portal-status-indicator" /><div><span className="eyebrow">APPLICATION HEALTH</span><h2>{health.status === "online" ? "Nox application is online" : "Status unavailable"}</h2><p>Live response from <code>/api/health</code>.</p></div></div><div className="portal-status-grid"><div><span>APPLICATION</span><strong>{health.checks.application.toUpperCase()}</strong></div><div><span>SERVICE</span><strong>{health.shortName}</strong></div><div><span>OWNER</span><strong>{health.owner}</strong></div><div><span>LAST CHECK</span><strong>{new Date(health.timestamp).toLocaleString("en", { dateStyle: "medium", timeStyle: "short" })}</strong></div></div><p className="portal-note-text">This endpoint reports application health only. It does not confirm that every upstream model provider is available.</p><a className="portal-primary-link" href="/api/health">View raw health response ↗</a></section>;
  }

  if (page === "keys") return <ComingSoon title="API key management is not connected yet" detail="This page is prepared for secure key creation, naming, expiry, revocation, and deletion. No key records or controls are fabricated here." />;
  if (page === "playground") return <ComingSoon title="Playground interface is being prepared" detail="The test workspace will call Nox services through the approved internal test access flow. No sample request is sent from this page yet." />;
  if (page === "usage") return <ComingSoon title="Usage data is not connected yet" detail="Request counts, quota periods, rate-limit thresholds, and usage history will appear here after the account usage source is connected." />;
  if (page === "upgrade") return <ComingSoon title="Plan management is being prepared" detail="Plan names, prices, quotas, and upgrade actions must come from the platform's configured subscription rules. No prices or limits are invented on this page." />;
  return <ComingSoon title="Account settings are being prepared" detail="Profile, authentication, notification, appearance, and security settings will be connected to the account system before controls are enabled." />;
}

export default async function PortalPage({ params }: { params: Promise<{ page: string }> }) {
  const { page: slug } = await params;
  if (!(slug in pageInfo)) notFound();
  const page = slug as PageKey;
  const info = pageInfo[page];

  return <div className="nox-shell portal-shell">
    <PageSidebar active={page} />
    <main className="main-panel portal-main">
      <header className="topbar"><div className="topbar-leading"><label className="sidebar-open" htmlFor="portal-sidebar-toggle" aria-label="Open navigation"><span /><span /><span /></label><div className="breadcrumbs"><Link href="/">Workspace</Link><b>/</b><strong>{info.title}</strong></div></div><div className="topbar-actions"><span className="environment"><i /> PRODUCTION</span><span className="topbar-divider" /><span className="topbar-label">Nox API Platform</span><span className="user-avatar">N</span></div></header>
      <div className="page-content portal-content">
        <section className="welcome-row portal-welcome"><div><div className="eyebrow"><span className="eyebrow-line" /> {info.eyebrow}</div><h1>{info.title}</h1><p className="welcome-subtitle">{info.description}</p></div><span className="portal-page-mark">NOX / {String(navigation.findIndex((item) => item.href === "/" + page) + 2).padStart(2, "0")}</span></section>
        <PageContent page={page} />
        <footer className="portal-footer"><div className="footer-brand"><Image src={noxLogo} alt="Nox" width={30} height={30} /><span><strong>Nox</strong><small>NEXUS OF XPERIENCE</small></span></div><span>© 2026 Bmg, Inc.</span><Link href="/">Back to dashboard ↑</Link></footer>
      </div>
    </main>
  </div>;
}
