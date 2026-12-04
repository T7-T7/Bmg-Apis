import Link from "next/link";
import { getHealthPayload } from "@/lib/services/health";

type IconName = "grid" | "book" | "activity" | "arrow" | "spark" | "layers" | "shield" | "message" | "image" | "eye" | "external";

function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, string> = {
    grid: "M3 3h7v7H3z M14 3h7v7h-7z M14 14h7v7h-7z M3 14h7v7H3z",
    book: "M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21z M4 5.5v15 M8 7h8 M8 11h8",
    activity: "M3 12h4l3-8 4 16 3-8h4",
    arrow: "M5 12h14 M13 6l6 6-6 6",
    spark: "m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15z",
    layers: "m12 3 9 5-9 5-9-5 9-5z M3 12l9 5 9-5 M3 16l9 5 9-5",
    shield: "M12 3 20 6v5c0 5-3.4 8.5-8 10-4.6-1.5-8-5-8-10V6z M9 12l2 2 4-4",
    message: "M4 5h16v11H9l-5 4z M8 9h8 M8 12h5",
    image: "M4 4h16v16H4z M4 15l5-5 4 4 3-3 4 4 M15 8h.01",
    eye: "M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12z M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z",
    external: "M14 4h6v6 M20 4l-9 9 M18 13v6H5V6h6",
  };

  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[name]} />
    </svg>
  );
}

const services = [
  { name: "GPT-6", group: "Text generation", description: "Conversational responses with session continuity.", icon: "message" as const, tone: "lime" },
  { name: "GPTFree", group: "Text generation", description: "Text generation with optional conversation history.", icon: "spark" as const, tone: "neutral" },
  { name: "Gemini", group: "Text generation", description: "Text responses with resumable sessions.", icon: "layers" as const, tone: "neutral" },
  { name: "Star X", group: "Image tools", description: "Generate images and apply focused visual edits.", icon: "image" as const, tone: "neutral" },
  { name: "Vision", group: "Image understanding", description: "Analyze images and return a text response.", icon: "eye" as const, tone: "neutral" },
];

