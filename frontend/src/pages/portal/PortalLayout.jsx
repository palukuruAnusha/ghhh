import { Outlet, Navigate, Link } from 'react-router-dom';

export default function PortalLayout() {
  const role = localStorage.getItem('user_role');

  // if (!role) {
  //   return <Navigate to="/auth/login" replace />;
  // }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--surface)' }}>
      <aside style={{ width: '250px', background: 'var(--paper)', borderRight: '1px solid var(--ink-a8)', padding: '24px', display: 'flex', flexDirection: 'column' }}>
        <div style={{ fontWeight: 600, fontSize: '18px', color: 'var(--ink)', marginBottom: '32px' }}>Aegis Portal</div>
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <Link to="/portal/overview" style={{ textDecoration: 'none', color: 'var(--ink-2)', padding: '8px 12px', borderRadius: '6px' }}>Overview</Link>
          <Link to="/portal/queue" style={{ textDecoration: 'none', color: 'var(--ink-2)', padding: '8px 12px', borderRadius: '6px' }}>Review Queue</Link>
          <Link to="/portal/settings" style={{ textDecoration: 'none', color: 'var(--ink-2)', padding: '8px 12px', borderRadius: '6px' }}>Settings</Link>
        </nav>
      </aside>
      <main style={{ flex: 1, padding: '32px', overflowY: 'auto' }}>
        <Outlet />
      </main>
    </div>
  );
}