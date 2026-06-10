import React, { useState } from 'react';

export function Uploader({ title, description, onUpload }) {
  const [isOver, setIsOver] = useState(false);

  return (
    <div 
      onDragOver={e => { e.preventDefault(); setIsOver(true); }}
      onDragLeave={() => setIsOver(false)}
      onDrop={e => { e.preventDefault(); setIsOver(false); onUpload && onUpload(e.dataTransfer.files); }}
      style={{ 
        border: '1px dashed rgba(255,255,255,0.1)', 
        borderRadius: '16px', 
        padding: '5rem 2rem', 
        textAlign: 'center', 
        background: isOver ? 'rgba(124, 26, 48, 0.05)' : 'rgba(255,255,255,0.01)', 
        borderColor: isOver ? 'var(--wine-light)' : 'rgba(255,255,255,0.1)',
        cursor: 'pointer', 
        transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
      }}
      onMouseEnter={e => {
        if (!isOver) {
          e.currentTarget.style.borderColor = 'rgba(255,255,255,0.2)';
          e.currentTarget.style.background = 'rgba(255,255,255,0.02)';
        }
      }}
      onMouseLeave={e => {
        if (!isOver) {
          e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)';
          e.currentTarget.style.background = 'rgba(255,255,255,0.01)';
        }
      }}
    >
      <div style={{ 
        width: '64px', height: '64px', borderRadius: '50%', 
        background: 'rgba(255,255,255,0.04)', display: 'flex', 
        alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem',
        color: isOver ? 'var(--wine-light)' : 'rgba(255,255,255,0.3)',
        transition: 'all 0.3s'
      }}>
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/></svg>
      </div>
      <h3 style={{ fontSize: '1.25rem', fontWeight: 600, color: '#fff', marginBottom: '0.75rem' }}>{title || 'Upload Policy Manual'}</h3>
      <p style={{ fontSize: '0.9375rem', color: 'rgba(255,255,255,0.3)', maxWidth: '40ch', margin: '0 auto' }}>
        {description || 'Drag and drop your PDF or TXT compliance documents to index them into your isolated vector space.'}
      </p>
    </div>
  );
}
