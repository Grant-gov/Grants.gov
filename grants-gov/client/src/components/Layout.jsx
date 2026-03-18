import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useState } from 'react';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => { logout(); navigate('/'); };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <a href="#main-content" className="skip-link">Skip to main content</a>

      {/* Gov banner */}
      <div style={{ background: '#1b1b1b', color: '#fff', padding: '4px 0', fontSize: '12px' }}>
        <div className="container" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span>🇺🇸</span>
          <span style={{ opacity: .8 }}>An official website of the United States government</span>
        </div>
      </div>

      {/* Header */}
      <header style={{ background: 'var(--navy)', color: '#fff', borderBottom: '4px solid var(--red)' }}>
        <div className="container" style={{ padding: '0 24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 0' }}>
            <Link to="/" style={{ textDecoration: 'none', color: '#fff' }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '2px' }}>
                <span style={{ fontFamily: 'var(--font-serif)', fontSize: '28px', fontWeight: 700 }}>Grants</span>
                <span style={{ fontFamily: 'var(--font-serif)', fontSize: '28px', fontWeight: 700, color: '#adc6e8' }}>.gov</span>
              </div>
              <div style={{ fontSize: '11px', opacity: .7, letterSpacing: '.06em', textTransform: 'uppercase', marginTop: '1px' }}>
                U.S. Department of Health &amp; Human Services
              </div>
            </Link>

            <nav style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Link to="/grants" style={{ color: '#adc6e8', padding: '8px 12px', fontSize: '14px', borderRadius: '4px', textDecoration: 'none', fontWeight: 500 }}
                onMouseEnter={e => e.target.style.background='rgba(255,255,255,.1)'}
                onMouseLeave={e => e.target.style.background='transparent'}>
                Find Grants
              </Link>
              {user ? (
                <>
                  <Link to="/dashboard" style={{ color: '#adc6e8', padding: '8px 12px', fontSize: '14px', borderRadius: '4px', textDecoration: 'none', fontWeight: 500 }}
                    onMouseEnter={e => e.target.style.background='rgba(255,255,255,.1)'}
                    onMouseLeave={e => e.target.style.background='transparent'}>
                    My Applications
                  </Link>
                  {(user.role === 'ADMIN' || user.role === 'REVIEWER') && (
                    <Link to="/admin" style={{ color: '#ffd700', padding: '8px 12px', fontSize: '14px', borderRadius: '4px', textDecoration: 'none', fontWeight: 500 }}
                      onMouseEnter={e => e.target.style.background='rgba(255,255,255,.1)'}
                      onMouseLeave={e => e.target.style.background='transparent'}>
                      Admin
                    </Link>
                  )}
                  <div style={{ marginLeft: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '13px', opacity: .7 }}>{user.fullName}</span>
                    <button onClick={handleLogout} className="btn btn-secondary btn-sm"
                      style={{ borderColor: 'rgba(255,255,255,.4)', color: '#fff', background: 'transparent' }}>
                      Sign Out
                    </button>
                  </div>
                </>
              ) : (
                <div style={{ display: 'flex', gap: '8px', marginLeft: '8px' }}>
                  <Link to="/login" className="btn btn-sm" style={{ background: 'transparent', color: '#fff', border: '1px solid rgba(255,255,255,.4)', padding: '7px 16px' }}>Sign In</Link>
                  <Link to="/register" className="btn btn-sm btn-primary" style={{ background: 'var(--red)', border: 'none' }}>Register</Link>
                </div>
              )}
            </nav>
          </div>
        </div>
      </header>

      <main id="main-content" style={{ flex: 1 }}>
        <Outlet />
      </main>

      <footer style={{ background: 'var(--navy-dark)', color: '#adc6e8', padding: '40px 0 24px', marginTop: 'auto' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: '32px', marginBottom: '32px' }}>
            <div>
              <div style={{ fontFamily: 'var(--font-serif)', fontSize: '20px', color: '#fff', fontWeight: 700, marginBottom: '8px' }}>Grants.gov</div>
              <p style={{ fontSize: '13px', lineHeight: 1.7, opacity: .8 }}>Find and apply for federal grants.<br />Managed by U.S. HHS under OMB oversight.</p>
            </div>
            <div>
              <div style={{ fontWeight: 600, color: '#fff', marginBottom: '12px', fontSize: '14px', textTransform: 'uppercase', letterSpacing: '.05em' }}>Resources</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '14px' }}>
                <Link to="/grants" style={{ color: '#adc6e8' }}>Find Grants</Link>
                <Link to="/register" style={{ color: '#adc6e8' }}>Create Account</Link>
              </div>
            </div>
            <div>
              <div style={{ fontWeight: 600, color: '#fff', marginBottom: '12px', fontSize: '14px', textTransform: 'uppercase', letterSpacing: '.05em' }}>Legal</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '14px' }}>
                <a href="#" style={{ color: '#adc6e8' }}>Privacy Policy</a>
                <a href="#" style={{ color: '#adc6e8' }}>Accessibility</a>
                <a href="#" style={{ color: '#adc6e8' }}>FOIA</a>
              </div>
            </div>
          </div>
          <div style={{ borderTop: '1px solid rgba(255,255,255,.1)', paddingTop: '20px', fontSize: '12px', opacity: .6 }}>
            U.S. Department of Health &amp; Human Services · Office of Management and Budget
          </div>
        </div>
      </footer>
    </div>
  );
}
