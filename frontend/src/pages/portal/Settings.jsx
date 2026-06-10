import { useState, useEffect } from 'react';
import { fetchApi } from '../../api';

export default function Settings() {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadSettings = async () => {
    try {
      setLoading(true);
      const data = await fetchApi('/settings');
      setSettings(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const handleUpdateWebhook = async (e) => {
    e.preventDefault();
    const url = e.target.webhook.value;
    try {
      await fetchApi('/settings/webhook', {
        method: 'PUT',
        body: JSON.stringify({ webhook_url: url })
      });
      loadSettings();
      alert('Webhook updated successfully.');
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) return <div>Loading...</div>;
  if (!settings) return <div>Failed to load settings.</div>;

  return (
    <div style={{ maxWidth: '600px' }}>
      <h2 style={{ marginBottom: '24px' }}>Organization Settings</h2>
      
      <div style={{ padding: '24px', background: 'var(--white)', border: '1px solid var(--ink-a8)', borderRadius: '8px', marginBottom: '24px' }}>
        <h3>Webhook Configuration</h3>
        <p style={{ color: 'var(--ink-2)', marginBottom: '16px' }}>Configure where Aegis sends notifications when reports are ready.</p>
        <form onSubmit={handleUpdateWebhook} style={{ display: 'flex', gap: '8px' }}>
          <input 
            type="url" 
            name="webhook" 
            defaultValue={settings.webhook_url || ''} 
            placeholder="https://your-bank.com/api/webhooks/aegis"
            style={{ flex: 1, padding: '8px 12px', border: '1px solid var(--ink-a8)', borderRadius: '4px' }}
          />
          <button type="submit" style={{ background: 'var(--ink)', color: 'var(--white)', padding: '8px 16px', borderRadius: '4px', border: 'none', cursor: 'pointer' }}>Save</button>
        </form>
      </div>
      
      <div style={{ padding: '24px', background: 'var(--white)', border: '1px solid var(--ink-a8)', borderRadius: '8px' }}>
        <h3>Security</h3>
        <p style={{ color: 'var(--ink-2)' }}>IP whitelisting and API key rotation are currently managed via support. Please contact your account manager for assistance.</p>
      </div>
    </div>
  );
}