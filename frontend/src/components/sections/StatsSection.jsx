import { useRef, useEffect } from 'react';

function useReveal(threshold = 0.2) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { el.classList.add('in'); obs.unobserve(el); }
    }, { threshold });
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return ref;
}

function StatItem({ value, label, sub, delay }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        el.querySelectorAll('[data-in]').forEach(node => node.classList.add('in'));
        obs.unobserve(el);
      }
    }, { threshold: 0.4 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div ref={ref} className="stat-item">
      {/* Overline label */}
      <div style={{
        fontSize: '.5625rem', fontWeight: 700, letterSpacing: '.12em',
        textTransform: 'uppercase', color: 'rgba(247,244,238,.28)',
        marginBottom: '.875rem',
      }}>
        {sub}
      </div>

      {/* The massive number */}
      <div
        data-in
        className="stat-value"
        style={{ transitionDelay: delay }}
      >
        {value}
      </div>

      {/* Supporting description */}
      <div
        data-in
        className="stat-label"
        style={{ transitionDelay: delay, marginTop: '1rem' }}
      >
        {label}
      </div>
    </div>
  );
}

export default function StatsSection() {
  const quoteRef = useReveal(0.2);

  return (
    <section className="scene-stats" id="stats">
      <div className="stats-wrap">

        {/* Centered editorial quote */}
        <h2 ref={quoteRef} className="stats-quote reveal">
          Your compliance team is talented.{' '}
          <strong>They shouldn't spend their day writing the same report over and over.</strong>
        </h2>

        {/* Metric grid — editorial, sculptural */}
        <div className="stats-grid">
          <StatItem
            sub="Time cost per case"
            value="2–4h"
            label="The time one officer spends on a single flagged transaction — manually. Every. Single. Time."
            delay="0s"
          />
          <StatItem
            sub="Your liability"
            value="₹0"
            label="The data breach liability you take on by sending customer records to a public AI tool. Not worth it."
            delay=".14s"
          />
          <StatItem
            sub="Regulatory deadline"
            value="7 days"
            label="Maximum time to file after a transaction is flagged. Backlogs are dangerous. Automation eliminates them."
            delay=".28s"
          />
        </div>

        {/* Source line */}
        <p style={{
          textAlign: 'center',
          color: 'rgba(247,244,238,.18)',
          fontSize: '.75rem',
          marginTop: 'clamp(3rem, 5vw, 4.5rem)',
          fontWeight: 300,
          letterSpacing: '.03em',
        }}>
          Source: RBI Annual Report 2024 · FATF India Mutual Evaluation 2023
        </p>
      </div>
    </section>
  );
}
