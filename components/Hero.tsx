/** @format */
'use client'

import SeasonalFeature, { type HeroFeature } from "@/components/SeasonalFeature";

// Right column: the seasonal block, resolved on the server (page.tsx). null →
// no right column at all; the left column works on its own.
type Props = { feature: HeroFeature | null };

export default function Hero({ feature }: Props) {
  return (
    <section className="hero">
      <div className="hero-inner">
        {/* ── Left ── */}
        <div className="hero-left">
          <h1 className="hero-eyebrow-pill">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
              <circle cx="12" cy="10" r="3"/>
            </svg>
            Balony z helem i dekoracje balonowe w Szczecinie
          </h1>
          <p className="hero-title">Balony, które</p>
          <span className="hero-title-italic">tworzą magię.</span>
          <p className="hero-desc">
            Piękne dekoracje balonowe z dostawą w Szczecinie. Zamawiasz online —
            potwierdzamy w 15 minut i dowozimy prosto do Ciebie.
          </p>
          <div className="hero-btns">
            <a href="#products" className="btn-primary" data-keep-clear>
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ flexShrink: 0 }}>
                <ellipse cx="12" cy="9" rx="6" ry="7" />
                <path d="M10.5 16 L12 18.5 L13.5 16" />
                <path d="M12 18.5 Q10.5 21 12 23" />
              </svg>
              Zobacz katalog
            </a>
            <a href="#" className="btn-secondary" data-keep-clear onClick={e => { e.preventDefault(); window.dispatchEvent(new CustomEvent('open-contact-dropdown')) }}>
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ flexShrink: 0 }}>
                <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />
              </svg>
              Skontaktuj się
            </a>
          </div>
          <div className="hero-stats">
            <div className="stat">
              <span className="stat-num">3000+</span>
              <span className="stat-label">klientów</span>
            </div>
            <div className="stat-sep" />
            <div className="stat stat--text">
              <span className="stat-num">Dostawa</span>
              <span className="stat-label">dopasowana do Twojego terminu</span>
            </div>
            <div className="stat-sep" />
            <div className="stat">
              <span className="stat-num">15 min</span>
              <span className="stat-label">potwierdzenie</span>
            </div>
            <div className="stat-sep" />
            <div className="stat">
              <span className="stat-num">250+</span>
              <span className="stat-label">wzorów</span>
            </div>
          </div>
        </div>

        {/* ── Right ── */}
        {feature && (
          <div className="hero-right">
            <SeasonalFeature feature={feature} />
          </div>
        )}
      </div>
    </section>
  );
}
