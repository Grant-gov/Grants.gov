import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/dashboard';
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      await login(form.email, form.password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.response?.data?.error || 'Sign in failed. Please try again.');
    } finally { setLoading(false); }
  };

  return (
    <div style={{ background: 'var(--gray-50)', minHeight: '80vh', display: 'flex', alignItems: 'center', padding: '48px 0' }}>
      <div className="container-sm">
        <div style={{ background: '#fff', border: '1px solid var(--gray-200)', borderRadius: '8px', padding: '48px', boxShadow: 'var(--shadow-md)' }}>
          <div style={{ textAlign: 'center', marginBottom: '32px' }}>
            <div style={{ fontFamily: 'var(--font-serif)', fontSize: '28px', fontWeight: 700, color: 'var(--navy)', marginBottom: '4px' }}>
              Grants<span style={{ color: 'var(--gray-500)' }}>.gov</span>
            </div>
            <h1 style={{ fontSize: '22px', marginBottom: '8px' }}>Sign in to your account</h1>
            <p style={{ color: 'var(--gray-600)', fontSize: '15px' }}>Access your applications and saved grants</p>
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="email">Email address</label>
              <input id="email" type="email" autoComplete="email" required
                value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} />
            </div>
            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input id="password" type="password" autoComplete="current-password" required
                value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))} />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '12px', fontSize: '16px' }} disabled={loading}>
              {loading ? 'Signing in…' : 'Sign In'}
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: '24px', fontSize: '14px', color: 'var(--gray-600)' }}>
            Don't have an account? <Link to="/register" style={{ fontWeight: 600 }}>Register for free</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
