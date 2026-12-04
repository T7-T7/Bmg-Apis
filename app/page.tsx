const capabilities = [
  {
    number: "01",
    label: "TEXT & CONVERSATION",
    title: "AI conversations",
    description:
      "Connect your application to conversational AI through the NOX API layer.",
    services: ["GPT-6", "Gemini", "GPTFree"],
    mark: "Aa",
  },
  {
    number: "02",
    label: "IMAGE UNDERSTANDING",
    title: "Image analysis",
    description:
      "Send an image for analysis and receive a structured response through one endpoint.",
    services: ["Vision"],
    mark: "◫",
  },
  {
    number: "03",
    label: "IMAGE CREATION",
    title: "Image tools",
    description:
      "Generate images or transform scenes, backgrounds and lighting with Star X.",
    services: ["Star X"],
    mark: "✳",
  },
];

const steps = [
  ["Connect", "Use the documented NOX endpoint from your server."],
  ["Authenticate", "Send your NOX API key with each external request."],
  ["Build", "Handle the response and keep creating your product."],
];

function NoxMark() {
  return (
    <span className="nox-mark" aria-hidden="true">
      <svg viewBox="0 0 36 36" fill="none">
        <path d="M18 2.8 33 11.4v13.2L18 33.2 3 24.6V11.4L18 2.8Z" />
        <path d="M10 15.8v8.4l8 4.6 8-4.6v-8.4l-8-4.6-8 4.6Z" />
        <path d="m3.5 11.7 14.5 8.4 14.5-8.4M18 20.1v12.5" />
      </svg>
    </span>
  );
}

function Arrow() {
  return <span className="arrow" aria-hidden="true">↗</span>;
}