export default function HomePage() {
  const health = getHealthPayload();

  return (
    <div className="nox-shell">
      <aside className="sidebar">
        <Link className="brand" href="/" aria-label="Nox home">
          <span className="brand-mark"><i /><i /><i /><i /></span>
          <span className="brand-copy"><strong>NOX</strong><small>API PLATFORM</small></span>
        </Link>

        <div className="workspace-label">WORKSPACE</div>
        <div className="workspace-switch">
          <span className="workspace-avatar">N</span>
          <span><strong>Nox Console</strong><small>Developer workspace</small></span>
          <span className="workspace-chevron">⌄</span>
        </div>

        <nav className="side-nav" aria-label="Main navigation">
          <span className="nav-caption">GENERAL</span>
          <Link className="nav-link active" href="/"><Icon name="grid" /><span>Overview</span><span className="active-dot" /></Link>
          <Link className="nav-link" href="/docs.md"><Icon name="book" /><span>API reference</span></Link>
          <Link className="nav-link" href="/api/health"><Icon name="activity" /><span>System health</span><Icon name="external" size={14} /></Link>
        </nav>

        <div className="sidebar-bottom">
          <div className="help-card">
            <span className="help-icon"><Icon name="message" size={17} /></span>
            <strong>Need a hand?</strong>
            <p>Get help from the Nox support community.</p>
            <a href="https://chat.whatsapp.com/JvIsngFNWwIEvacsMqKUzX?s=cl&p=a&iam=2" target="_blank" rel="noreferrer">Contact support <Icon name="arrow" size={14} /></a>
          </div>
          <div className="sidebar-footer"><span className="status-pip" /> Platform operational</div>
        </div>
      </aside>

      <main className="main-panel">
        <header className="topbar">
          <div className="breadcrumbs"><span>Workspace</span><b>/</b><strong>Overview</strong></div>
          <div className="topbar-actions">
            <span className="environment"><i /> PRODUCTION</span>
            <Link className="topbar-docs" href="/docs.md">Documentation <Icon name="arrow" size={15} /></Link>
            <span className="user-avatar">N</span>
          </div>
        </header>

        <div className="page-content">
          <section className="welcome-row">
            <div>
              <div className="eyebrow"><span className="eyebrow-line" /> DEVELOPER WORKSPACE</div>
              <h1>Overview<span>.</span></h1>
              <p className="welcome-subtitle">Your services, gateway status, and developer resources — all in one place.</p>
            </div>
            <Link className="primary-button" href="/docs.md">Explore API reference <Icon name="arrow" size={16} /></Link>
          </section>

          <section className="hero-panel">
            <div className="hero-content">
              <div className="hero-kicker"><span className="hero-kicker-dot" /> NEXUS OF XPERIENCE</div>
              <h2>One gateway.<br /><span>More possibilities.</span></h2>
              <p>Build with a unified API layer. Nox handles access, authorization, usage controls, and service orchestration.</p>
              <Link className="hero-link" href="/docs.md">Get started <Icon name="arrow" size={16} /></Link>
            </div>
            <div className="hero-visual" aria-hidden="true">
              <div className="orbit orbit-one" />
              <div className="orbit orbit-two" />
              <div className="orbit orbit-three" />
              <div className="core-node"><span className="core-grid"><i /><i /><i /><i /></span><b>NOX</b><small>GATEWAY</small></div>
              <span className="orbit-node node-a"><Icon name="message" size={17} /></span>
              <span className="orbit-node node-b"><Icon name="image" size={17} /></span>
              <span className="orbit-node node-c"><Icon name="eye" size={17} /></span>
              <span className="orbit-node node-d"><Icon name="layers" size={17} /></span>
              <div className="visual-caption">ONE CONNECTED PLATFORM</div>
            </div>
            <div className="hero-index">01 <span>/</span> 03</div>
          </section>

          <section className="overview-grid" aria-label="Platform overview">
            <article className="overview-card status-card">
              <div className="card-topline"><span>GATEWAY STATUS</span><span className="card-icon"><Icon name="activity" /></span></div>
              <div className="status-value"><span className="large-status-dot" />{health.status === "online" ? "Online" : "Unavailable"}</div>
              <p>Application health check</p>
              <a href="/api/health" className="subtle-link">View health response <Icon name="arrow" size={14} /></a>
            </article>
            <article className="overview-card">
              <div className="card-topline"><span>AVAILABLE SERVICES</span><span className="card-icon"><Icon name="layers" /></span></div>
              <div className="metric-value">05</div>
              <p>Published service interfaces</p>
              <a href="#services" className="subtle-link">Browse services <Icon name="arrow" size={14} /></a>
            </article>
            <article className="overview-card">
              <div className="card-topline"><span>API VERSION</span><span className="card-icon"><Icon name="shield" /></span></div>
              <div className="metric-value">v1</div>
              <p>Unified API namespace</p>
              <Link href="/api/openapi.json" className="subtle-link">Open OpenAPI schema <Icon name="arrow" size={14} /></Link>
            </article>
            <article className="overview-card">
              <div className="card-topline"><span>AUTHENTICATION</span><span className="card-icon"><Icon name="shield" /></span></div>
              <div className="auth-value">Bearer <span>API key</span></div>
              <p>For external API requests</p>
              <Link href="/docs.md" className="subtle-link">Read authentication guide <Icon name="arrow" size={14} /></Link>
            </article>
          </section>

          <section className="section-heading" id="services">
            <div><div className="eyebrow">YOUR TOOLKIT</div><h2>Services <span>at a glance</span></h2></div>
            <Link className="text-link" href="/docs.md">View all documentation <Icon name="arrow" size={15} /></Link>
          </section>

          <section className="services-grid">
            {services.map((service, index) => (
              <Link className="service-card" href="/docs.md" key={service.name}>
                <div className="service-card-head">
                  <span className={`service-icon ${service.tone}`}><Icon name={service.icon} size={19} /></span>
                  <span className="service-number">0{index + 1}</span>
                </div>
                <div className="service-group">{service.group}</div>
                <h3>{service.name}</h3>
                <p>{service.description}</p>
                <span className="service-open">Explore service <Icon name="arrow" size={15} /></span>
              </Link>
            ))}
          </section>

          <section className="bottom-grid">
            <article className="quickstart-panel">
              <div className="panel-heading"><span className="panel-icon"><Icon name="spark" /></span><div><h3>Start building with Nox</h3><p>Three steps to your first integration.</p></div></div>
              <div className="steps-row">
                <div className="step"><span>01</span><div><strong>Review the API</strong><small>Choose the service you need.</small></div></div>
                <div className="step"><span>02</span><div><strong>Prepare your key</strong><small>Keep credentials on your server.</small></div></div>
                <div className="step"><span>03</span><div><strong>Send your request</strong><small>Use the Nox API reference.</small></div></div>
              </div>
              <Link className="quickstart-link" href="/docs.md">Read the getting started guide <Icon name="arrow" size={15} /></Link>
            </article>
            <article className="resources-panel">
              <div className="eyebrow">DEVELOPER RESOURCES</div>
              <h3>Everything you need<br />to integrate.</h3>
              <Link href="/docs.md" className="resource-link"><span className="resource-icon"><Icon name="book" /></span><span><strong>API documentation</strong><small>Guides, parameters, and examples</small></span><Icon name="arrow" size={15} /></Link>
              <Link href="/api/openapi.json" className="resource-link"><span className="resource-icon"><Icon name="layers" /></span><span><strong>OpenAPI specification</strong><small>Machine-readable API schema</small></span><Icon name="arrow" size={15} /></Link>
            </article>
          </section>

          <footer className="page-footer"><span>© 2026 Bmg, Inc.</span><span>Built for developers <i /> Powered by Nox</span></footer>
        </div>
      </main>
    </div>
  );
}
