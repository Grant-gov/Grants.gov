import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';

export default function GrantDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [grant, setGrant] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/grants/${id}`).then(r => setGrant(r.data)).catch(() => navigate('/grants')).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;
  if (!grant) return null;

  const deadline = new Date(grant.deadline);
  const daysLeft = Math.ceil((deadline - Date.now()) / 86400000);

  return (
    <div>
      <div style={{ background: 'var(--navy)', color: '#fff', padding: '40px 0 32px' }}>
        <div className="container">
          <div style={{ fontSize: '13px', opacity: .7, marginBottom: '12px' }}>
            <Link to="/grants" style={{ color: '#adc6e8' }}>Find Grants</Link> / {grant.category}
          </div>
          <div style={{ display: 'flex', gap: '10px', marginBottom: '16px', flexWrap: 'wrap', alignItems: 'center' }}>
            <span className="badge badge-open">Open</span>
            <span style={{ background: 'rgba(255,255,255,.15)', color: '#fff', padding: '3px 10px', borderRadius: '10px', fontSize: '12px' }}>{grant.category}</span>
          </div>
          <h1 style={{ fontSize: '34px', marginBottom: '12px', maxWidth: '800px', lineHeight: 1.2 }}>{grant.title}</h1>
          <div style={{ display: 'flex', gap: '32px', flexWrap: 'wrap', opacity: .85, fontSize: '15px' }}>
            <span>💰 <strong>${Number(grant.amount).toLocaleString()}</strong> available</span>
            <span>📅 Deadline: <strong>{deadline.toLocaleDateString('en-US', { month:'long', day:'numeric', year:'numeric' })}</strong>
              {daysLeft > 0 ? <span style={{ marginLeft: '6px', color: daysLeft < 7 ? '#fca5a5' : '#86efac', fontSize: '13px' }}>({daysLeft} days left)</span> : <span style={{ color: '#fca5a5', marginLeft: '6px' }}>(Closed)</span>}
            </span>
          </div>
        </div>
      </div>

      <div className="container" style={{ padding: '40px 24px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '40px', alignItems: 'start' }}>
          <div>
            <section style={{ marginBottom: '36px' }}>
              <h2 style={{ fontSize: '22px', marginBottom: '16px', paddingBottom: '10px', borderBottom: '2px solid var(--gray-100)' }}>About This Grant</h2>
              <p style={{ lineHeight: 1.8, color: 'var(--gray-700)' }}>{grant.description}</p>
            </section>
            <section>
              <h2 style={{ fontSize: '22px', marginBottom: '16px', paddingBottom: '10px', borderBottom: '2px solid var(--gray-100)' }}>Eligibility</h2>
              <p style={{ lineHeight: 1.8, color: 'var(--gray-700)' }}>{grant.eligibility}</p>
            </section>
          </div>

          <div style={{ position: 'sticky', top: '24px' }}>
            <div style={{ background: '#fff', border: '2px solid var(--navy)', borderRadius: '8px', padding: '28px' }}>
              <div style={{ fontSize: '13px', textTransform: 'uppercase', letterSpacing: '.06em', color: 'var(--gray-500)', marginBottom: '4px' }}>Award Amount</div>
              <div style={{ fontFamily: 'var(--font-serif)', fontSize: '36px', fontWeight: 700, color: 'var(--navy)', marginBottom: '20px' }}>
                ${Number(grant.amount).toLocaleString()}
              </div>
              <div style={{ marginBottom: '20px', padding: '14px', background: 'var(--gray-50)', borderRadius: '6px' }}>
                <div style={{ fontSize: '13px', color: 'var(--gray-500)', marginBottom: '4px' }}>Application Deadline</div>
                <div style={{ fontWeight: 600 }}>{deadline.toLocaleDateString('en-US', { month:'long', day:'numeric', year:'numeric' })}</div>
                {daysLeft > 0 && <div style={{ fontSize: '13px', color: daysLeft < 7 ? 'var(--red)' : 'var(--green)', marginTop: '2px' }}>{daysLeft} days remaining</div>}
              </div>
              {user ? (
                daysLeft > 0 ? (
                  <Link to={`/apply/${grant.id}`} className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', fontSize: '16px', padding: '13px' }}>
                    Start Application
                  </Link>
                ) : (
                  <div style={{ background: 'var(--gray-100)', color: 'var(--gray-600)', padding: '13px', borderRadius: '4px', textAlign: 'center', fontSize: '15px' }}>
                    Applications Closed
                  </div>
                )
              ) : (
                <div>
                  <Link to="/login" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', marginBottom: '10px', fontSize: '16px', padding: '13px' }}>
                    Sign In to Apply
                  </Link>
                  <Link to="/register" style={{ display: 'block', textAlign: 'center', fontSize: '14px', color: 'var(--gray-600)' }}>
                    Don't have an account? Register free
                  </Link>
                </div>
              )}
            </div>

            <div style={{ marginTop: '16px', padding: '16px', background: 'var(--gray-50)', borderRadius: '6px', fontSize: '13px', color: 'var(--gray-600)' }}>
              <strong>No application fees.</strong> Grants.gov is a free service. Never pay to apply for federal grants.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
