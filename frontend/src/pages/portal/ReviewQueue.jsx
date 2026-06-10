import { useState, useEffect } from 'react';
import { fetchApi } from '../../api';

export default function ReviewQueue() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadReports = async () => {
    try {
      setLoading(true);
      const data = await fetchApi('/reports');
      setReports(data.filter(r => r.status === 'READY'));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReports();
  }, []);

  const handleAction = async (id, action) => {
    try {
      await fetchApi(`/reports/${id}/${action}`, { method: 'PUT' });
      loadReports();
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      <h2 style={{ marginBottom: '24px' }}>Review Queue</h2>
      {reports.length === 0 ? (
        <p>No reports ready for review.</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {reports.map(report => (
            <div key={report.id} style={{ padding: '24px', background: 'var(--white)', border: '1px solid var(--ink-a8)', borderRadius: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
                <h3 style={{ margin: 0 }}>Alert {report.alert_id}</h3>
                <span style={{ fontSize: '12px', background: 'var(--ink-a8)', padding: '4px 8px', borderRadius: '4px' }}>{report.status}</span>
              </div>
              <p style={{ color: 'var(--ink-2)', marginBottom: '24px' }}>
                {report.final_sar_content || 'No content generated.'}
              </p>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button onClick={() => handleAction(report.id, 'file')} style={{ background: 'var(--ink)', color: 'var(--white)', padding: '8px 16px', borderRadius: '4px', border: 'none', cursor: 'pointer' }}>File with FinCEN</button>
                <button onClick={() => handleAction(report.id, 'reject')} style={{ background: 'var(--white)', color: 'var(--ink)', padding: '8px 16px', borderRadius: '4px', border: '1px solid var(--ink)', cursor: 'pointer' }}>Dismiss / Reject</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}