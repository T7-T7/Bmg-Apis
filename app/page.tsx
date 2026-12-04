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
  { name: "ChatGPT", subtitle: "Conversational AI", group: "TEXT GENERATION", description: "Session-based chat responses through the Nox gateway.", endpoint: "/api/v1/ai/chatgpt", logo: "chatgpt", tone: "chatgpt" },
  { name: "GPTFree", subtitle: "Text generation", group: "TEXT GENERATION", description: "Text responses with optional conversation history.", endpoint: "/api/v1/ai/gptfree", logo: "chatgpt", tone: "chatgpt" },
  { name: "Gemini", subtitle: "Multimodal AI", group: "TEXT GENERATION", description: "Text generation through the Gemini service interface.", endpoint: "/api/v1/ai/gemini", logo: "gemini", tone: "gemini" },
  { name: "Star X", subtitle: "Image generation & editing", group: "IMAGE TOOLS", description: "Generate images, edit scenes, change backgrounds, and improve lighting.", endpoint: "/api/v1/ai/star-x", logo: "starx", tone: "starx" },
  { name: "Vision", subtitle: "Image understanding", group: "IMAGE ANALYSIS", description: "Analyze submitted images and return a text result.", endpoint: "/api/v1/ai/image-analysis-tool", logo: "starx", tone: "vision" },
];

function ServiceLogo({ type }: { type: string }) {
  const src = type === "gemini" ? geminiLogo : type === "starx" ? starXLogo : chatgptLogo;
  return <span className={`service-logo service-logo-${type}`}><Image src={src} alt="" fill sizes="42px" /></span>;
}

