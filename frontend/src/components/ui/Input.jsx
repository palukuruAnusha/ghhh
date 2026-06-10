import React from 'react';

export function Input({ 
  label, 
  error, 
  type = 'text', 
  placeholder, 
  value, 
  onChange, 
  className = '', 
  style = {},
  prefix,
  suffix,
  mono = false,
  ...props 
}) {
  return (
    <div className={`ui-input-group ${className}`} style={{ width: '100%', ...style }}>
      {label && (
        <label style={{ 
          display: 'block', 
          fontSize: '0.6875rem', 
          fontWeight: 700, 
          letterSpacing: '0.06em', 
          textTransform: 'uppercase', 
          color: 'rgba(255,255,255,0.3)', 
          marginBottom: '8px' 
        }}>
          {label}
        </label>
      )}
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
        {prefix && (
          <div style={{ position: 'absolute', left: '12px', color: 'rgba(255,255,255,0.3)', display: 'flex' }}>
            {prefix}
          </div>
        )}
        <input
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          style={{
            width: '100%',
            padding: `10px ${suffix ? '40px' : '14px'} 10px ${prefix ? '40px' : '14px'}`,
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: '8px',
            color: '#fff',
            fontSize: '0.9375rem',
            fontFamily: mono ? 'var(--mono)' : 'var(--sans)',
            outline: 'none',
            transition: 'all 0.2s ease',
            boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.05)',
          }}
          onFocus={e => {
            e.target.style.borderColor = 'var(--wine-light)';
            e.target.style.background = 'rgba(255,255,255,0.05)';
            e.target.style.boxShadow = 'inset 0 2px 4px rgba(0,0,0,0.05), 0 0 0 3px var(--wine-a20)';
          }}
          onBlur={e => {
            e.target.style.borderColor = 'rgba(255,255,255,0.08)';
            e.target.style.background = 'rgba(255,255,255,0.03)';
            e.target.style.boxShadow = 'inset 0 2px 4px rgba(0,0,0,0.05)';
          }}
          {...props}
        />
        {suffix && (
          <div style={{ position: 'absolute', right: '12px', color: 'rgba(255,255,255,0.3)', display: 'flex' }}>
            {suffix}
          </div>
        )}
      </div>
      {error && (
        <div style={{ fontSize: '0.75rem', color: '#f87171', marginTop: '6px' }}>
          {error}
        </div>
      )}
    </div>
  );
}
