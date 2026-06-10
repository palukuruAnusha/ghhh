import { useState, useEffect } from 'react';
import { fetchApi } from '../../api';

export default function TenantDirectory() {
  const [orgs, setOrgs] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadOrgs = async () => {
    try {
      setLoading(true);
      const data = await fetchApi('/admin/organizations');
      setOrgs(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrgs();
  }, []);

  const handleToggleSuspend = async (id) => {
    try {
      await fetchApi(`/admin/organizations/${id}/suspend`, { method: 'PUT' });
      loadOrgs();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this organization?')) return;
    try {
      await fetchApi(`/admin/organizations/${id}`, { method: 'DELETE' });
      loadOrgs();
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      <h2 style={{ marginBottom: '24px' }}>Tenant Directory</h2>
      <table style={{ width: '100%', borderCollapse: 'collapse', background: 'var(--white)' }}>
        <thead>
          <tr style={{ borderBottom: '2px solid var(--ink)', textAlign: 'left' }}>
            <th style={{ padding: '12px' }}>Name</th>
            <th style={{ padding: '12px' }}>Email</th>
            <th style={{ padding: '12px' }}>Status</th>
            <th style={{ padding: '12px' }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {orgs.map(org => (
            <tr key={org.id} style={{ borderBottom: '1px solid var(--ink-a8)' }}>
              <td style={{ padding: '12px' }}>{org.name}</td>
              <td style={{ padding: '12px' }}>{org.contact_email}</td>
              <td style={{ padding: '12px' }}>{org.status}</td>
              <td style={{ padding: '12px', display: 'flex', gap: '8px' }}>
                <button onClick={() => handleToggleSuspend(org.id)} style={{ padding: '4px 8px', cursor: 'pointer' }}>
                  {org.status === 'SUSPENDED' ? 'Unsuspend' : 'Suspend'}
                </button>
                <button onClick={() => handleDelete(org.id)} style={{ padding: '4px 8px', color: 'red', cursor: 'pointer' }}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}