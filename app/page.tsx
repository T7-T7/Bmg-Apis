const services = [
  { id: "01", name: "AI conversations", detail: "GPT-6 · Gemini · GPTFree", description: "Text generation and conversational requests through the NOX gateway.", symbol: "01 / LANGUAGE" },
  { id: "02", name: "Image understanding", detail: "Vision", description: "Send image inputs for analysis and receive a structured response.", symbol: "02 / VISION" },
  { id: "03", name: "Image creation", detail: "Star X", description: "Image generation and supported scene, background and lighting edits.", symbol: "03 / IMAGE" },
];

function NoxSymbol() {
  return (
    <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <path d="M24 3 44 14.5v19L24 45 4 33.5v-19L24 3Z" />
      <path d="M14 19v10l10 5.8L34 29V19l-10-5.8L14 19Z" />
      <path d="m4.5 15 19.5 11.3L43.5 15M24 26.3V44" />
    </svg>
  );
}

export default function HomePage() {
  return (
    <main className="site-shell">
      <header className="site-header">
        <a className="wordmark" href="/" aria-label="NOX APIS home">
          <span className="wordmark-symbol"><NoxSymbol /></span>
          <span className="wordmark-name">NOX<span>APIS</span></span>
        </a>
        <nav className="main-nav" aria-label="Main navigation">
          <a href="#platform">Platform</a>
          <a href="#services">Services</a>
          <a href="/docs.md">Docs <span>↗</span></a>
        </nav>
        <a className="header-link" href="/api/openapi.json">API reference <span>↗</span></a>
      </header>

      <section className="hero">
        <div className="hero-index"><span>NOX / NEXUS OF XPERIENCE</span><span>DEVELOPER INFRASTRUCTURE · 2026</span></div>
        <div className="hero-grid">
          <div className="hero-copy">
            <p className="eyebrow"><i /> ONE API. A CONNECTED EXPERIENCE.</p>
            <h1>Make your<br />ideas <span>work</span><br />at scale.</h1>
            <p className="hero-description">A single gateway to the capabilities behind your next product. Integrate with NOX once. Build without managing every provider separately.</p>
            <div className="hero-buttons">
              <a className="primary-link" href="/docs.md">Start building <span>↗</span></a>
              <a className="text-link" href="#services">Explore capabilities <span>↓</span></a>
            </div>
          </div>
          <div className="hero-art" aria-label="NOX API gateway illustration">
            <div className="art-orbit orbit-one" />
            <div className="art-orbit orbit-two" />
            <div className="art-core"><NoxSymbol /><span>NOX</span></div>
            <div className="art-node node-top"><i /> AUTHENTICATE</div>
            <div className="art-node node-right"><i /> ROUTE</div>
            <div className="art-node node-bottom"><i /> RESPOND</div>
            <div className="art-caption"><span>REQUEST LIFECYCLE</span><span>01 — 03</span></div>
          </div>
        </div>
        <div className="hero-bottom"><span>BUILT FOR DEVELOPERS</span><span className="hero-bottom-line" /><span>DOCUMENTED ENDPOINTS / MANAGED ACCESS / USAGE VISIBILITY</span></div>
      </section>

      <section className="intro-band" id="platform">
        <div className="intro-label">THE PLATFORM</div>
        <p>Less integration overhead.<br /><span>More room to create.</span></p>
        <div className="intro-note">NOX handles the gateway layer: request access, service routing and usage visibility. Your application communicates with one consistent API surface.</div>
      </section>

      <section className="services-section" id="services">
        <div className="section-heading">
          <div><p className="eyebrow">01 / CAPABILITIES</p><h2>One gateway.<br /><span>Different possibilities.</span></h2></div>
          <p className="section-aside">Use the services exposed by NOX through their documented endpoints and request formats.</p>
        </div>
        <div className="service-list">
          {services.map((service) => (
            <article className="service-row" key={service.id}>
              <span className="service-id">{service.id}</span>
              <div className="service-main"><span className="service-category">{service.symbol}</span><h3>{service.name}</h3><p>{service.description}</p></div>
              <div className="service-detail">{service.detail}</div>
              <span className="service-arrow">↗</span>
            </article>
          ))}
        </div>
        <p className="service-footnote">Availability, parameters and limits are defined by the current API documentation.</p>
      </section>

      <section className="flow-section">
        <div className="flow-title"><p className="eyebrow">02 / HOW IT WORKS</p><h2>From your code<br />to the <span>result.</span></h2></div>
        <div className="flow-track">
          <article><span>01</span><h3>Connect</h3><p>Choose the documented NOX endpoint that fits your use case.</p></article>
          <article><span>02</span><h3>Authenticate</h3><p>Send your NOX API key with external requests from your server.</p></article>
          <article><span>03</span><h3>Build</h3><p>Receive the response and use it in your own application.</p></article>
        </div>
      </section>

      <section className="code-section">
        <div className="code-intro"><p className="eyebrow">03 / DEVELOPER FIRST</p><h2>Clear endpoints.<br /><span>Predictable requests.</span></h2><p>Start with the API reference for authentication, supported models, parameters and response formats.</p><a href="/docs.md" className="primary-link">Read the documentation <span>↗</span></a></div>
        <div className="code-window">
          <div className="code-window-top"><span><i /> REQUEST EXAMPLE</span><span>HTTP · JSON</span></div>
          <div className="code-lines">
            <p><b>POST</b> /api/v1/ai/chatgpt</p>
            <p><span>Authorization:</span> Bearer YOUR_NOX_API_KEY</p>
            <p className="code-gap">{'{'}</p>
            <p className="code-indent"><span>"message"</span>: "Hello, NOX.",</p>
            <p className="code-indent"><span>"model"</span>: "GPT-6"</p>
            <p>{'}'}</p>
          </div>
          <div className="code-window-bottom">USE YOUR API KEY SERVER-SIDE ONLY <a href="/api/openapi.json">OPENAPI SPEC ↗</a></div>
        </div>
      </section>

      <section className="closing-section">
        <div className="closing-mark"><NoxSymbol /></div>
        <p className="eyebrow">NEXUS OF XPERIENCE</p>
        <h2>Build what<br />comes <span>next.</span></h2>
        <a className="primary-link" href="/docs.md">Explore the documentation <span>↗</span></a>
      </section>

      <footer className="site-footer">
        <a className="wordmark" href="/"><span className="wordmark-symbol"><NoxSymbol /></span><span className="wordmark-name">NOX<span>APIS</span></span></a>
        <span className="footer-copy">© 2026 Bmg, Inc.</span>
        <div className="footer-nav"><a href="/docs.md">Documentation</a><a href="/api/openapi.json">API specification</a></div>
        <span className="footer-tag">NEXUS OF XPERIENCE</span>
      </footer>
    </main>
  );
}
