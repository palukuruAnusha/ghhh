import { Outlet, Link, useLocation } from 'react-router-dom';
import { logoutApi } from '../../api';

export default function AdminLayout() {
  const location = useLocation();

  const NAV_ITEMS = [
    { path: '/admin/verification', label: 'Verification Queue' },
    { path: '/admin/directory',    label: 'Tenant Directory' },
    { path: '/admin/telemetry',    label: 'System Telemetry' },
    { path: '/admin/sandbox',      label: 'Masking Sandbox' },
  ];

  return (
    <div style={{ display: 'flex', minHeight: '100svh', background: 'var(--paper)' }}>
      {/* Super Admin Sidebar - Dark theme to differentiate from client portal */}
      <aside style={{ width: '260px', background: 'var(--ink-dark)', color: 'var(--white)', display: 'flex', flexDirection: 'column', borderRight: '1px solid var(--border-strong)' }}>
        <div style={{ padding: '2rem 1.5rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ width: 24, height: 24, background: 'var(--white)', borderRadius: '6px' }} />
          <div>
            <div style={{ fontWeight: 600, fontSize: '.9375rem', letterSpacing: '-.02em', color: 'var(--text-primary)' }}>Aegis OS</div>
            <div style={{ fontSize: '.6875rem', color: 'var(--text-tertiary)', letterSpacing: '.05em', textTransform: 'uppercase', marginTop: '2px' }}>Super Admin</div>
          </div>
        </div>

        <nav style={{ flex: 1, padding: '0 1rem', display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {NAV_ITEMS.map(item => {
            const active = location.pathname.startsWith(item.path);
            return (
              <Link 
                key={item.path} 
                to={item.path}
                style={{
                  display: 'block', padding: '.75rem 1rem', borderRadius: '8px',
                  fontSize: '.875rem', fontWeight: active ? 500 : 400,
                  color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
                  background: active ? 'rgba(255,255,255,0.06)' : 'transparent',
                  transition: 'all .2s'
                }}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div style={{ padding: '1.5rem', borderTop: '1px solid var(--border-strong)' }}>
          <div style={{ fontSize: '.75rem', color: 'var(--text-secondary)' }}>System Status: <span style={{ color: '#4ade80' }}>All Operational</span></div>
          <a href="#" onClick={(e) => { e.preventDefault(); logoutApi(); }} style={{ display: 'block', marginTop: '1rem', fontSize: '.75rem', color: 'var(--text-tertiary)', textDecoration: 'underline' }}>Sign Out</a>
        </div>
      </aside>

      {/* Main Content Area */}
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <header style={{ height: '64px', borderBottom: '1px solid var(--ink-a8)', display: 'flex', alignItems: 'center', padding: '0 2.5rem', background: 'var(--white)' }}>
          <div style={{ fontSize: '.875rem', fontWeight: 500, color: 'var(--ink)' }}>
            Command Center
          </div>
        </header>
        
        <div style={{ flex: 1, overflowY: 'auto', padding: '2.5rem' }}>
          <Outlet />
        </div>
      </main>
    </div>
  );
}