export default function HomePage() {
  return (
    <main>
      <div className="topline">
        <span className="topline-mark">N / X</span>
        <span>API INFRASTRUCTURE FOR BUILDERS</span>
        <span className="topline-right">NEXUS OF XPERIENCE <i /></span>
      </div>

      <header className="header">
        <a className="brand" href="/" aria-label="NOX APIS home">
          <NoxMark />
          <span>NOX<span className="brand-small">APIS</span></span>
        </a>
        <nav className="nav" aria-label="Main navigation">
          <a href="#services">Services</a>
          <a href="#how-it-works">How it works</a>
          <a href="/docs.md">Documentation</a>
        </nav>
        <a className="header-cta" href="/api/openapi.json">Explore API <Arrow /></a>
      </header>

      <section className="hero">
        <div className="hero-left">
          <div className="kicker"><span className="kicker-line" /> A SINGLE API LAYER</div>
          <h1>Build beyond<br />the <em>integration.</em></h1>
          <p className="hero-lead">
            Your product should move fast. NOX gives developers one managed
            gateway for AI services, with access and usage handled in one place.
          </p>
          <div className="hero-actions">
            <a className="button button-main" href="/docs.md">Read the docs <Arrow /></a>
            <a className="button button-secondary" href="#services">Discover services <span>↓</span></a>
          </div>
          <div className="hero-meta">
            <span><i /> BUILT FOR DEVELOPERS</span>
            <span>NOX / 001</span>
          </div>
        </div>

        <div className="product-stage">
          <div className="stage-heading">
            <span>THE NOX GATEWAY</span>
            <span className="stage-version">PLATFORM OVERVIEW / 01</span>
          </div>
          <div className="gateway-window">
            <div className="window-bar">
              <div className="window-dots"><i /><i /><i /></div>
              <span>api.nox.bmg-inc.web.id</span>
              <span className="window-lock">TLS / HTTPS</span>
            </div>
            <div className="window-content">
              <div className="console-label">REQUEST FLOW <span>ILLUSTRATIVE</span></div>
              <div className="request-box">
                <div className="request-method">POST</div>
                <div className="request-path">/api/v1/ai/chatgpt</div>
                <div className="request-arrow">↗</div>
              </div>
              <div className="flow-connector"><span /></div>
              <div className="gateway-box">
                <div className="gateway-icon"><NoxMark /></div>
                <div><strong>NOX Gateway</strong><small>AUTHENTICATE · ROUTE · TRACK</small></div>
                <span className="gateway-chip">CORE</span>
              </div>
              <div className="flow-connector"><span /></div>
              <div className="response-grid">
                <div><small>ACCESS</small><strong>Managed</strong></div>
                <div><small>USAGE</small><strong>Tracked</strong></div>
                <div><small>RESPONSE</small><strong>Returned</strong></div>
              </div>
              <div className="window-bottom"><span><i /> REQUEST LIFECYCLE</span><span>CLIENT → NOX → SERVICE</span></div>
            </div>
          </div>
          <div className="stage-foot"><span>ONE GATEWAY</span><span>DIFFERENT CAPABILITIES</span><span>YOUR PRODUCT</span></div>
          <div className="stage-index">NX—2026</div>
        </div>
      </section>

      <div className="ticker" aria-label="Platform features">
        <span>ONE GATEWAY</span><b>✳</b><span>MANAGED ACCESS</span><b>✳</b><span>USAGE VISIBILITY</span><b>✳</b><span>BUILT FOR DEVELOPERS</span><b>✳</b><span>ONE GATEWAY</span>
      </div>

      <section className="services section" id="services">
        <div className="section-top">
          <div>
            <div className="section-label">01 / WHAT YOU CAN BUILD WITH</div>
            <h2>One platform.<br /><span>Useful capabilities.</span></h2>
          </div>
          <p>Access the services exposed by NOX through documented endpoints. Your application integrates with NOX — not with each underlying provider.</p>
        </div>
        <div className="capability-list">
          {capabilities.map((item) => (
            <article className="capability-card" key={item.number}>
              <div className="capability-top"><span>{item.number} / {item.label}</span><span className="capability-mark">{item.mark}</span></div>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
              <div className="service-tags">
                {item.services.map((service) => <span key={service}>{service}</span>)}
              </div>
              <div className="capability-bottom"><span>NOX API</span><span>↗</span></div>
            </article>
          ))}
        </div>
        <p className="section-footnote">Exact request fields, limits and response formats are defined in the API documentation.</p>
      </section>

      <section className="how section" id="how-it-works">
        <div className="how-heading">
          <div className="section-label">02 / THE WORKFLOW</div>
          <h2>From request<br />to <span>result.</span></h2>
        </div>
        <div className="steps">
          {steps.map(([title, description], index) => (
            <article className="step" key={title}>
              <span className="step-number">0{index + 1}</span>
              <div className="step-rule" />
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="developer section">
        <div className="developer-copy">
          <div className="section-label">03 / START BUILDING</div>
          <h2>Your next<br />integration starts <span>here.</span></h2>
          <p>Explore the API reference for supported endpoints, request formats, authentication and response details.</p>
          <a className="button button-main" href="/docs.md">Open documentation <Arrow /></a>
        </div>
        <div className="code-card">
          <div className="code-header"><span>REQUEST EXAMPLE</span><span>JSON / HTTP</span></div>
          <div className="code-content">
            <div><i>01</i><b className="method">POST</b> <span>/api/v1/ai/chatgpt</span></div>
            <div><i>02</i><b className="muted">Authorization:</b> Bearer <b className="secret">YOUR_NOX_API_KEY</b></div>
            <div><i>03</i></div>
            <div><i>04</i><span className="brace">{'{'}</span></div>
            <div><i>05</i><span className="indent"><b className="property">"message"</b>: <b className="string">"Hello, NOX."</b>,</span></div>
            <div><i>06</i><span className="indent"><b className="property">"model"</b>: <b className="string">"GPT-6"</b></span></div>
            <div><i>07</i><span className="brace">{'}'}</span></div>
          </div>
          <div className="code-footer"><span>EXAMPLE ONLY — USE YOUR SERVER-SIDE KEY</span><a href="/api/openapi.json">OPENAPI <Arrow /></a></div>
        </div>
      </section>

      <section className="closing">
        <div className="closing-rule" />
        <div className="closing-label">NEXUS OF XPERIENCE / NOX APIS</div>
        <h2>Make the next thing<br /><span>happen.</span></h2>
        <a className="button button-main" href="/docs.md">Start with the documentation <Arrow /></a>
      </section>

      <footer className="footer">
        <a className="brand" href="/"><NoxMark /><span>NOX<span className="brand-small">APIS</span></span></a>
        <span className="copyright">© 2026 Bmg, Inc.</span>
        <div className="footer-links"><a href="/docs.md">Documentation</a><a href="/api/openapi.json">API specification</a></div>
        <span className="footer-end">NEXUS OF XPERIENCE</span>
      </footer>
    </main>
  );
}
