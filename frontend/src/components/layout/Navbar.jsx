import React, { useState, useEffect } from 'react';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const fn = () => {
      setScrolled(window.scrollY > 20);
      const darkEls = document.querySelectorAll('.scene-stats, .scene-gov');
      let overDark = false;
      darkEls.forEach(el => {
        const r = el.getBoundingClientRect();
        if (r.top <= 58 && r.bottom >= 0) overDark = true;
      });
      setDark(overDark);
    };
    window.addEventListener('scroll', fn, { passive: true });
    return () => window.removeEventListener('scroll', fn);
  }, []);

  const textColor = dark ? '#fff' : 'var(--ink)';
  const linkColor = dark ? 'rgba(255,255,255,.6)' : 'var(--ink-3)';
  const linkHover = dark ? '#fff' : 'var(--ink)';

  return (
    <nav style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 999,
      height: '60px', display: 'flex', alignItems: 'center',
      background: scrolled ? (dark ? 'rgba(3,3,3,.85)' : 'rgba(247,244,238,.85)') : 'transparent',
      backdropFilter: scrolled ? 'blur(24px)' : 'none',
      borderBottom: scrolled ? (dark ? '1px solid rgba(255,255,255,.06)' : '1px solid rgba(29,29,31,.06)') : '1px solid transparent',
      transition: 'background .4s cubic-bezier(.16,1,.3,1), border-color .4s, backdrop-filter .4s',
    }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', width: '100%', padding: '0 2.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: textColor, fontWeight: 600, fontSize: '15px' }}>
          <div style={{ width: '24px', height: '24px', background: textColor, borderRadius: '6px' }}></div>
          Aegis
        </div>

        <ul style={{ display: 'flex', gap: '2rem', listStyle: 'none', margin: 0, padding: 0 }}>
          {[
            ['Platform', '#platform'],
            ['Compliance Intelligence', '#intelligence'],
            ['API', '#api'],
          ].map(([label, href]) => (
            <li key={href}>
              <a href={href} style={{ fontSize: '.875rem', color: linkColor, textDecoration: 'none', transition: 'color .2s', fontWeight: 500 }}
                onMouseEnter={e => e.target.style.color = linkHover}
                onMouseLeave={e => e.target.style.color = linkColor}>
                {label}
              </a>
            </li>
          ))}
        </ul>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <a href="#/auth/login" style={{ fontSize: '.875rem', color: linkColor, textDecoration: 'none', fontWeight: 500 }}
             onMouseEnter={e => e.target.style.color = linkHover}
             onMouseLeave={e => e.target.style.color = linkColor}>
            Login
          </a>
          <a href="#/auth/register" style={{ fontSize: '.875rem', background: textColor, color: dark ? '#000' : '#fff', padding: '8px 16px', borderRadius: '100px', textDecoration: 'none', fontWeight: 500 }}>
            Get Started
          </a>
        </div>
      </div>
    </nav>
  );
}
