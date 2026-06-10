import { useState, useEffect } from 'react';
import { fetchApi } from '../../api';
import { Link } from 'react-router-dom';

export default function Overview() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadReports = async () => {
    try {
      setLoading(true);
      const data = await fetchApi('/reports');
      setReports(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReports();
  }, []);

  if (loading) return <div>Loading...</div>;

  const total = reports.length;
  const pending = reports.filter(r => r.status === 'PENDING').length;
  const processing = reports.filter(r => r.status === 'PROCESSING').length;
  const ready = reports.filter(r => r.status === 'READY').length;

  return (
    <div>
      <h2 style={{ marginBottom: '24px' }}>Overview</h2>
      <div style={{ display: 'flex', gap: '16px', marginBottom: '32px' }}>
        <div style={{ flex: 1, padding: '24px', background: 'var(--white)', border: '1px solid var(--ink-a8)', borderRadius: '8px' }}>
          <div style={{ fontSize: '14px', color: 'var(--ink-2)' }}>Total Alerts</div>
          <div style={{ fontSize: '32px', fontWeight: 600 }}>{total}</div>
        </div>
        <div style={{ flex: 1, padding: '24px', background: 'var(--white)', border: '1px solid var(--ink-a8)', borderRadius: '8px' }}>
          <div style={{ fontSize: '14px', color: 'var(--ink-2)' }}>Pending Review</div>
          <div style={{ fontSize: '32px', fontWeight: 600, color: 'var(--ink)' }}>{ready}</div>
        </div>
        <div style={{ flex: 1, padding: '24px', background: 'var(--white)', border: '1px solid var(--ink-a8)', borderRadius: '8px' }}>
          <div style={{ fontSize: '14px', color: 'var(--ink-2)' }}>Processing</div>
          <div style={{ fontSize: '32px', fontWeight: 600, color: 'var(--ink-2)' }}>{pending + processing}</div>
        </div>
      </div>
      <div>
        <h3 style={{ marginBottom: '16px' }}>Recent Alerts</h3>
        {reports.slice(0, 5).map(r => (
          <div key={r.id} style={{ padding: '16px', borderBottom: '1px solid var(--ink-a8)' }}>
            <div><strong>{r.alert_id}</strong> - {r.status}</div>
          </div>
        ))}
        <div style={{ marginTop: '16px' }}>
          <Link to="/portal/queue" style={{ color: 'var(--ink)', fontWeight: 500 }}>Go to Review Queue &rarr;</Link>
        </div>
      </div>
    </div>
  );
}
