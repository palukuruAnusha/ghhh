import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { registerApi } from '../../api';

export default function RegisterPage() {
  const navigate = useNavigate();
  const [orgName, setOrgName] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await registerApi(email, password, fullName, orgName);
      navigate('/portal/overview');
    } catch (err) {
      setError(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100svh', display: 'flex', background: 'var(--paper)' }}>
      {/* Left side: Form */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600 }}>
          <div style={{ width: 20, height: 20, background: 'var(--ink)', borderRadius: '4px' }} />
          Aegis
        </div>
        
        <div style={{ margin: 'auto', width: '100%', maxWidth: '360px' }}>
          <h1 style={{ fontFamily: 'var(--serif)', fontSize: '2.5rem', letterSpacing: '-.02em', marginBottom: '.5rem', lineHeight: 1 }}>
            Join Aegis
          </h1>
          <p style={{ fontSize: '.875rem', color: 'var(--ink-2)', marginBottom: '2rem' }}>
            Request access for your institution. Our team will verify your details within 24 hours.
          </p>
          
          <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {error && <div style={{ color: 'red', fontSize: '0.875rem' }}>{error}</div>}
            
            <div>
              <label style={{ display: 'block', fontSize: '.75rem', fontWeight: 600, color: 'var(--ink-3)', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '.05em' }}>Institution Name</label>
              <input type="text" placeholder="SafeBank Ltd." value={orgName} onChange={e => setOrgName(e.target.value)} style={{ width: '100%', padding: '.75rem 0', border: 'none', borderBottom: '1px solid var(--ink-a12)', background: 'transparent', fontSize: '.9375rem', outline: 'none' }} required />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '.75rem', fontWeight: 600, color: 'var(--ink-3)', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '.05em' }}>Your Full Name</label>
              <input type="text" placeholder="Jane Doe" value={fullName} onChange={e => setFullName(e.target.value)} style={{ width: '100%', padding: '.75rem 0', border: 'none', borderBottom: '1px solid var(--ink-a12)', background: 'transparent', fontSize: '.9375rem', outline: 'none' }} required />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '.75rem', fontWeight: 600, color: 'var(--ink-3)', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '.05em' }}>Work Email</label>
              <input type="email" placeholder="compliance@bank.com" value={email} onChange={e => setEmail(e.target.value)} style={{ width: '100%', padding: '.75rem 0', border: 'none', borderBottom: '1px solid var(--ink-a12)', background: 'transparent', fontSize: '.9375rem', outline: 'none' }} required />
            </div>
            
            <div>
              <label style={{ display: 'block', fontSize: '.75rem', fontWeight: 600, color: 'var(--ink-3)', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '.05em' }}>Password</label>
              <input type="password" placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} style={{ width: '100%', padding: '.75rem 0', border: 'none', borderBottom: '1px solid var(--ink-a12)', background: 'transparent', fontSize: '.9375rem', outline: 'none' }} required minLength={8} />
            </div>
            
            <button type="submit" disabled={loading} className="btn btn-ink" style={{ marginTop: '1rem', width: '100%', justifyContent: 'center' }}>
              {loading ? 'Submitting...' : 'Submit Request'}
            </button>
          </form>
          
          <div style={{ marginTop: '2rem', fontSize: '.8125rem', color: 'var(--ink-2)', textAlign: 'center' }}>
            Already have an account? <Link to="/auth/login" style={{ color: 'var(--ink)', fontWeight: 500 }}>Sign In</Link>
          </div>
        </div>
      </div>
      
      {/* Right side: Abstract visual */}
      <div style={{ flex: 1, background: 'var(--ink)', position: 'relative', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="ledger-grid" style={{ opacity: 0.1 }} />
      </div>
    </div>
  );
}
