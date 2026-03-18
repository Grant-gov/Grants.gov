import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '', fullName: '', organization: '', phone: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      await register(form);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || err.response?.data?.errors?.[0]?.msg || 'Registration failed.');
    } finally { setLoading(false); }
  };

  return (
    <div style={{ background: 'var(--gray-50)', minHeight: '80vh', padding: '48px 0' }}>
      <div className="container-sm">
        <div style={{ background: '#fff', border: '1px solid var(--gray-200)', borderRadius: '8px', padding: '48px', boxShadow: 'var(--shadow-md)' }}>
          <div style={{ textAlign: 'center', marginBottom: '32px' }}>
            <div style={{ fontFamily: 'var(--font-serif)', fontSize: '28px', fontWeight: 700, color: 'var(--navy)', marginBottom: '4px' }}>
              Grants<span style={{ color: 'var(--gray-500)' }}>.gov</span>
            </div>
            <h1 style={{ fontSize: '22px', marginBottom: '8px' }}>Create your account</h1>
            <p style={{ color: 'var(--gray-600)', fontSize: '15px' }}>Free to register. No application fees.</p>
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Full Name *</label>
              <input type="text" required value={form.fullName} onChange={set('fullName')} placeholder="Jane Smith" />
            </div>
            <div className="form-group">
              <label>Email Address *</label>
              <input type="email" required value={form.email} onChange={set('email')} placeholder="jane@organization.gov" />
            </div>
            <div className="form-group">
              <label>Password *</label>
              <input type="password" required minLength={8} value={form.password} onChange={set('password')} />
              <div className="hint">Minimum 8 characters</div>
            </div>
            <div className="form-group">
              <label>Organization</label>
              <input type="text" value={form.organization} onChange={set('organization')} placeholder="Optional" />
            </div>
            <div className="form-group">
              <label>Phone Number</label>
              <input type="tel" value={form.phone} onChange={set('phone')} placeholder="Optional" />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '12px', fontSize: '16px' }} disabled={loading}>
              {loading ? 'Creating account…' : 'Create Account'}
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: '24px', fontSize: '14px', color: 'var(--gray-600)' }}>
            Already have an account? <Link to="/login" style={{ fontWeight: 600 }}>Sign in</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
