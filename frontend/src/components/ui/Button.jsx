import React from 'react';

export function Button({ 
  children, 
  variant = 'primary', 
  size = 'md', 
  icon, 
  onClick, 
  className = '', 
  style = {},
  disabled = false,
  loading = false
}) {
  const baseStyle = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    borderRadius: '8px',
    fontWeight: 500,
    fontFamily: 'var(--sans)',
    transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
    cursor: disabled ? 'not-allowed' : 'pointer',
    border: 'none',
    whiteSpace: 'nowrap',
    userSelect: 'none',
    opacity: disabled ? 0.5 : 1,
    ...style
  };

  const variants = {
    primary: {
      background: 'var(--wine)',
      color: '#fff',
      boxShadow: '0 4px 12px var(--wine-a20)',
    },
    secondary: {
      background: 'rgba(255,255,255,0.05)',
      color: 'rgba(255,255,255,0.8)',
      boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.08)',
    },
    ghost: {
      background: 'transparent',
      color: 'rgba(255,255,255,0.6)',
    },
    danger: {
      background: 'rgba(239,68,68,0.1)',
      color: '#f87171',
      boxShadow: 'inset 0 0 0 1px rgba(239,68,68,0.2)',
    },
    ink: {
      background: 'var(--ink)',
      color: 'var(--paper)',
    }
  };

  const sizes = {
    sm: { padding: '6px 12px', fontSize: '0.75rem' },
    md: { padding: '10px 18px', fontSize: '0.875rem' },
    lg: { padding: '14px 24px', fontSize: '0.9375rem' },
  };

  const v = variants[variant] || variants.primary;
  const s = sizes[size] || sizes.md;

  const combinedStyle = { ...baseStyle, ...v, ...s };

  return (
    <button 
      onClick={onClick} 
      className={`ui-btn ${className}`}
      disabled={disabled || loading}
      style={combinedStyle}
      onMouseEnter={e => {
        if (disabled) return;
        if (variant === 'primary') {
          e.currentTarget.style.background = 'var(--wine-light)';
          e.currentTarget.style.transform = 'translateY(-1px)';
          e.currentTarget.style.boxShadow = '0 8px 24px var(--wine-glow)';
        } else if (variant === 'secondary') {
          e.currentTarget.style.background = 'rgba(255,255,255,0.08)';
          e.currentTarget.style.color = '#fff';
        } else if (variant === 'ghost') {
          e.currentTarget.style.background = 'rgba(255,255,255,0.04)';
          e.currentTarget.style.color = '#fff';
        }
      }}
      onMouseLeave={e => {
        if (disabled) return;
        e.currentTarget.style.background = combinedStyle.background;
        e.currentTarget.style.transform = 'none';
        e.currentTarget.style.boxShadow = combinedStyle.boxShadow || 'none';
        e.currentTarget.style.color = combinedStyle.color;
      }}
    >
      {loading ? (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" style={{ animation: 'spin 1s linear infinite' }}>
          <path d="M21 12a9 9 0 1 1-6.219-8.56" />
        </svg>
      ) : icon}
      {children}
    </button>
  );
}
