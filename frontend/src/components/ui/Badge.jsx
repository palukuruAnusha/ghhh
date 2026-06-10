import React from 'react';

export function Badge({ children, variant = 'default', dot = false, className = '', style = {} }) {
  const VARIANTS = {
    default: { 
      bg: 'rgba(255,255,255,0.04)', 
      color: 'var(--text-secondary)', 
      border: 'var(--border-subtle)', 
      dotColor: 'var(--text-tertiary)' 
    },
    success: { 
      bg: 'rgba(34,197,94,0.08)', 
      color: '#4ade80', 
      border: 'rgba(34,197,94,0.15)', 
      dotColor: '#22c55e' 
    },
    warning: { 
      bg: 'rgba(234,179,8,0.08)', 
      color: '#facc15', 
      border: 'rgba(234,179,8,0.15)', 
      dotColor: '#eab308' 
    },
    danger:  { 
      bg: 'rgba(239,68,68,0.08)', 
      color: '#f87171', 
      border: 'rgba(239,68,68,0.15)', 
      dotColor: '#ef4444' 
    },
    wine:    { 
      bg: 'var(--wine-a20)', 
      color: '#ffb3c6', 
      border: 'rgba(124, 26, 48, 0.4)', 
      dotColor: '#ff8fa3',
      shadow: '0 0 12px var(--wine-a20)'
    }
  };

  const v = VARIANTS[variant] || VARIANTS.default;

  return (
    <span className={`ui-badge ${className}`} style={{
      display: 'inline-flex', alignItems: 'center', gap: '6px',
      padding: '4px 10px', borderRadius: '100px',
      background: v.bg,
      boxShadow: `inset 0 0 0 1px ${v.border}${v.shadow ? `, ${v.shadow}` : ''}`,
      color: v.color,
      fontFamily: 'var(--mono)',
      fontSize: '0.625rem', fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase',
      ...style
    }}>
      {dot && (
        <div style={{ 
          width: 4, height: 4, borderRadius: '50%', background: v.dotColor, flexShrink: 0,
          boxShadow: `0 0 6px ${v.dotColor}`
        }} />
      )}
      {children}
    </span>
  );
}
