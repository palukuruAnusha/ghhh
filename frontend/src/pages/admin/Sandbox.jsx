import React, { useState } from 'react';

const RAW = JSON.stringify({
  transaction_id: 'TXN_8819A',
  customer_name: 'Rajesh Kumar Mehta',
  pan_number: 'AABPK7861M',
  account_id: 'ACC_00291',
  amount_inr: 985000,
  beneficiary: 'Priya Enterprises Pvt Ltd',
  aadhar_id: '4421 8812 9932',
}, null, 2);

const MASKED = {
  maskedPayload: {
    transaction_id: 'TXN_8819A',
    customer_name: '[[PII_0]]',
    pan_number: '[[PII_1]]',
    account_id: '[[ID_0]]',
    amount_inr: 985000,
    beneficiary: '[[PII_2]]',
    aadhar_id: '[[PII_3]]',
  },
  tokenMap: {
    '[[PII_0]]': 'Rajesh Kumar Mehta',
    '[[PII_1]]': 'AABPK7861M',
    '[[PII_2]]': 'Priya Enterprises Pvt Ltd',
    '[[PII_3]]': '4421 8812 9932',
    '[[ID_0]]':  'ACC_00291',
  },
  latency: '11ms',
  engine: 'Presidio + Custom Regex',
};

export default function Sandbox() {
  const [output, setOutput] = useState(null);
  const [loading, setLoading] = useState(false);

  const run = () => {
    setLoading(true);
    setTimeout(() => { setLoading(false); setOutput(MASKED); }, 900);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 48px)', margin: '-2.5rem -2rem', overflow: 'hidden' }}>

      {/* Header */}
      <div style={{ padding: '1.5rem 2rem', borderBottom: '1px solid rgba(255,255,255,.05)', background: '#0C0C0C', flexShrink: 0 }}>
        <h1 style={{ fontSize: '1.25rem', fontWeight: 600, color: '#fff', letterSpacing: '-.02em', marginBottom: '4px' }}>Security & Masking Sandbox</h1>
        <p style={{ color: 'rgba(255,255,255,.38)', fontSize: '.875rem' }}>Test the deterministic PII tokenization engine before deploying custom schema maps.</p>
      </div>

      {/* Split */}
      <div style={{ display: 'flex', flex: 1, minHeight: 0 }}>

        {/* Left: Input */}
        <div style={{ flex: 1, borderRight: '1px solid rgba(255,255,255,.05)', display: 'flex', flexDirection: 'column', background: '#070707' }}>
          <div style={{ padding: '.75rem 1.5rem', borderBottom: '1px solid rgba(255,255,255,.05)', fontSize: '.5625rem', fontWeight: 700, letterSpacing: '.14em', textTransform: 'uppercase', color: 'rgba(255,255,255,.22)', background: '#0C0C0C', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span>Raw JSON Payload</span>
            <span style={{ fontFamily: 'var(--mono)', fontSize: '.5rem', color: 'rgba(255,255,255,.18)' }}>EDITABLE</span>
          </div>
          <textarea
            defaultValue={RAW}
            style={{ flex: 1, background: 'transparent', border: 'none', resize: 'none', outline: 'none', padding: '1.5rem', fontFamily: 'var(--mono)', fontSize: '.8125rem', color: 'rgba(255,255,255,.65)', lineHeight: 1.75 }}
          />
          <div style={{ padding: '1rem 1.5rem', borderTop: '1px solid rgba(255,255,255,.05)', background: '#0C0C0C' }}>
            <button onClick={run} disabled={loading}
              style={{ padding: '.625rem 1.5rem', background: loading ? 'rgba(107,29,47,.4)' : 'var(--wine)', border: 'none', borderRadius: '8px', color: '#fff', fontSize: '.875rem', fontWeight: 600, cursor: loading ? 'wait' : 'pointer', fontFamily: 'var(--sans)', transition: 'all .2s', boxShadow: loading ? 'none' : '0 4px 20px rgba(107,29,47,.5)', display: 'flex', alignItems: 'center', gap: '8px' }}
              onMouseEnter={e => { if (!loading) e.currentTarget.style.transform = 'translateY(-2px)'; }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'none'; }}>
              {loading ? (
                <>
                  <span style={{ width: 14, height: 14, border: '2px solid rgba(255,255,255,.3)', borderTopColor: '#fff', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.7s linear infinite' }} />
                  Masking…
                </>
              ) : 'Run Tokenization →'}
            </button>
          </div>
        </div>

        {/* Right: Output */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: '#050505' }}>
          <div style={{ padding: '.75rem 1.5rem', borderBottom: '1px solid rgba(255,255,255,.05)', fontSize: '.5625rem', fontWeight: 700, letterSpacing: '.14em', textTransform: 'uppercase', color: 'rgba(255,255,255,.22)', background: '#0C0C0C', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span>Masked Output</span>
            {output && <span style={{ fontFamily: 'var(--mono)', fontSize: '.5rem', color: '#10b981' }}>LATENCY: {output.latency}</span>}
          </div>

          <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem' }}>
            {!output ? (
              <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: '12px' }}>
                <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'rgba(255,255,255,.04)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,.25)" strokeWidth="1.5"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                </div>
                <p style={{ fontSize: '.8125rem', color: 'rgba(255,255,255,.22)', fontFamily: 'var(--mono)' }}>Awaiting tokenization run…</p>
              </div>
            ) : (
              <div style={{ animation: 'fade-up .35s ease both' }}>
                {/* Masked Payload */}
                <div style={{ marginBottom: '1.5rem' }}>
                  <div style={{ fontSize: '.5625rem', fontWeight: 700, letterSpacing: '.14em', textTransform: 'uppercase', color: 'rgba(255,255,255,.22)', marginBottom: '.75rem' }}>Masked Payload → LLM</div>
                  <pre style={{ fontFamily: 'var(--mono)', fontSize: '.8125rem', color: 'rgba(255,255,255,.65)', lineHeight: 1.75, whiteSpace: 'pre-wrap', background: 'rgba(255,255,255,.025)', border: '1px solid rgba(255,255,255,.06)', borderRadius: '8px', padding: '1rem', margin: 0 }}>
                    {JSON.stringify(output.maskedPayload, null, 2)}
                  </pre>
                </div>

                {/* Token map */}
                <div>
                  <div style={{ fontSize: '.5625rem', fontWeight: 700, letterSpacing: '.14em', textTransform: 'uppercase', color: 'rgba(255,255,255,.22)', marginBottom: '.75rem' }}>Token Vault (Server-side only)</div>
                  <div style={{ border: '1px solid rgba(107,29,47,.25)', borderRadius: '8px', overflow: 'hidden', background: 'rgba(107,29,47,.05)' }}>
                    {Object.entries(output.tokenMap).map(([tok, val], i, arr) => (
                      <div key={tok} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', padding: '.75rem 1rem', borderBottom: i < arr.length - 1 ? '1px solid rgba(107,29,47,.15)' : 'none' }}>
                        <span style={{ fontFamily: 'var(--mono)', fontSize: '.75rem', color: 'var(--wine-light)', fontWeight: 600 }}>{tok}</span>
                        <span style={{ fontFamily: 'var(--mono)', fontSize: '.75rem', color: 'rgba(255,255,255,.45)' }}>{val}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
