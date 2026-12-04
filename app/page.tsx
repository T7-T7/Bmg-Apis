const services = [
  {
    number: "01",
    name: "ChatGPT",
    category: "CONVERSATIONAL AI",
    description: "Build conversational experiences through a single, consistent API request.",
    symbol: "✳",
  },
  {
    number: "02",
    name: "Gemini",
    category: "MULTIMODAL AI",
    description: "Connect your applications to capable AI workflows through the NOX gateway.",
    symbol: "◈",
  },
  {
    number: "03",
    name: "Star X",
    category: "IMAGE INTELLIGENCE",
    description: "Create and transform visual content with image-focused capabilities.",
    symbol: "✧",
  },
];

const capabilities = [
  ["One integration", "A unified gateway that keeps the integration surface clear."],
  ["Managed access", "API keys, authorization and service scopes in one place."],
  ["Usage visibility", "Understand request activity and monitor your consumption."],
];

function Mark() {
  return (
    <span className="brand-mark" aria-hidden="true">
      <svg viewBox="0 0 40 40" fill="none">
        <path d="M20 3.5 36 12.7v14.6L20 36.5 4 27.3V12.7L20 3.5Z" />
        <path d="m4.8 12.9 15.2 8.8 15.2-8.8M20 21.7v14" />
        <path d="m12.2 8 15.6 9v9.1l-7.8 4.5-7.8-4.5v-9.1L27.8 8" />
        <circle cx="20" cy="21.7" r="2.2" />
      </svg>
    </span>
  );
}

function ArrowUpRight() {
  return <span aria-hidden="true" className="arrow-up">↗</span>;
}

