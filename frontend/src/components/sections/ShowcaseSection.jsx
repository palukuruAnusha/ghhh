import { useState, useEffect, useCallback, useRef } from 'react';

function useReveal(threshold = 0.15) {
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

/* ── Step Panels — plain English, officer's point of view ── */
function ArtAlert() {
  return <>
    <div className="sa-flag"><div className="sa-flagdot" />Flagged Transaction</div>
    {[
      ['What happened',    'A customer made 3 transfers in 72 hours'],
      ['Each amount',      '₹9,80,000 — just under the ₹10L limit'],
      ["Why it's suspicious", 'Same amount, same recipient, repeating pattern'],
      ['Risk level',       'High — needs a report filed within 7 days'],
      ['Sent to Aegis',    '14:22:07 IST — automatically'],
    ].map(([k,v]) => (
      <div key={k} className="sa-row"><span className="sa-k">{k}</span><span className="sa-v">{v}</span></div>
    ))}
  </>;
}

function ArtMask() {
  return <>
    <div className="sa-head">Customer details stay inside your bank — always</div>
    {[
      ['"Rahul Sharma"',   '"Customer_77421"'],
      ['"HDFC-002992"',    '"Account_8812"'],
      ['"ABCDE1234F"',     '"ID_protected"'],
      ['"9821456789"',     '"Phone_hidden"'],
      ['"52.66.12.34"',    '"Location_hidden"'],
    ].map(([b,a]) => (
      <div key={b} className="sa-mask-row">
        <span className="sa-before">{b}</span>
        <span className="sa-arr">→</span>
        <span className="sa-after">{a}</span>
      </div>
    ))}
    <div style={{ marginTop: '.875rem', fontSize: '.6875rem', color: 'var(--ink-3)' }}>
      Real names and account numbers never leave your bank's system.
    </div>
  </>;
}

function ArtCites() {
  return <>
    <div className="sa-head">Regulations pulled from your own compliance manual</div>
    {[
      { n: 'PMLA — Structuring Offences',    s: 'Repeated transfers below threshold',  sc: '0.97', f: '97%' },
      { n: 'RBI KYC — When to File a Report', s: 'STR filing obligations',              sc: '0.93', f: '93%' },
      { n: 'SEBI — AML Rules for Brokers',    s: 'Anti-money laundering reporting',     sc: '0.88', f: '88%' },
    ].map(c => (
      <div key={c.n} className="sa-cite">
        <div>
          <div className="sa-cite-name">{c.n}</div>
          <span className="sa-cite-sub">{c.s}</span>
        </div>
        <div className="sa-cbar-wrap">
          <div className="sa-cbar"><div className="sa-cbar-f" style={{ width: c.f }} /></div>
          <div className="sa-score">{c.sc}</div>
        </div>
      </div>
    ))}
  </>;
}

function ArtDraft() {
  return <>
    <div className="sa-draft-title">Suspicious Activity Report — Ready to File</div>
    <div className="sa-draft-text">
      "The account holder made three identical transfers within 72 hours, each just below the ₹10 lakh mandatory reporting limit. This is a known pattern for deliberately avoiding detection. Based on your compliance manual, this qualifies as structuring and must be reported to FIU-IND immediately."
    </div>
    <div className="sa-tags">
      <span className="sa-tag">PMLA Structuring</span>
      <span className="sa-tag">RBI KYC 2016</span>
      <span className="sa-tag">Auto-generated</span>
    </div>
  </>;
}

function ArtDelivery() {
  return <>
    <div className="sa-del-head">
      <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="2,8 6,12 14,4"/></svg>
      Report sent to your compliance team
    </div>
    {[
      ['Sent to',        'SafeBank compliance portal'],
      ['Tamper-proof',   'Cryptographically signed'],
      ['Delivery',       'Confirmed — 200 OK'],
      ['Time taken',     '4.2 seconds total'],
      ['Audit record',   'Logged — cannot be altered'],
    ].map(([k,v]) => (
      <div key={k} className="sa-del-row"><span className="sa-del-k">{k}</span><span className="sa-del-v">{v}</span></div>
    ))}
  </>;
}

const STEPS = [
  {
    num: '01', title: 'A suspicious transaction is flagged',
    desc: "Your existing system flags a transaction. Aegis picks it up automatically — no one on your team has to do anything yet.",
    art: <ArtAlert />,
  },
  {
    num: '02', title: 'Customer data stays inside your bank',
    desc: "Before anything is analysed, every customer name, account number, and identifier is replaced with a code. The real data never leaves your system.",
    art: <ArtMask />,
  },
  {
    num: '03', title: 'The right regulation is found instantly',
    desc: "Aegis reads your own compliance manual and finds exactly which rule applies to this transaction. No guessing. No generic answers.",
    art: <ArtCites />,
  },
  {
    num: '04', title: 'A complete report is written for you',
    desc: "A full, ready-to-file Suspicious Activity Report is written — citing the exact regulation, explaining why it applies, and what action needs to be taken.",
    art: <ArtDraft />,
  },
  {
    num: '05', title: 'Your officer reviews and it\'s done',
    desc: "The report lands in your officer's queue. They read it, make any edits, and approve. That's it. It goes straight to the right place.",
    art: <ArtDelivery />,
  },
];

export default function ShowcaseSection() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [tick, setTick] = useState(0);
  const headerRef = useReveal();
  const bodyRef   = useReveal(0.05);

  const advance = useCallback(() => {
    setActive(a => (a + 1) % STEPS.length);
    setTick(t => t + 1);
  }, []);

  useEffect(() => {
    if (paused) return;
    const t = setInterval(advance, 4200);
    return () => clearInterval(t);
  }, [paused, advance]);

  const handleClick = (i) => {
    setActive(i); setTick(t => t + 1);
    setPaused(true);
    setTimeout(() => setPaused(false), 10000);
  };

  return (
    <section className="scene-showcase" id="how">
      <div className="showcase-wrap">
        <div ref={headerRef} className="showcase-header reveal">
          <div className="sc-eyebrow">How It Works</div>
          <h2 className="sc-headline">
            From flagged transaction to filed report.<br />
            <em>No manual work required.</em>
          </h2>
        </div>

        <div ref={bodyRef} className="showcase-layout reveal rd2">
          <div className="showcase-steps">
            {STEPS.map((step, i) => (
              <div key={step.num} className={`sc-step${active === i ? ' active' : ''}`} onClick={() => handleClick(i)}>
                <div className="sc-step-num">{step.num}</div>
                <div className="sc-step-body">
                  <div className="sc-step-title">{step.title}</div>
                  <div className="sc-step-desc">{step.desc}</div>
                </div>
                {active === i && !paused && <div key={`prog-${i}-${tick}`} className="sc-progress" />}
              </div>
            ))}
          </div>

          <div className="showcase-panel">
            <div key={active} className="sc-canvas">
              <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '4px', background: 'var(--border-strong)' }}>
                <div style={{ height: '100%', background: 'var(--wine)', width: `${((active + 1) / STEPS.length) * 100}%`, transition: 'width .6s var(--ease)' }} />
              </div>
              <div style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--text-tertiary)" strokeWidth="2.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                  <span style={{ fontSize: '.75rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Aegis Transformation Engine</span>
                </div>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'rgba(255,255,255,0.05)', padding: '4px 12px', borderRadius: '100px', fontSize: '.6875rem', color: 'var(--text-tertiary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.04em' }}>
                  Step {active + 1} of {STEPS.length}
                </div>
              </div>
              
              <div style={{ flex: 1, position: 'relative', zIndex: 1 }}>
                {STEPS[active].art}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
