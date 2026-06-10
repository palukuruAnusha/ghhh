import React, { useState } from 'react';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';

const DEFAULT_JSON = {
  "transaction_id": "TXN_99182",
  "customer_name": "Rahul Sharma",
  "pan_number": "ABCDE1234F",
  "amount_inr": 980000,
  "account_no": "1002993881",
  "location": "Mumbai, MH",
  "timestamp": "2026-06-09T10:20:00Z"
};

export function SchemaMapper() {
  const [piiKeys, setPiiKeys] = useState(['customer_name', 'pan_number', 'account_no']);
  const [idKeys, setIdKeys] = useState(['transaction_id']);
  const [metricKeys, setMetricKeys] = useState(['amount_inr']);
  
  const [inputKey, setInputKey] = useState('');
  const [activeType, setActiveType] = useState('PII'); // PII, ID, METRIC

  const addKey = () => {
    if (!inputKey) return;
    if (activeType === 'PII') setPiiKeys([...new Set([...piiKeys, inputKey])]);
    if (activeType === 'ID') setIdKeys([...new Set([...idKeys, inputKey])]);
    if (activeType === 'METRIC') setMetricKeys([...new Set([...metricKeys, inputKey])]);
    setInputKey('');
  };

  const removeKey = (k, type) => {
    if (type === 'PII') setPiiKeys(piiKeys.filter(x => x !== k));
    if (type === 'ID') setIdKeys(idKeys.filter(x => x !== k));
    if (type === 'METRIC') setMetricKeys(metricKeys.filter(x => x !== k));
  };

  const processJson = (json) => {
    const result = { ...json };
    piiKeys.forEach(k => {
      if (result[k]) result[k] = `[MASKED_${k.toUpperCase()}]`;
    });
    return result;
  };

  const processed = processJson(DEFAULT_JSON);

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginTop: '1.5rem' }}>
      
      {/* Configuration */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        
        {/* Input area */}
        <div style={{ background: 'rgba(255,255,255,0.02)', padding: '1.5rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
          <div style={{ display: 'flex', gap: '8px', marginBottom: '1.5rem' }}>
            {['PII', 'ID', 'METRIC'].map(t => (
              <button 
                key={t}
                onClick={() => setActiveType(t)}
                style={{
                  flex: 1, padding: '8px', borderRadius: '6px', fontSize: '0.6875rem', fontWeight: 700,
                  background: activeType === t ? 'rgba(255,255,255,0.08)' : 'transparent',
                  color: activeType === t ? '#fff' : 'rgba(255,255,255,0.3)',
                  border: activeType === t ? '1px solid rgba(255,255,255,0.1)' : '1px solid transparent',
                  cursor: 'pointer', transition: 'all 0.2s'
                }}
              >
                {t}
              </button>
            ))}
          </div>
          
          <div style={{ display: 'flex', gap: '8px' }}>
            <input 
              value={inputKey}
              onChange={e => setInputKey(e.target.value)}
              placeholder={`Add ${activeType} key...`}
              style={{
                flex: 1, background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: '8px', padding: '10px 14px', color: '#fff', fontSize: '0.875rem',
                fontFamily: 'var(--mono)', outline: 'none'
              }}
              onKeyDown={e => e.key === 'Enter' && addKey()}
            />
            <Button size="sm" onClick={addKey}>Add</Button>
          </div>
        </div>

        {/* Mappings */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {[
            { label: 'Masked (PII)', keys: piiKeys, type: 'PII', color: '#f87171' },
            { label: 'Identifiers', keys: idKeys, type: 'ID', color: '#3b82f6' },
            { label: 'Metrics', keys: metricKeys, type: 'METRIC', color: '#10b981' },
          ].map(group => (
            <div key={group.label}>
              <div style={{ fontSize: '0.625rem', fontWeight: 700, color: 'rgba(255,255,255,0.25)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '12px' }}>
                {group.label}
              </div>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {group.keys.map(k => (
                  <span 
                    key={k} 
                    onClick={() => removeKey(k, group.type)}
                    style={{ 
                      fontSize: '0.75rem', padding: '4px 10px', borderRadius: '6px', 
                      background: 'rgba(255,255,255,0.04)', color: 'rgba(255,255,255,0.7)',
                      border: '1px solid rgba(255,255,255,0.08)', cursor: 'pointer',
                      display: 'flex', alignItems: 'center', gap: '6px'
                    }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor = group.color; e.currentTarget.style.color = group.color; }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'; e.currentTarget.style.color = 'rgba(255,255,255,0.7)'; }}
                  >
                    {k} <span style={{ opacity: 0.3 }}>×</span>
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Preview */}
      <div style={{ background: '#000', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '12px 1.5rem', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'rgba(255,255,255,0.3)' }}>Transformation Preview</span>
          <Badge variant="success" dot>Secure</Badge>
        </div>
        <div style={{ flex: 1, padding: '1.5rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1px', background: 'rgba(255,255,255,0.05)' }}>
          <div style={{ background: '#000', padding: '1rem' }}>
            <div style={{ fontSize: '0.625rem', color: 'rgba(255,255,255,0.2)', marginBottom: '1rem', textTransform: 'uppercase' }}>Inbound (Raw)</div>
            <pre style={{ margin: 0, fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)', fontFamily: 'var(--mono)', lineHeight: 1.6 }}>
              {JSON.stringify(DEFAULT_JSON, null, 2)}
            </pre>
          </div>
          <div style={{ background: '#000', padding: '1rem' }}>
            <div style={{ fontSize: '0.625rem', color: 'rgba(255,255,255,0.2)', marginBottom: '1rem', textTransform: 'uppercase' }}>Outbound (Masked)</div>
            <pre style={{ margin: 0, fontSize: '0.75rem', color: '#10b981', fontFamily: 'var(--mono)', lineHeight: 1.6 }}>
              {JSON.stringify(processed, null, 2)}
            </pre>
          </div>
        </div>
      </div>

    </div>
  );
}