export default function HomePage() {
  return (
    <main>
      <div className="announcement">
        <span className="announcement-dot" />
        <span>THE DEVELOPER GATEWAY</span>
        <span className="announcement-divider">/</span>
        <span className="announcement-muted">Built for products that move forward</span>
      </div>

      <header className="site-header">
        <a className="brand" href="#" aria-label="NOX APIS home">
          <Mark />
          <span className="brand-word">NOX<span>APIS</span></span>
        </a>
        <nav className="main-nav" aria-label="Main navigation">
          <a href="#platform">Platform</a>
          <a href="#services">Services</a>
          <a href="#developers">Developers</a>
        </nav>
        <div className="header-actions">
          <a className="header-docs" href="/docs.md">Documentation <ArrowUpRight /></a>
          <a className="button button-small button-light" href="/api/openapi.json">Explore API <ArrowUpRight /></a>
        </div>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><span /> NEXUS OF XPERIENCE</div>
          <h1>One gateway.<br /><span>More possibilities.</span></h1>
          <p className="hero-description">
            The API gateway built to simplify how your product connects to AI.
            One integration layer for access, requests and usage — without
            adding provider complexity to your application.
          </p>
          <div className="hero-actions">
            <a className="button button-primary" href="/docs.md">Start building <ArrowUpRight /></a>
            <a className="button button-quiet" href="#platform">Explore the platform <span>↓</span></a>
          </div>
          <div className="hero-footnote">
            <span className="live-dot" /> A clearer way to build with APIs
          </div>
        </div>

        <div className="hero-visual" aria-label="Abstract NOX network illustration">
          <div className="visual-topline"><span>NOX / NETWORK</span><span>01 — 03</span></div>
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
          <div className="orbit orbit-three" />
          <div className="orbit-core">
            <Mark />
            <span>NOX</span>
            <small>GATEWAY</small>
          </div>
          <div className="orbit-node node-top"><i />AI SERVICES</div>
          <div className="orbit-node node-right"><i />API ACCESS</div>
          <div className="orbit-node node-bottom"><i />YOUR PRODUCT</div>
          <div className="visual-coordinate">52° 31' N<br />13° 24' E</div>
          <div className="visual-index">NX—001</div>
        </div>
        <div className="hero-scroll"><span /> SCROLL TO EXPLORE</div>
      </section>

      <section className="trust-strip" aria-label="Platform principles">
        <span>DESIGNED FOR DEVELOPERS</span>
        <div><i /> UNIFIED ACCESS</div>
        <div><i /> CONTROLLED USAGE</div>
        <div><i /> CLEAR INTEGRATION</div>
      </section>

      <section className="section platform-section" id="platform">
        <div className="section-heading">
          <div>
            <div className="eyebrow">01 / THE PLATFORM</div>
            <h2>Complexity out.<br /><span>Momentum in.</span></h2>
          </div>
          <p>NOX brings the essential parts of API access into one managed layer, so your team can focus on the product instead of maintaining provider-by-provider plumbing.</p>
        </div>
        <div className="capability-grid">
          {capabilities.map(([title, description], index) => (
            <article className="capability" key={title}>
              <span className="card-index">0{index + 1}</span>
              <div className="capability-icon">{["⌘", "⌑", "↗"][index]}</div>
              <h3>{title}</h3>
              <p>{description}</p>
              <span className="card-rule" />
            </article>
          ))}
        </div>
      </section>

      <section className="section services-section" id="services">
        <div className="section-heading services-heading">
          <div>
            <div className="eyebrow">02 / AVAILABLE SERVICES</div>
            <h2>One entry point.<br /><span>Different capabilities.</span></h2>
          </div>
          <a className="text-link" href="/api/openapi.json">View API specification <ArrowUpRight /></a>
        </div>
        <div className="service-list">
          {services.map((service) => (
            <article className="service-row" key={service.name}>
              <span className="service-number">{service.number}</span>
              <span className="service-symbol">{service.symbol}</span>
              <div className="service-main">
                <span className="service-category">{service.category}</span>
                <h3>{service.name}</h3>
                <p>{service.description}</p>
              </div>
              <span className="service-arrow"><ArrowUpRight /></span>
            </article>
          ))}
        </div>
        <p className="service-note">Service availability and capabilities are subject to the current API documentation.</p>
      </section>

      <section className="developer-section" id="developers">
        <div className="developer-copy">
          <div className="eyebrow">03 / FOR DEVELOPERS</div>
          <h2>Less setup.<br /><span>More shipping.</span></h2>
          <p>Start with the API reference, create your integration, and manage access through NOX. Keep your application focused on what it does best.</p>
          <a className="button button-primary" href="/docs.md">Read the documentation <ArrowUpRight /></a>
        </div>
        <div className="code-panel">
          <div className="code-topbar">
            <div><span className="code-dot" /><span>REQUEST / EXAMPLE</span></div>
            <span>HTTP</span>
          </div>
          <div className="code-body">
            <div className="code-line"><span className="line-no">01</span><span className="code-method">POST</span> <span>/api/v1/ai/chatgpt</span></div>
            <div className="code-line"><span className="line-no">02</span><span className="code-muted">Authorization:</span> Bearer <span className="code-key">YOUR_NOX_KEY</span></div>
            <div className="code-line"><span className="line-no">03</span></div>
            <div className="code-line"><span className="line-no">04</span><span className="code-brace">{'{'}</span></div>
            <div className="code-line indent"><span className="line-no">05</span><span className="code-property">"message"</span>: <span className="code-string">"Hello, NOX."</span>,</div>
            <div className="code-line indent"><span className="line-no">06</span><span className="code-property">"model"</span>: <span className="code-string">"auto"</span></div>
            <div className="code-line"><span className="line-no">07</span><span className="code-brace">{'}'}</span></div>
          </div>
          <div className="code-footer"><span><i /> EXAMPLE REQUEST</span><a href="/api/openapi.json">OPENAPI SPEC <ArrowUpRight /></a></div>
        </div>
      </section>

      <section className="closing-section">
        <div className="closing-mark"><Mark /></div>
        <div className="eyebrow">READY WHEN YOU ARE</div>
        <h2>Build what comes next.</h2>
        <p>Start with the documentation. Let NOX handle the gateway.</p>
        <a className="button button-primary" href="/docs.md">Explore the documentation <ArrowUpRight /></a>
      </section>

      <footer className="site-footer">
        <a className="brand footer-brand" href="#">
          <Mark />
          <span className="brand-word">NOX<span>APIS</span></span>
        </a>
        <span className="footer-copy">© 2026 Bmg, Inc.</span>
        <div className="footer-links">
          <a href="/docs.md">Documentation</a>
          <a href="/api/openapi.json">API specification</a>
        </div>
        <span className="footer-tag">NEXUS OF XPERIENCE</span>
      </footer>
    </main>
  );
}
