import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api/client';

export default function AdminReview() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [app, setApp] = useState(null);
  const [loading, setLoading] = useState(true);
  const [decision, setDecision] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/applications/${id}`).then(r => setApp(r.data)).catch(() => navigate('/admin')).finally(() => setLoading(false));
  }, [id]);

  const handleDecision = async (d) => {
    setError(''); setSubmitting(true);
    try {
      await api.post(`/admin/applications/${id}/review`, { decision: d, notes });
      navigate('/admin', { state: { reviewed: true } });
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to submit decision.');
    } finally { setSubmitting(false); }
  };

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;
  if (!app) return null;

  return (
    <div>
      <div className="page-header">
        <div className="container">
          <div style={{ fontSize: '13px', opacity: .7, marginBottom: '10px' }}>
            <Link to="/admin" style={{ color: '#adc6e8' }}>Admin</Link> / Review Application
          </div>
          <h1 style={{ fontSize: '28px' }}>{app.projectTitle}</h1>
          <p style={{ opacity: .8 }}>Application ID: {app.id.slice(-8).toUpperCase()}</p>
        </div>
      </div>

      <div style={{ padding: '40px 0' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: '32px', alignItems: 'start' }}>
            {/* Application details */}
            <div>
              <div className="card" style={{ marginBottom: '20px' }}>
                <h3 style={{ fontSize: '17px', marginBottom: '16px', paddingBottom: '10px', borderBottom: '1px solid var(--gray-100)' }}>Applicant</h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  {[['Name', app.user?.fullName], ['Email', app.user?.email], ['Organization', app.organizationName], ['EIN', app.ein || '—']].map(([l, v]) => (
                    <div key={l}>
                      <div style={{ fontSize: '12px', color: 'var(--gray-500)', marginBottom: '3px', textTransform: 'uppercase', letterSpacing: '.04em' }}>{l}</div>
                      <div style={{ fontWeight: 500 }}>{v}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card" style={{ marginBottom: '20px' }}>
                <h3 style={{ fontSize: '17px', marginBottom: '16px', paddingBottom: '10px', borderBottom: '1px solid var(--gray-100)' }}>Grant Details</h3>
                <div style={{ marginBottom: '12px' }}>
                  <div style={{ fontSize: '12px', color: 'var(--gray-500)', marginBottom: '3px', textTransform: 'uppercase', letterSpacing: '.04em' }}>Grant</div>
                  <div style={{ fontWeight: 600 }}>{app.grant?.title}</div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div>
                    <div style={{ fontSize: '12px', color: 'var(--gray-500)', marginBottom: '3px', textTransform: 'uppercase', letterSpacing: '.04em' }}>Total Available</div>
                    <div style={{ fontWeight: 700, fontFamily: 'var(--font-serif)', fontSize: '18px', color: 'var(--navy)' }}>${Number(app.grant?.amount).toLocaleString()}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '12px', color: 'var(--gray-500)', marginBottom: '3px', textTransform: 'uppercase', letterSpacing: '.04em' }}>Requested</div>
                    <div style={{ fontWeight: 700, fontFamily: 'var(--font-serif)', fontSize: '18px', color: 'var(--navy)' }}>${Number(app.requestedAmount).toLocaleString()}</div>
                  </div>
                </div>
              </div>

              <div className="card">
                <h3 style={{ fontSize: '17px', marginBottom: '12px', paddingBottom: '10px', borderBottom: '1px solid var(--gray-100)' }}>Project Summary</h3>
                <p style={{ lineHeight: 1.8, color: 'var(--gray-700)', whiteSpace: 'pre-wrap' }}>{app.projectSummary}</p>
              </div>
            </div>

            {/* Review panel */}
            <div style={{ position: 'sticky', top: '24px' }}>
              <div style={{ background: '#fff', border: '2px solid var(--navy)', borderRadius: '8px', padding: '28px' }}>
                <h3 style={{ fontSize: '18px', marginBottom: '20px' }}>Submit Decision</h3>

                {error && <div className="alert alert-error">{error}</div>}

                {['SUBMITTED', 'UNDER_REVIEW'].includes(app.status) ? (
                  <>
                    <div className="form-group">
                      <label>Reviewer Notes</label>
                      <textarea rows={5} value={notes} onChange={e => setNotes(e.target.value)}
                        placeholder="Add notes for the applicant (optional)…" style={{ resize: 'vertical' }} />
                      <div className="hint">Notes will be emailed to the applicant.</div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '8px' }}>
                      <button className="btn btn-primary" style={{ background: 'var(--green)', justifyContent: 'center' }}
                        onClick={() => handleDecision('APPROVED')} disabled={submitting}>
                        ✓ Approve Application
                      </button>
                      <button className="btn" style={{ background: '#fef3c7', color: '#92400e', border: '1px solid #fcd34d', justifyContent: 'center' }}
                        onClick={() => handleDecision('MORE_INFO')} disabled={submitting}>
                        ↩ Request More Information
                      </button>
                      <button className="btn btn-danger" style={{ justifyContent: 'center' }}
                        onClick={() => handleDecision('REJECTED')} disabled={submitting}>
                        ✕ Reject Application
                      </button>
                    </div>

                    <div style={{ marginTop: '16px', fontSize: '12px', color: 'var(--gray-500)', lineHeight: 1.6 }}>
                      The applicant will be notified by email upon submission of your decision.
                    </div>
                  </>
                ) : (
                  <div className="alert alert-info">
                    This application has already been reviewed.<br />
                    <strong>Status: {app.status.replace('_', ' ')}</strong>
                  </div>
                )}
              </div>

              <Link to="/admin" className="btn btn-secondary" style={{ width: '100%', justifyContent: 'center', marginTop: '12px' }}>
                ← Back to Dashboard
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
