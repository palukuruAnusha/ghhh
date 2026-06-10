import React from 'react';

export default function HeroSection() {
  return (
    <section style={{ background: 'var(--paper)', paddingTop: '60px', paddingBottom: '140px', minHeight: '100vh', display: 'flex', alignItems: 'center', position: 'relative', overflow: 'hidden' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', width: '100%', padding: '0 2.5rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4rem', alignItems: 'center', position: 'relative', zIndex: 1 }}>
        
        {/* Left Side: Text Content */}
        <div style={{ position: 'relative', zIndex: 30 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '6px 16px', borderRadius: '100px', background: 'rgba(29,29,31,0.06)', border: '1px solid rgba(29,29,31,0.1)', fontSize: '11.5px', fontWeight: 600, color: 'var(--ink)', letterSpacing: '0.04em', marginBottom: '24px', fontFamily: 'Inter, system-ui, sans-serif' }}>
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--ink)' }} />
            Built for Indian Banks & Brokers
          </div>
          
          <h1 style={{ fontFamily: 'var(--serif)', fontSize: 'clamp(3.5rem, 6vw, 4.8rem)', fontWeight: 400, lineHeight: 1.05, letterSpacing: '-0.02em', color: 'var(--ink)', marginBottom: '24px' }}>
            Financial intelligence for<br />
            <span style={{ color: 'var(--ink-2)', fontStyle: 'italic' }}>modern institutions</span>
          </h1>
          
          <p style={{ fontSize: '1.25rem', color: 'var(--ink-2)', lineHeight: 1.6, fontWeight: 300, maxWidth: '45ch', marginBottom: '40px' }}>
            Aegis helps banks track suspicious activity, analyze transactions, and
            turn complex data into clear insights that drive smarter compliance decisions.
          </p>

          <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', fontFamily: 'Inter, system-ui, sans-serif' }}>
            <a href="#/auth/register" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '16px 36px', borderRadius: '100px', background: 'var(--ink)', color: 'var(--paper)', fontSize: '16px', fontWeight: 500, textDecoration: 'none', transition: 'transform 0.2s, box-shadow 0.2s', boxShadow: '0 8px 24px rgba(29,29,31,0.15)' }}>Get Started</a>
            <a href="#how" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '16px 36px', borderRadius: '100px', background: 'transparent', color: 'var(--ink)', fontSize: '16px', fontWeight: 500, textDecoration: 'none', border: '1px solid rgba(29,29,31,0.2)', transition: 'background 0.2s' }}>Contact Team</a>
          </div>
        </div>

        {/* Right Side: Stacked SAR Cards */}
        <div style={{ position: 'relative', width: '100%', height: '560px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: '500px', height: '500px', background: 'radial-gradient(circle, rgba(29,29,31,0.06) 0%, transparent 60%)', filter: 'blur(24px)', zIndex: 1 }} />
          
          <div style={{ zIndex: 2, position: 'relative', width: '100%', maxWidth: '440px', transform: 'rotate(5deg)' }}>
            
            {/* Background Card 2 */}
            <div style={{ position: 'absolute', top: '-20px', left: '-10px', right: '10px', bottom: '20px', background: 'var(--white)', opacity: 0.5, borderRadius: '24px', border: '1px solid rgba(29,29,31,0.05)', transform: 'rotate(-4deg) scale(0.95)', zIndex: 1 }} />
            
            {/* Background Card 1 */}
            <div style={{ position: 'absolute', top: '-10px', left: '-5px', right: '5px', bottom: '10px', background: 'var(--white)', opacity: 0.8, borderRadius: '24px', border: '1px solid rgba(29,29,31,0.05)', transform: 'rotate(-2deg) scale(0.98)', zIndex: 2 }} />
            
            {/* Main Foreground Card */}
            <div style={{ position: 'relative', zIndex: 3, background: 'var(--white)', padding: '2.5rem', borderRadius: '24px', boxShadow: '0 24px 48px rgba(0,0,0,0.08)', border: '1px solid rgba(29,29,31,0.08)', fontFamily: 'Inter, system-ui, sans-serif' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--ink-3)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>SAR Report #8924</div>
                <div style={{ background: 'var(--green-a)', color: 'var(--green)', padding: '4px 10px', borderRadius: '100px', fontSize: '0.7rem', fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase' }}>Ready for Review</div>
              </div>
              
              <div style={{ marginBottom: '1.5rem' }}>
                <div style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--ink)', marginBottom: '0.5rem', fontFamily: 'var(--serif)' }}>Structuring & Smurfing Detected</div>
                <div style={{ fontSize: '0.875rem', color: 'var(--ink-2)', lineHeight: 1.6 }}>Multiple cash deposits just under the $10,000 reporting threshold observed across three regional branches within a 48-hour window.</div>
              </div>

              <div style={{ borderTop: '1px solid var(--ink-a8)', paddingTop: '1.5rem', display: 'flex', gap: '1.5rem' }}>
                <div>
                  <div style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: 'var(--ink-3)', fontWeight: 600, letterSpacing: '0.05em', marginBottom: '4px' }}>Risk Score</div>
                  <div style={{ fontSize: '1.5rem', color: '#e11d48', fontWeight: 600 }}>94/100</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: 'var(--ink-3)', fontWeight: 600, letterSpacing: '0.05em', marginBottom: '4px' }}>Amount</div>
                  <div style={{ fontSize: '1.5rem', color: 'var(--ink)', fontWeight: 600 }}>$29,450</div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </section>
  );
}
