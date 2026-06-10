import { useRef, useEffect } from 'react';

function useReveal(threshold = 0.08) {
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

const CAPS = [
  {
    num: '01',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><polyline points="13 2 13 9 20 9"/>
      </svg>
    ),
    title: 'Works with your existing system',
    desc: 'No ripping out your old software. Aegis plugs into whatever transaction monitoring system you already use. Setup takes hours, not months.',
  },
  {
    num: '02',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
      </svg>
    ),
    title: 'Customer data never leaves your bank',
    desc: 'Your customer records, account numbers, and transaction history are never shared with any outside system — not even ours. It stays on your servers.',
  },
  {
    num: '03',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>
      </svg>
    ),
    title: 'Uses your own compliance rulebook',
    desc: "Aegis reads your institution's own compliance documents. When it cites a regulation, it's the exact rule from your manual — not a generic answer from the internet.",
  },
  {
    num: '04',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
      </svg>
    ),
    title: 'Finds the most relevant rule, every time',
    desc: 'When multiple regulations could apply, Aegis ranks them by relevance and picks the most appropriate one — with a confidence score your officers can trust.',
  },
  {
    num: '05',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
      </svg>
    ),
    title: "Reports that can't be faked or altered",
    desc: "Every report is cryptographically locked the moment it's created. If anyone tries to change it later, it shows. Your audit trail is permanent.",
  },
  {
    num: '06',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/>
      </svg>
    ),
    title: 'A complete paper trail for inspections',
    desc: 'When a regulator asks for evidence, export everything in one click — the original alert, what was done, which rule applied, who approved it.',
  },
];

const DELAYS = ['rd1','rd2','rd3','rd1','rd2','rd3'];

export default function CapabilitiesSection() {
  const headerRef = useReveal(0.1);
  const ref0 = useReveal(0.08);
  const ref1 = useReveal(0.08);
  const ref2 = useReveal(0.08);
  const ref3 = useReveal(0.08);
  const ref4 = useReveal(0.08);
  const ref5 = useReveal(0.08);
  const refs = [ref0, ref1, ref2, ref3, ref4, ref5];

  return (
    <section className="scene-caps" id="capabilities">
      <div className="caps-wrap">
        <div ref={headerRef} className="caps-header reveal">
          <div className="caps-eyebrow">What Aegis Does</div>
          <h2 className="caps-headline">
            Everything your compliance team needs.<br/>
            <em>Nothing they have to do manually.</em>
          </h2>
        </div>
        <div className="caps-grid">
          {CAPS.map(({ num, icon, title, desc }, i) => (
            <div key={num} ref={refs[i]} className={`cap-cell reveal ${DELAYS[i]}`}>
              <div className="cap-icon-wrap">
                {icon}
              </div>
              <div className="cap-num">{num}</div>
              <div className="cap-title">{title}</div>
              <div className="cap-desc">{desc}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
