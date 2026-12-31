import Link from "@/components/NavigationLink";
import { InquiryForm } from "@/components/InquiryForm";
import { SpatialScene } from "@/components/SpatialScene";
import {
  ServiceExplorer,
  ProcessExplorer,
  Questions,
} from "@/components/Experience";
import { siteContent } from "@/content/site";
import { Check, Code2, Layers3, Handshake, ArrowUpRight } from "lucide-react";
import { ProductSpotlight } from "./ProductSpotlight";

const DAWAVANTA_URL = "https://dawavanta.dorvantech.in";

export function HomeHero() {
  return (
    <>
      <section className="hero section-wrap" id="hero">
        <div className="hero-copy">
          <p className="eyebrow hero-eyebrow">
            <span /> YOUR BUSINESS. CONNECTED.
          </p>
          <h1>
            Good ideas.<br />
            Great systems.<br />
            <span>Built together.</span>
          </h1>
          <p className="hero-description">
            Custom websites, software and AI built around how your business runs.
          </p>
          <div className="hero-actions">
            <Link className="action action-primary" href="#contact">
              Discuss your project
            </Link>
            <Link className="action action-secondary" href="#work">
              Explore our work
            </Link>
          </div>
          <a
            className="hero-product-pill"
            href={DAWAVANTA_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span className="pill-dot" aria-hidden="true" />
            <span>
              <strong>Dawavanta</strong> — Pharmacy websites in 3 min
            </span>
            <ArrowUpRight size={15} aria-hidden="true" />
          </a>
          <p className="hero-note">Founder-led. Clear scope. Direct line to your builder.</p>
        </div>
        <div className="hero-art">
          <div className="orbit-glow" />
          <SpatialScene />
          <div className="system-caption">
            <span>THE DORVANTECH APPROACH</span>
            <span>Experience + intelligence + infrastructure</span>
          </div>
        </div>
      </section>
      <div className="promise-strip section-wrap">
        <div><Code2 size={19} /><span>Built for your business</span></div>
        <div><Handshake size={19} /><span>Direct founder collaboration</span></div>
        <div><Layers3 size={19} /><span>Support beyond launch</span></div>
      </div>
      <ProductSpotlight />
    </>
  );
}

export function HomeCapabilities() {
  return (
    <>
      <section id="services" className="section-band">
        <div className="section-wrap section-space">
          <div className="section-heading">
            <div>
              <p className="eyebrow">OUR CAPABILITIES</p>
              <h2>The right pieces.<br /><span>One connected system.</span></h2>
            </div>
            <p>Start with what you need. Connect the rest as you grow.</p>
          </div>
          <ServiceExplorer />
        </div>
      </section>
      <section id="partnership" className="section-wrap section-space partnership">
        <div>
          <p className="eyebrow">PARTNERSHIP</p>
          <h2>We build it.<br /><span>We can look after it.</span></h2>
          <p className="section-intro">
            Work directly with the engineer building your system—clear ownership
            from architecture to launch.
          </p>
          <Link className="text-link" href="#contact">Start a conversation</Link>
        </div>
        <div className="engagements">
          {siteContent.partnership.engagements.map((item, index) => (
            <div key={item.type}>
              <span className="engagement-icon">
                {index === 0 ? <Code2 /> : index === 1 ? <Layers3 /> : <Handshake />}
              </span>
              <div>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
      <section id="process" className="section-band">
        <div className="section-wrap section-space">
          <div className="section-heading">
            <div>
              <p className="eyebrow">HOW WE WORK</p>
              <h2>No guesswork.<br /><span>Just forward progress.</span></h2>
            </div>
          </div>
          <ProcessExplorer />
        </div>
      </section>
      <section className="section-wrap section-space" id="who-we-help">
        <div className="section-heading">
          <div>
            <p className="eyebrow">WHO WE HELP</p>
            <h2>Wherever you are,<br /><span>let’s move you forward.</span></h2>
          </div>
        </div>
        <div className="audience-grid">
          {siteContent.audiences.items.map((item, i) => (
            <article key={item.title}>
              <span className="audience-symbol" aria-hidden="true">{["◇", "⌘", "⌥"][i]}</span>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
              <ul>
                {item.needs.map((need) => (
                  <li key={need}><Check size={16} /><span>{need}</span></li>
                ))}
              </ul>
            </article>
          ))}
        </div>
        <div className="principle-strip">
          {siteContent.principles.items.map((item) => (
            <div key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

export function HomeClosing() {
  return (
    <>
      <section id="faq" className="section-wrap section-space faq-layout">
        <div>
          <p className="eyebrow">FAQ</p>
          <h2>Good questions.<br /><span>Plain answers.</span></h2>
          <Link className="text-link" href="#contact">Ask us directly</Link>
        </div>
        <Questions />
      </section>
      <section id="contact" className="contact-band">
        <div className="section-wrap section-space contact-layout">
          <div className="contact-copy">
            <p className="eyebrow">CONTACT</p>
            <h2>Your next chapter<br /><span>starts with a<br />conversation.</span></h2>
            <p className="section-intro">
              Share what you’re building. A rough idea is enough to start.
            </p>
            <div className="next-steps">
              <h3>What happens next</h3>
              {siteContent.contact.steps.map((step, i) => (
                <div key={step}><span>{i + 1}</span><p>{step}</p></div>
              ))}
            </div>
            {process.env.NEXT_PUBLIC_CONTACT_EMAIL && (
              <a className="text-link" href={`mailto:${process.env.NEXT_PUBLIC_CONTACT_EMAIL}`}>
                {process.env.NEXT_PUBLIC_CONTACT_EMAIL}
              </a>
            )}
          </div>
          <InquiryForm />
        </div>
      </section>
    </>
  );
}
