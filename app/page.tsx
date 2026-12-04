import Link from "next/link";
import { getHealthPayload } from "@/lib/services/health";

type IconName = "grid" | "book" | "activity" | "arrow" | "spark" | "layers" | "shield" | "message" | "image" | "eye" | "external" | "users" | "zap" | "code" | "check";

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
    users: "M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M20 21v-2a4 4 0 0 0-3-3.87 M16 3.13a4 4 0 0 1 0 7.75",
    zap: "m13 2-3 9h7l-6 11 2-9H6l7-11z",
    code: "m8 17-5-5 5-5 M16 7l5 5-5 5 M14 4l-4 16",
    check: "m5 12 4 4L19 6",
  };
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]} /></svg>;
}

const services = [
  { name: "GPT-6", group: "TEXT GENERATION", description: "Conversational responses with session continuity.", icon: "message" as const },
  { name: "GPTFree", group: "TEXT GENERATION", description: "Text generation with optional conversation history.", icon: "spark" as const },
  { name: "Gemini", group: "TEXT GENERATION", description: "Text responses with resumable sessions.", icon: "layers" as const },
  { name: "Star X", group: "IMAGE TOOLS", description: "Generate images and apply focused visual edits.", icon: "image" as const },
  { name: "Vision", group: "IMAGE UNDERSTANDING", description: "Analyze images and return a text response.", icon: "eye" as const },
];

