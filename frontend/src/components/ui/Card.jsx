import React, { useState } from 'react';

export function Card({ children, className = '', style = {}, noPadding = false, interactive = false }) {
  const [hover, setHover] = useState(false);

  return (
    <div 
      className={`ui-card ${className}`} 
      onMouseEnter={() => interactive && setHover(true)}
      onMouseLeave={() => interactive && setHover(false)}
      style={{
        background: 'var(--bg-elevated)',
        borderRadius: '16px',
        overflow: 'hidden',
        padding: noPadding ? '0' : 'var(--space-6)',
        boxShadow: hover && interactive 
          ? 'inset 0 0 0 1px rgba(255,255,255,0.06), 0 8px 32px rgba(0,0,0,0.4)' 
          : 'inset 0 0 0 1px var(--border-subtle), 0 4px 24px rgba(0,0,0,0.3)',
        transform: hover && interactive ? 'translateY(-2px)' : 'none',
        transition: 'all 0.4s var(--ease)',
        position: 'relative',
        ...style
      }}
    >
      {/* Subtle organic light bloom when interactive */}
      {interactive && (
        <div style={{
          position: 'absolute', top: 0, left: 0, right: 0, height: '100%',
          background: 'radial-gradient(ellipse at top, rgba(255,255,255,0.03), transparent 70%)',
          opacity: hover ? 1 : 0,
          transition: 'opacity 0.6s var(--ease)',
          pointerEvents: 'none'
        }} />
      )}
      <div style={{ position: 'relative', zIndex: 1 }}>
        {children}
      </div>
    </div>
  );
}

export function CardHeader({ title, subtitle, action, className = '', style = {}, noBorder = false }) {
  return (
    <div className={`ui-card-header ${className}`} style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      paddingBottom: noBorder ? '0' : 'var(--space-4)', 
      marginBottom: noBorder ? 'var(--space-3)' : 'var(--space-4)',
      borderBottom: noBorder ? 'none' : '1px solid var(--border-subtle)',
      ...style
    }}>
      <div>
        <h3 style={{ fontSize: '1.0625rem', fontWeight: 600, color: 'var(--text-primary)', letterSpacing: '-.02em', margin: 0 }}>{title}</h3>
        {subtitle && <p style={{ fontSize: 'var(--t-sm)', color: 'var(--text-tertiary)', margin: '4px 0 0 0' }}>{subtitle}</p>}
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}
