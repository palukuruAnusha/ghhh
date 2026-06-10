export default function Telemetry() {
  return (
    <div style={{ maxWidth: '1000px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '2.5rem' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 600, letterSpacing: '-.02em', marginBottom: '.5rem' }}>
            System Telemetry
          </h1>
          <p style={{ fontSize: '.875rem', color: 'var(--ink-2)' }}>
            Global platform metrics across all active tenants.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <select style={{ padding: '.5rem 1rem', borderRadius: '6px', border: '1px solid var(--ink-a12)', fontSize: '.875rem', background: '#fff' }}>
            <option>Last 24 Hours</option>
            <option>Last 7 Days</option>
            <option>Last 30 Days</option>
          </select>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem', marginBottom: '2.5rem' }}>
        {[
          { l: 'Total Inferences', v: '60,750', s: '+12.4% vs last period' },
          { l: 'Avg PII Masking Latency', v: '45ms', s: 'Stable' },
          { l: 'Avg RAG Retrieval Latency', v: '820ms', s: '-15ms vs last period' },
        ].map(m => (
          <div key={m.l} style={{ background: '#fff', border: '1px solid var(--ink-a8)', borderRadius: '12px', padding: '1.5rem' }}>
            <div style={{ fontSize: '.6875rem', fontWeight: 700, letterSpacing: '.05em', textTransform: 'uppercase', color: 'var(--ink-3)', marginBottom: '.5rem' }}>{m.l}</div>
            <div style={{ fontSize: '2rem', fontWeight: 600, color: 'var(--ink)', letterSpacing: '-.02em', marginBottom: '.5rem' }}>{m.v}</div>
            <div style={{ fontSize: '.75rem', color: 'var(--ink-2)' }}>{m.s}</div>
          </div>
        ))}
      </div>

      <div style={{ background: '#fff', border: '1px solid var(--ink-a8)', borderRadius: '12px', padding: '2rem', height: '400px', display: 'flex', flexDirection: 'column' }}>
        <h2 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '2rem' }}>API Request Volume</h2>
        
        {/* Mock Chart Area */}
        <div style={{ flex: 1, position: 'relative', borderBottom: '1px solid var(--ink-a8)', borderLeft: '1px solid var(--ink-a8)', display: 'flex', alignItems: 'flex-end', gap: '2%', padding: '0 1rem' }}>
          {/* Y Axis labels */}
          <div style={{ position: 'absolute', left: '-30px', top: 0, bottom: 0, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', fontSize: '.625rem', color: 'var(--ink-3)' }}>
            <span>5k</span>
            <span>2.5k</span>
            <span>0</span>
          </div>

          {/* Grid lines */}
          <div style={{ position: 'absolute', left: 0, right: 0, top: '50%', borderTop: '1px dashed var(--ink-a8)', zIndex: 0 }} />

          {/* Bars */}
          {[40, 60, 30, 80, 50, 70, 90, 40, 60, 100, 85, 45].map((h, i) => (
            <div key={i} style={{ flex: 1, height: `${h}%`, background: 'var(--ink-a12)', borderRadius: '4px 4px 0 0', position: 'relative', zIndex: 1, transition: 'height .3s' }} />
          ))}
        </div>
      </div>
    </div>
  );
}
