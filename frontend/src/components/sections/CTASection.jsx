export default function CTASection() {
  return (
    <section className="scene-cta">
      <div className="cta-wrap">

        {/* Eyebrow */}
        <div className="cta-eyebrow">
          <div className="cta-eyebrow-line" />
          Get Started
          <div className="cta-eyebrow-line" />
        </div>

        {/* Headline */}
        <h2 className="cta-display">
          Your team deserves<br /><em>better</em> than<br />copy-paste compliance.
        </h2>

        {/* Sub */}
        <p className="cta-sub">
          Book a 30-minute call. We'll show you a real flagged transaction being
          turned into a complete, ready-to-file report — in under 5 seconds.
          No commitment required.
        </p>

        {/* Trust indicators */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '2rem', marginBottom: '2.75rem', flexWrap: 'wrap' }}>
          {[
            { icon: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>, label: 'No customer data leaves your bank' },
            { icon: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>, label: 'Live in under 48 hours' },
            { icon: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>, label: 'Works with your existing system' },
          ].map(({ icon, label }) => (
            <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '7px', fontSize: '.8125rem', color: 'var(--ink-3)' }}>
              <span style={{ color: 'var(--ink-3)', flexShrink: 0 }}>{icon}</span>
              {label}
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="cta-actions">
          <a
            href="/register"
            className="btn btn-ink btn-lg"
            style={{ gap: '10px', position: 'relative', overflow: 'hidden', boxShadow: '0 12px 32px rgba(29,29,31,.18)' }}
          >
            <div style={{
              position: 'absolute', inset: 0,
              background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.15), transparent)',
              animation: 'shimmer 3s infinite ease-in-out'
            }} />
            <span style={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', gap: '8px' }}>
              Book a Demo
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ flexShrink: 0 }}>
                <path d="M5 12h14M12 5l7 7-7 7"/>
              </svg>
            </span>
          </a>
          <div className="btn-coming-soon">
            <span>Read the Docs</span>
            <span className="coming-soon-badge">Coming Soon</span>
          </div>
        </div>

        <p className="cta-note">
          Already a customer? <a href="/login">Sign in to your portal →</a>
        </p>
      </div>
    </section>
  );
}
