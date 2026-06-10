import React from 'react';

export function Table({ headers, children, className = '', style = {} }) {
  return (
    <div style={{ 
      width: '100%', 
      overflowX: 'auto', 
      background: 'rgba(255,255,255,0.01)', 
      border: '1px solid rgba(255,255,255,0.04)', 
      borderRadius: '12px',
      ...style 
    }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
        <thead>
          <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
            {headers.map((h, i) => (
              <th key={i} style={{ 
                padding: '16px 24px', 
                fontSize: '0.625rem', 
                fontWeight: 700, 
                letterSpacing: '0.1em', 
                textTransform: 'uppercase', 
                color: 'rgba(255,255,255,0.25)' 
              }}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {children}
        </tbody>
      </table>
    </div>
  );
}

export function TableRow({ children, onClick, className = '', style = {} }) {
  return (
    <tr 
      onClick={onClick}
      style={{ 
        borderBottom: '1px solid rgba(255,255,255,0.03)', 
        transition: 'background 0.2s ease',
        cursor: onClick ? 'pointer' : 'default',
        ...style 
      }}
      onMouseEnter={e => {
        if (onClick) e.currentTarget.style.background = 'rgba(255,255,255,0.02)';
      }}
      onMouseLeave={e => {
        if (onClick) e.currentTarget.style.background = 'transparent';
      }}
    >
      {children}
    </tr>
  );
}

export function TableCell({ children, className = '', style = {} }) {
  return (
    <td style={{ padding: '20px 24px', fontSize: '0.875rem', color: 'rgba(255,255,255,0.8)', ...style }}>
      {children}
    </td>
  );
}
