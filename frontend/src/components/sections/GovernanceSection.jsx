import { useState, useEffect, useRef } from 'react';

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

const INGESTION_ROWS = [
  { ts: '14:22:07', act: 'Suspicious transaction received',       who: 'Your bank system'  },
  { ts: '14:22:07', act: 'Identity verified — authorised source',  who: 'Aegis security'    },
  { ts: '14:22:08', act: 'Customer details protected (4 fields)',  who: 'Privacy layer'     },
  { ts: '14:22:09', act: 'Regulation search — your manual only',   who: 'Your data, always' },
];
const DELIVERY_ROWS = [
  { ts: '14:22:11', act: 'Real customer names restored',           who: 'Internal only'     },
  { ts: '14:22:12', act: 'Report locked — cannot be tampered',     who: 'Security layer'    },
  { ts: '14:22:12', act: 'Report delivered to your team',          who: 'Compliance portal' },
  { ts: '14:22:12', act: 'Permanent record created',               who: 'Audit log'         },
];

function LiveAuditCard({ title, rows }) {
  const [visible, setVisible] = useState(0);
  const cardRef = useRef(null);
  const started = useRef(false);

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !started.current) {
        started.current = true;
        obs.unobserve(el);
        let i = 0;
        const tick = () => {
          setVisible(v => v + 1);
          i++;
          if (i < rows.length) setTimeout(tick, 480);
        };
        setTimeout(tick, 300);
      }
    }, { threshold: 0.4 });
    obs.observe(el);
    return () => obs.disconnect();
  }, [rows.length]);

  return (
    <div ref={cardRef} className="gov-card">
      <div className="gov-card-title">{title}</div>
      <div>
        {rows.slice(0, visible).map((r, i) => (
          <div key={i} className="gov-row">
            <div className="gov-ts">{r.ts}</div>
            <div className="gov-act">{r.act}</div>
            <div className="gov-who">{r.who}</div>
            <div className="gov-ok">✓</div>
          </div>
        ))}
        {visible < rows.length && visible > 0 && (
          <div className="gov-cursor">▌</div>
        )}
      </div>
    </div>
  );
}

export default function GovernanceSection() {
  const r1 = useReveal();
  const r2 = useReveal();

  return (
    <section className="scene-gov" id="governance" style={{ position: 'relative', overflow: 'hidden' }}>
      <div className="ledger-grid" style={{ opacity: 0.5 }} />
      <div className="gov-wrap" style={{ position: 'relative', zIndex: 1 }}>
        <div ref={r1} className="reveal">
          <div className="gov-eyebrow">Trust &amp; Accountability</div>
        </div>
        <div className="gov-layout">
          <div ref={r1} className="reveal">
            <div className="gov-quote">
              "If the RBI<br />ever asks,<br />you have proof."
            </div>
            <p className="gov-body">
              Every single action Aegis takes — receiving a transaction, protecting
              customer data, finding a regulation, writing a report, sending it to
              your team — is recorded permanently. You always know exactly what
              happened and when. No black boxes.
            </p>

            <div style={{ display: 'flex', gap: '2rem', marginBottom: '2rem' }}>
              {[
                ['100%', 'Actions recorded'],
                ['Tamper-proof', 'All reports'],
                ['Instant', 'Audit export'],
              ].map(([v, l]) => (
                <div key={l}>
                  <div style={{ fontSize: '1.375rem', fontWeight: 700, color: 'var(--paper)', letterSpacing: '-.03em', lineHeight: 1 }}>{v}</div>
                  <div style={{ fontSize: '.6875rem', color: 'rgba(247,244,238,.3)', marginTop: '4px' }}>{l}</div>
                </div>
              ))}
            </div>

            <a href="/register" className="btn btn-ghost-p" style={{ paddingLeft: 0 }}>
              See how the audit trail works →
            </a>
          </div>

          <div ref={r2} className="reveal rd2">
            <div className="gov-cards">
              <LiveAuditCard title="When a transaction arrives" rows={INGESTION_ROWS} />
              <LiveAuditCard title="When the report is sent"    rows={DELIVERY_ROWS} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