export default function HomePage() {
  const health = getHealthPayload();
  const online = health.status === "online";

  return (
    <div className="nox-shell">
      <aside className="sidebar">
        <Link className="brand" href="/" aria-label="Nox home">
          <span className="brand-mark"><i /><i /><i /><i /></span>
          <span className="brand-copy"><strong>NOX</strong><small>NEXUS OF XPERIENCE</small></span>
        </Link>
        <div className="workspace-label">WORKSPACE</div>
        <div className="workspace-switch"><span className="workspace-avatar">N</span><span className="workspace-copy"><strong>Nox Console</strong><small>Developer workspace</small></span><span className="workspace-chevron">⌄</span></div>
        <nav className="side-nav" aria-label="Main navigation">
          <span className="nav-caption">OVERVIEW</span>
          <Link className="nav-link active" href="/"><Icon name="grid" /><span>Dashboard</span><span className="active-dot" /></Link>
          <Link className="nav-link" href="/docs.md"><Icon name="book" /><span>API reference</span></Link>
          <Link className="nav-link" href="/api/health"><Icon name="activity" /><span>System health</span></Link>
          <span className="nav-caption nav-caption-spaced">DEVELOPER</span>
          <Link className="nav-link" href="/api/openapi.json"><Icon name="code" /><span>OpenAPI schema</span><Icon name="external" size={13} /></Link>
        </nav>
        <div className="sidebar-bottom">
          <div className="help-card">
            <div className="help-art"><span className="help-orb orb-a" /><span className="help-orb orb-b" /><span className="help-symbol"><Icon name="message" size={19} /></span></div>
            <strong>Need a hand?</strong><p>Find guides or talk to the Nox support community.</p>
            <a href="https://chat.whatsapp.com/JvIsngFNWwIEvacsMqKUzX?s=cl&p=a&iam=2" target="_blank" rel="noreferrer">CONTACT SUPPORT <Icon name="arrow" size={13} /></a>
          </div>
          <div className="sidebar-footer"><span className={online ? "status-pip" : "status-pip offline"} />{online ? "All systems operational" : "Health check unavailable"}</div>
        </div>
      </aside>

      <main className="main-panel">
        <header className="topbar">
          <div className="breadcrumbs"><span>Workspace</span><b>/</b><strong>Dashboard</strong></div>
          <div className="topbar-actions"><span className="environment"><i /> LIVE ENVIRONMENT</span><Link className="topbar-docs" href="/docs.md">Documentation <Icon name="arrow" size={14} /></Link><span className="user-avatar">N</span></div>
        </header>
        <div className="page-content">
          <section className="welcome-row">
            <div><div className="eyebrow"><span className="eyebrow-line" /> NEXUS OF XPERIENCE</div><h1>Dashboard</h1><p className="welcome-subtitle">Your Nox workspace at a glance. Manage integrations and monitor platform availability.</p></div>
            <Link className="primary-button" href="/docs.md"><Icon name="code" size={15} /> Start integrating <Icon name="arrow" size={15} /></Link>
          </section>

          <section className="metric-grid" aria-label="Platform metrics">
            <article className="metric-card"><div className="metric-top"><span>GATEWAY STATUS</span><span className="metric-icon"><Icon name="activity" /></span></div><div className="metric-main">{online ? "Online" : "Unavailable"}<span className={online ? "metric-indicator" : "metric-indicator offline"} /></div><div className="metric-foot">{online ? "Health endpoint responding" : "Health endpoint did not report online"}</div></article>
            <article className="metric-card"><div className="metric-top"><span>AVAILABLE SERVICES</span><span className="metric-icon"><Icon name="layers" /></span></div><div className="metric-main">05</div><div className="metric-foot">Published service interfaces</div></article>
            <article className="metric-card"><div className="metric-top"><span>API VERSION</span><span className="metric-icon"><Icon name="shield" /></span></div><div className="metric-main">v1</div><div className="metric-foot">Unified API namespace</div></article>
            <article className="metric-card"><div className="metric-top"><span>AUTHENTICATION</span><span className="metric-icon"><Icon name="zap" /></span></div><div className="metric-main metric-auth">Bearer <span>API key</span></div><div className="metric-foot">Required for external requests</div></article>
          </section>

          <section className="feature-grid">
            <article className="feature-card welcome-feature">
              <div className="feature-copy"><div className="feature-kicker"><span /> YOUR DEVELOPER PLATFORM</div><h2>Build beyond<br /><em>the ordinary.</em></h2><p>One unified gateway for your AI integrations. Discover services, connect your application, and manage requests through the Nox API layer.</p><div className="hero-points"><span><Icon name="shield" size={13} /> Unified access</span><span><Icon name="zap" size={13} /> Developer ready</span></div><Link href="/docs.md" className="feature-link">Explore the platform <Icon name="arrow" size={15} /></Link></div>
              <div className="nox-visual" aria-hidden="true"><div className="visual-ring ring-one" /><div className="visual-ring ring-two" /><div className="visual-ring ring-three" /><div className="visual-core"><span className="core-mark"><i /><i /><i /><i /></span><b>NOX</b><small>ONE API LAYER</small></div><span className="visual-node visual-node-a"><Icon name="message" size={16} /></span><span className="visual-node visual-node-b"><Icon name="image" size={16} /></span><span className="visual-node visual-node-c"><Icon name="eye" size={16} /></span><span className="visual-node visual-node-d"><Icon name="layers" size={16} /></span><span className="visual-caption">ONE CONNECTED PLATFORM</span></div>
              <span className="feature-watermark">NOX / 01</span>
            </article>
            <article className="distribution-card">
              <div className="card-heading"><div><span className="eyebrow">SERVICE CATALOG</span><h3>Service mix</h3></div><span className="heading-icon"><Icon name="layers" /></span></div>
              <div className="mix-visual-row">
                <div className="mix-donut" role="img" aria-label="Service distribution: 3 text generation, 1 image tool, 1 image understanding"><div><strong>05</strong><span>SERVICES</span></div></div>
                <div className="mix-chart">
                  <div className="mix-row"><div><span><i className="legend-dot text-dot" />Text generation</span><b>03</b></div><span className="mix-track"><i className="mix-text" /></span></div>
                  <div className="mix-row"><div><span><i className="legend-dot image-dot" />Image tools</span><b>01</b></div><span className="mix-track"><i className="mix-image" /></span></div>
                  <div className="mix-row"><div><span><i className="legend-dot vision-dot" />Image understanding</span><b>01</b></div><span className="mix-track"><i className="mix-vision" /></span></div>
                </div>
              </div>
              <Link href="#services" className="card-action">Browse all services <Icon name="arrow" size={14} /></Link>
            </article>
          </section>

          <section className="section-heading" id="services"><div><div className="eyebrow">BUILT FOR YOUR WORKFLOW</div><h2>Available services</h2></div><Link className="text-link" href="/docs.md">View API documentation <Icon name="arrow" size={14} /></Link></section>
          <section className="services-grid">
            {services.map((service, index) => <Link className="service-card" href="/docs.md" key={service.name}><div className="service-card-head"><span className="service-icon"><Icon name={service.icon} size={18} /></span><span className="service-number">0{index + 1}</span></div><div className="service-group">{service.group}</div><h3>{service.name}</h3><p>{service.description}</p><span className="service-open">View API details <Icon name="arrow" size={14} /></span></Link>)}
          </section>

          <section className="bottom-grid">
            <article className="quickstart-panel"><div className="panel-heading"><span className="panel-icon"><Icon name="zap" /></span><div><span className="eyebrow">QUICK START</span><h3>Go from zero to first request</h3></div></div><div className="steps-row"><div className="step"><span>01</span><div><strong>Choose a service</strong><small>Review the available interfaces.</small></div></div><div className="step"><span>02</span><div><strong>Prepare your API key</strong><small>Keep credentials on your server.</small></div></div><div className="step"><span>03</span><div><strong>Send your request</strong><small>Follow the endpoint examples.</small></div></div></div><Link className="quickstart-link" href="/docs.md">Read the getting started guide <Icon name="arrow" size={14} /></Link></article>
            <article className="system-panel"><div className="card-heading"><div><span className="eyebrow">PLATFORM CHECK</span><h3>System health</h3></div><span className={online ? "health-icon" : "health-icon offline"}><Icon name={online ? "check" : "activity"} /></span></div><div className="health-state"><span className={online ? "health-dot" : "health-dot offline"} />{online ? "Gateway responding" : "Status not confirmed"}</div><p>Live response from the Nox health endpoint. Service availability is not inferred from this check.</p><div className="health-detail"><span>HEALTH ENDPOINT</span><code>/api/health</code></div><Link href="/api/health" className="card-action">View system response <Icon name="arrow" size={14} /></Link></article>
          </section>
          <footer className="page-footer"><span>© 2026 Bmg, Inc.</span><span>Built for developers <i /> Powered by Nox</span></footer>
        </div>
      </main>
    </div>
  );
}
