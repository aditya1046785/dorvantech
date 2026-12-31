import { ArrowUpRight, Check } from "lucide-react";

const DAWAVANTA_URL = "https://dawavanta.dorvantech.in";

export function ProductSpotlight() {
  return (
    <section
      className="product-spotlight section-wrap"
      id="products"
      aria-label="Our Product"
    >
      <div className="spotlight-card">
        <div className="spotlight-copy">
          <div className="spotlight-badges">
            <span className="spotlight-badge">Product by DORVANTECH</span>
            <span className="spotlight-badge spotlight-live">Live</span>
          </div>
          <h2>
            Dawavanta — <span>Websites for pharmacy owners.</span>
          </h2>
          <p>
            Launch a clean, compliant medical store website in 3 minutes. Built
            for pharmacy owners—no coding or agency wait.
          </p>
          <ul className="spotlight-points">
            <li><Check size={15} /><span>Ready in 3 minutes</span></li>
            <li><Check size={15} /><span>Built for medical stores</span></li>
            <li><Check size={15} /><span>Instant mobile-ready link</span></li>
          </ul>
        </div>
        <div className="spotlight-panel">
          <div className="spotlight-domain">
            <span>dawavanta.dorvantech.in</span>
            <ArrowUpRight size={14} aria-hidden="true" />
          </div>
          <div className="spotlight-stat">
            <strong>3 min</strong>
            <span>from signup to live pharmacy site</span>
          </div>
          <a
            className="action action-primary"
            href={DAWAVANTA_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            Visit Dawavanta <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
