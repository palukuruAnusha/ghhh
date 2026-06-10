export const Col = ({ heading, links }) => (
  <div>
    <div className="footer-col-h">{heading}</div>
    <div className="footer-col-links">
      {links.map(l => (
        <a key={l.label} href={l.href} className="footer-link">
          {l.label}
          {l.soon && <span className="footer-soon">Soon</span>}
        </a>
      ))}
    </div>
  </div>
);

export default function Footer() {
  const PRODUCT = [
    { label: 'How It Works',   href: '#how' },
    { label: 'Governance',     href: '#governance' },
    { label: 'Capabilities',   href: '#capabilities' },
    { label: 'Platform Docs',  href: '#', soon: true },
  ];
  const COMPLIANCE = [
    { label: 'PMLA Requirements',      href: '#' },
    { label: 'RBI Master Directions',  href: '#' },
    { label: 'DPDP Act Sovereignty',   href: '#' },
    { label: 'SEBI Circulars',         href: '#' },
  ];
  const INSTITUTION = [
    { label: 'About Aegis',      href: '#' },
    { label: 'Contact Us',       href: '#' },
    { label: 'Privacy Policy',   href: '#' },
    { label: 'Terms of Service', href: '#' },
  ];

  return (
    <footer className="footer">
      <div className="footer-inner">
        <div>
          {/* Logo mark */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '9px', marginBottom: '.75rem' }}>
            <div style={{ width: 24, height: 24, background: 'var(--ink)', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="var(--paper)" strokeWidth="2.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
            </div>
            <div className="footer-name">Aegis AML</div>
          </div>
          <div className="footer-desc">
            Institutional compliance intelligence for Indian retail banks,
            brokers, and fintech platforms.
          </div>
          <div style={{ display: 'flex', gap: '.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
            {['PMLA', 'RBI', 'SEBI', 'DPDP'].map(b => (
              <span key={b} style={{ fontSize: '.5625rem', fontWeight: 700, color: 'var(--ink-3)', padding: '2px 7px', border: '1px solid var(--ink-a12)', borderRadius: '100px', letterSpacing: '.04em' }}>{b}</span>
            ))}
          </div>
          <div className="footer-copy">
            © 2026 Aegis Platforms Pvt. Ltd.<br />All rights reserved.
          </div>
        </div>
        <Col heading="Product"     links={PRODUCT} />
        <Col heading="Compliance"  links={COMPLIANCE} />
        <Col heading="Institution" links={INSTITUTION} />
      </div>

      {/* Bottom bar */}
      <div style={{ maxWidth: '1180px', margin: '2.5rem auto 0', padding: '1.25rem 2.5rem 0', borderTop: '1px solid var(--ink-a8)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: '.75rem', color: 'var(--ink-3)' }}>Built for Indian financial institutions · PMLA &amp; RBI compliant</span>
        <div style={{ display: 'flex', gap: '1.25rem' }}>
          {['Privacy', 'Terms', 'Security'].map(l => (
            <a key={l} href="#" style={{ fontSize: '.75rem', color: 'var(--ink-3)', textDecoration: 'none', transition: 'color .2s' }}
              onMouseEnter={e => e.target.style.color = 'var(--ink)'}
              onMouseLeave={e => e.target.style.color = 'var(--ink-3)'}>{l}</a>
          ))}
        </div>
      </div>
    </footer>
  );
}
