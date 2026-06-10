import { useState, useEffect } from 'react';
import { fetchApi } from '../../api';

export default function VerificationQueue() {
  const [orgs, setOrgs] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadOrgs = async () => {
    try {
      setLoading(true);
      const data = await fetchApi('/admin/organizations');
      setOrgs(data.filter(o => o.status === 'PENDING'));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrgs();
  }, []);

  const handleAction = async (id, action) => {
    try {
      await fetchApi(`/admin/organizations/${id}/${action}`, { method: 'PUT' });
      loadOrgs();
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      <h2 style={{ marginBottom: '24px' }}>Verification Queue</h2>
      {orgs.length === 0 ? (
        <p>No pending organizations.</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {orgs.map(org => (
            <div key={org.id} style={{ padding: '16px', background: 'var(--white)', border: '1px solid var(--ink-a8)', borderRadius: '8px' }}>
              <h3>{org.name}</h3>
              <p>Contact: {org.contact_email}</p>
              <div style={{ marginTop: '16px', display: 'flex', gap: '8px' }}>
                <button onClick={() => handleAction(org.id, 'approve')} style={{ background: 'var(--ink)', color: 'var(--white)', padding: '8px 16px', borderRadius: '4px', border: 'none', cursor: 'pointer' }}>Approve</button>
                <button onClick={() => handleAction(org.id, 'reject')} style={{ background: 'var(--white)', color: 'var(--ink)', padding: '8px 16px', borderRadius: '4px', border: '1px solid var(--ink)', cursor: 'pointer' }}>Reject</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}