export default function HomePage() {
  const health = getHealthPayload();
  const online = health.status === "online";

  return (
    <div className="nox-shell">
      <input className="sidebar-toggle" type="checkbox" id="mobile-sidebar-toggle" aria-label="Toggle navigation" />
      <aside className="sidebar">
        <label className="sidebar-close" htmlFor="mobile-sidebar-toggle" aria-label="Close navigation">×</label>
        <Link className="brand" href="/" aria-label="Nox dashboard">
          <Image src={noxLogo} alt="Nox" width={105} height={42} priority />
          <span className="brand-name">Nox<small>API PLATFORM</small></span>
        </Link>
        <div className="workspace-label">WORKSPACE</div>
        <div className="workspace-switch"><span className="workspace-avatar">N</span><span className="workspace-copy"><strong>Nox Console</strong><small>Developer workspace</small></span><span className="workspace-chevron">⌄</span></div>
        <nav className="side-nav" aria-label="التنقل بين الصفحات">
          <span className="nav-caption">PAGES</span>
          <Link className="nav-link active" href="/"><Icon name="grid" /><span>Dashboard</span><span className="active-dot" /></Link>
          <Link className="nav-link" href="/keys"><Icon name="shield" /><span>API keys</span></Link>
          <Link className="nav-link" href="/models"><Icon name="layers" /><span>Models &amp; services</span></Link>
          <Link className="nav-link" href="/playground"><Icon name="terminal" /><span>Playground</span></Link>
          <Link className="nav-link" href="/usage"><Icon name="activity" /><span>Usage &amp; limits</span></Link>
          <Link className="nav-link" href="/upgrade"><Icon name="zap" /><span>Plans &amp; upgrade</span></Link>
          <Link className="nav-link" href="/documentation"><Icon name="book" /><span>Documentation</span></Link>
          <Link className="nav-link" href="/status"><Icon name="check" /><span>System status</span></Link>
          <Link className="nav-link" href="/settings"><Icon name="lock" /><span>Settings</span></Link>
          <Link className="nav-link" href="/chat"><Icon name="message" /><span>Nox chat</span></Link>
        </nav>
        <div className="sidebar-bottom">
          <div className="help-card">
            <div className="help-art"><span className="help-orb orb-a" /><span className="help-orb orb-b" /><span className="help-symbol"><Icon name="message" size={19} /></span></div>
            <strong>Need a hand?</strong><p>Find guides or talk to the Nox support community.</p>
            <a href="https://chat.whatsapp.com/JvIsngFNWwIEvacsMqKUzX?s=cl&p=a&iam=2" target="_blank" rel="noreferrer">CONTACT SUPPORT <Icon name="arrow" size={13} /></a>
          </div>
          <div className="sidebar-footer"><span className={online ? "status-pip" : "status-pip offline"} />{online ? "All systems operational" : "Health check unavailable"}</div>
          <div className="sidebar-copyright">© 2026 Bmg, Inc.</div>
        </div>
      </aside>
      <label className="sidebar-backdrop" htmlFor="mobile-sidebar-toggle" aria-label="Close navigation" />

      <main className="main-panel">
        <header className="topbar">
          <div className="topbar-leading">
            <label className="sidebar-open" htmlFor="mobile-sidebar-toggle" aria-label="Open navigation"><span /><span /><span /></label>
            <div className="breadcrumbs"><span>Workspace</span><b>/</b><strong>Dashboard overview</strong></div>
          </div>
          <div className="topbar-actions"><span className="environment"><i /> PRODUCTION</span><span className="topbar-divider" /><span className="topbar-label">Nox API Platform</span><Link href="/login" className="user-avatar" aria-label="تسجيل الدخول">د</Link></div>
        </header>

        <div className="page-content">
          <section className="welcome-row">
            <div><div className="eyebrow"><span className="eyebrow-line" /> NEXUS OF XPERIENCE</div><h1>Workspace overview</h1><p className="welcome-subtitle">A unified view of your API services, request flow, and platform status.</p></div>
            <div className="welcome-meta"><span className="meta-live"><i /> LIVE GATEWAY</span><span>API VERSION <b>v1</b></span></div>
          </section>

          <section className="metric-grid" aria-label="Platform overview">
            <article className="metric-card metric-status"><div className="metric-top"><span>GATEWAY STATUS</span><span className="metric-icon"><Icon name="activity" /></span></div><div className="metric-main">{online ? "Operational" : "Unconfirmed"}<span className={online ? "metric-indicator" : "metric-indicator offline"} /></div><div className="metric-foot">{online ? "Health endpoint is responding" : "Health endpoint did not report online"}</div></article>
            <article className="metric-card"><div className="metric-top"><span>AVAILABLE SERVICES</span><span className="metric-icon"><Icon name="layers" /></span></div><div className="metric-main">05</div><div className="metric-foot">Published API service interfaces</div></article>
            <article className="metric-card"><div className="metric-top"><span>API NAMESPACE</span><span className="metric-icon"><Icon name="code" /></span></div><div className="metric-main">v1</div><div className="metric-foot">Unified endpoint namespace</div></article>
            <article className="metric-card"><div className="metric-top"><span>REQUEST AUTH</span><span className="metric-icon"><Icon name="lock" /></span></div><div className="metric-main metric-auth">Bearer <span>API Key</span></div><div className="metric-foot">For external API requests</div></article>
          </section>

          <section className="feature-grid">
            <article className="feature-card welcome-feature">
              <div className="feature-copy"><div className="feature-kicker"><span /> ONE GATEWAY · MULTIPLE CAPABILITIES</div><h2>Your services.<br /><em>One Nox gateway.</em></h2><p>Connect your application to the Nox API layer. Authentication, access control, usage limits, and request orchestration are managed through one consistent interface.</p><div className="hero-points"><span><Icon name="shield" size={14} /> Managed authorization</span><span><Icon name="zap" size={14} /> Unified requests</span></div><Link href="/documentation" className="feature-link">Explore API documentation <Icon name="arrow" size={15} /></Link></div>
              <div className="nox-visual" aria-hidden="true"><div className="visual-ring ring-one" /><div className="visual-ring ring-two" /><div className="visual-ring ring-three" /><div className="visual-core"><span className="core-mark"><i /><i /><i /><i /></span><b>NOX</b><small>API GATEWAY</small></div><span className="visual-node visual-node-a"><Icon name="message" size={16} /></span><span className="visual-node visual-node-b"><Icon name="image" size={16} /></span><span className="visual-node visual-node-c"><Icon name="eye" size={16} /></span><span className="visual-node visual-node-d"><Icon name="layers" size={16} /></span><span className="visual-caption">ONE CONNECTED PLATFORM</span></div>
              <span className="feature-watermark">NOX / 01</span>
            </article>
            <article className="distribution-card">
              <div className="card-heading"><div><span className="eyebrow">SERVICE CATALOG</span><h3>Service composition</h3></div><span className="heading-icon"><Icon name="layers" /></span></div>
              <div className="mix-visual-row">
                <div className="mix-donut" role="img" aria-label="Five available service interfaces"><div><strong>05</strong><span>ENDPOINTS</span></div></div>
                <div className="mix-chart">
                  <div className="mix-row"><div><span><i className="legend-dot text-dot" />Text services</span><b>03</b></div><span className="mix-track"><i className="mix-text" /></span></div>
                  <div className="mix-row"><div><span><i className="legend-dot image-dot" />Image generation</span><b>01</b></div><span className="mix-track"><i className="mix-image" /></span></div>
                  <div className="mix-row"><div><span><i className="legend-dot vision-dot" />Image analysis</span><b>01</b></div><span className="mix-track"><i className="mix-vision" /></span></div>
                </div>
              </div>
              <a href="/models" className="card-action">Explore service catalog <Icon name="arrow" size={14} /></a>
            </article>
          </section>

          <section className="section-heading" id="services"><div><div className="eyebrow">AVAILABLE THROUGH NOX</div><h2>Service catalog</h2><p>Each service is exposed through its own documented Nox endpoint.</p></div><Link className="text-link" href="/documentation">Full API reference <Icon name="arrow" size={14} /></Link></section>
          <section className="services-grid">
            {services.map((service, index) => <article className="service-card" key={service.name}>
              <div className="service-card-head"><ServiceLogo type={service.logo} /><span className="service-number">0{index + 1} <i /></span></div>
              <div className="service-group">{service.group}</div><h3>{service.name}</h3><div className="service-subtitle">{service.subtitle}</div><p>{service.description}</p>
              <div className="endpoint-line"><code>{service.endpoint}</code></div>
              <Link className="service-open" href="/documentation">API reference <Icon name="arrow" size={14} /></Link>
            </article>)}
          </section>

          <section className="section-heading flow-heading" id="request-flow"><div><div className="eyebrow">HOW THE PLATFORM WORKS</div><h2>One request. A managed lifecycle.</h2><p>Every external request passes through the Nox gateway before service execution.</p></div></section>
          <section className="request-flow" aria-label="Nox request lifecycle">
            <div className="flow-step"><span className="flow-icon"><Icon name="terminal" size={20} /></span><small>01 · CLIENT</small><strong>Your application</strong><p>Sends a request to a Nox endpoint.</p></div>
            <span className="flow-connector"><i /></span>
            <div className="flow-step flow-step-active"><span className="flow-icon"><Icon name="route" size={20} /></span><small>02 · GATEWAY</small><strong>Nox API layer</strong><p>Receives and routes the incoming request.</p></div>
            <span className="flow-connector"><i /></span>
            <div className="flow-step"><span className="flow-icon"><Icon name="shield" size={20} /></span><small>03 · CONTROL</small><strong>Access &amp; usage</strong><p>Applies authorization and usage controls.</p></div>
            <span className="flow-connector"><i /></span>
            <div className="flow-step"><span className="flow-icon"><Icon name="cpu" size={20} /></span><small>04 · EXECUTION</small><strong>Service runtime</strong><p>Coordinates execution and returns the result.</p></div>
          </section>

          <section className="bottom-grid">
            <article className="quickstart-panel"><div className="panel-heading"><span className="panel-icon"><Icon name="zap" /></span><div><span className="eyebrow">INTEGRATION GUIDE</span><h3>Connect your application to Nox</h3></div></div><div className="steps-row"><div className="step"><span>01</span><div><strong>Select an endpoint</strong><small>Choose the service that fits your use case.</small></div></div><div className="step"><span>02</span><div><strong>Authorize the request</strong><small>Use a valid Nox API key on external calls.</small></div></div><div className="step"><span>03</span><div><strong>Read the response</strong><small>Follow the request and response schema.</small></div></div></div><Link className="quickstart-link" href="/documentation">Open developer documentation <Icon name="arrow" size={14} /></Link></article>
            <article className="system-panel"><div className="card-heading"><div><span className="eyebrow">PLATFORM CHECK</span><h3>System health</h3></div><span className={online ? "health-icon" : "health-icon offline"}><Icon name={online ? "check" : "activity"} /></span></div><div className="health-state"><span className={online ? "health-dot" : "health-dot offline"} />{online ? "Gateway responding" : "Status not confirmed"}</div><p>Current response from the Nox health endpoint. This check does not imply that every upstream service is available.</p><div className="health-detail"><span>HEALTH ENDPOINT</span><code>/api/health</code></div><Link href="/api/health" className="card-action">Inspect health response <Icon name="arrow" size={14} /></Link></article>
          </section>
          <footer className="page-footer">
            <div className="footer-main">
              <div className="footer-brand">
                <Image src={noxLogo} alt="Nox" width={38} height={38} />
                <span><strong>Nox</strong><small>NEXUS OF XPERIENCE</small><small>One gateway. Multiple capabilities.</small></span>
              </div>
              <p className="footer-description">A unified API gateway for service access, request authorization, usage controls, and execution orchestration.</p>
              <a className="footer-support" href="https://chat.whatsapp.com/JvIsngFNWwIEvacsMqKUzX?s=cl&p=a&iam=2" target="_blank" rel="noreferrer"><Icon name="message" size={14} /> Contact support <Icon name="arrow" size={13} /></a>
            </div>
            <div className="footer-column"><h4>PLATFORM</h4><a href="#">Overview</a><a href="#services">Service catalog</a><a href="#request-flow">Request lifecycle</a><a href="/api/health">System health</a></div>
            <div className="footer-column"><h4>DEVELOPERS</h4><a href="/documentation">API documentation</a><a href="/api/openapi.json">OpenAPI schema</a><a href="#services">Available endpoints</a></div>
            <div className="footer-column"><h4>NOTES</h4><span>External requests require a valid Nox API key.</span><span>Service availability may depend on upstream providers.</span><span>Check the health endpoint for current gateway status.</span></div>
            <div className="footer-bottom"><span>© 2026 Bmg, Inc. All rights reserved.</span><span>NEXUS OF XPERIENCE <i /> NOX API PLATFORM</span></div>
          </footer>
        </div>
      </main>
    </div>
  );
}
