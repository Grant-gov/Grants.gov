import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';

const STEPS = ['Organization', 'Project', 'Contact', 'Review & Submit'];

export default function Apply() {
  const { grantId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [grant, setGrant] = useState(null);
  const [step, setStep] = useState(0);
  const [appId, setAppId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    organizationName: user?.organization || '',
    ein: '', projectTitle: '', projectSummary: '',
    requestedAmount: '', contactName: user?.fullName || '',
    contactEmail: user?.email || '', contactPhone: user?.phone || '',
  });

  useEffect(() => {
    api.get(`/grants/${grantId}`).then(r => setGrant(r.data)).catch(() => navigate('/grants'));
  }, [grantId]);

  const set = k => e => setForm(p => ({ ...p, [k]: e.target.value }));

  const saveAndNext = async () => {
    setError(''); setSubmitting(true);
    try {
      if (!appId) {
        const { data } = await api.post('/applications', { grantId, ...form });
        setAppId(data.id);
      } else {
        await api.patch(`/applications/${appId}`, form);
      }
      setStep(s => s + 1);
    } catch (err) {
      setError(err.response?.data?.error || 'Save failed.');
    } finally { setSubmitting(false); }
  };

  const handleSubmit = async () => {
    setError(''); setSubmitting(true);
    try {
      await api.patch(`/applications/${appId}`, form);
      await api.post(`/applications/${appId}/submit`);
      navigate('/dashboard', { state: { submitted: true } });
    } catch (err) {
      setError(err.response?.data?.error || 'Submission failed.');
    } finally { setSubmitting(false); }
  };

  if (!grant) return <div className="loading-center"><div className="spinner" /></div>;

  return (
    <div style={{ background: 'var(--gray-50)', minHeight: '80vh', padding: '40px 0' }}>
      <div className="container" style={{ maxWidth: '760px' }}>
        {/* Grant title bar */}
        <div style={{ background: 'var(--navy)', color: '#fff', borderRadius: '8px 8px 0 0', padding: '20px 28px' }}>
          <div style={{ fontSize: '12px', opacity: .7, marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '.06em' }}>Applying for</div>
          <div style={{ fontFamily: 'var(--font-serif)', fontSize: '18px', fontWeight: 700 }}>{grant.title}</div>
          <div style={{ fontSize: '13px', opacity: .8, marginTop: '4px' }}>${Number(grant.amount).toLocaleString()} · Deadline {new Date(grant.deadline).toLocaleDateString()}</div>
        </div>

        {/* Step indicator */}
        <div style={{ background: '#fff', borderLeft: '1px solid var(--gray-200)', borderRight: '1px solid var(--gray-200)', padding: '20px 28px', display: 'flex', gap: '0' }}>
          {STEPS.map((s, i) => (
            <div key={s} style={{ flex: 1, display: 'flex', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: '28px', height: '28px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', fontWeight: 700,
                  background: i < step ? 'var(--green)' : i === step ? 'var(--navy)' : 'var(--gray-200)',
                  color: i <= step ? '#fff' : 'var(--gray-600)', flexShrink: 0 }}>
                  {i < step ? '✓' : i + 1}
                </div>
                <span style={{ fontSize: '13px', fontWeight: i === step ? 600 : 400, color: i === step ? 'var(--navy)' : 'var(--gray-500)' }}>{s}</span>
              </div>
              {i < STEPS.length - 1 && <div style={{ flex: 1, height: '2px', background: i < step ? 'var(--green)' : 'var(--gray-200)', margin: '0 8px' }} />}
            </div>
          ))}
        </div>

        {/* Form body */}
        <div style={{ background: '#fff', border: '1px solid var(--gray-200)', borderTop: 'none', borderRadius: '0 0 8px 8px', padding: '36px 28px' }}>
          {error && <div className="alert alert-error">{error}</div>}

          {step === 0 && (
            <>
              <h2 style={{ fontSize: '20px', marginBottom: '24px' }}>Organization Information</h2>
              <div className="form-group">
                <label>Organization Name *</label>
                <input required value={form.organizationName} onChange={set('organizationName')} placeholder="Legal name of applying organization" />
              </div>
              <div className="form-group">
                <label>EIN (Employer Identification Number)</label>
                <input value={form.ein} onChange={set('ein')} placeholder="XX-XXXXXXX" />
                <div className="hint">Required for non-profit and government organizations</div>
              </div>
            </>
          )}

          {step === 1 && (
            <>
              <h2 style={{ fontSize: '20px', marginBottom: '24px' }}>Project Details</h2>
              <div className="form-group">
                <label>Project Title *</label>
                <input required value={form.projectTitle} onChange={set('projectTitle')} placeholder="Descriptive title for your project" />
              </div>
              <div className="form-group">
                <label>Project Summary *</label>
                <textarea required rows={6} value={form.projectSummary} onChange={set('projectSummary')}
                  placeholder="Describe your project, its goals, and how it aligns with the grant objectives…"
                  style={{ resize: 'vertical' }} />
              </div>
              <div className="form-group">
                <label>Requested Amount ($) *</label>
                <input type="number" required min={1} max={grant.amount} value={form.requestedAmount} onChange={set('requestedAmount')}
                  placeholder={`Maximum: $${Number(grant.amount).toLocaleString()}`} />
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <h2 style={{ fontSize: '20px', marginBottom: '24px' }}>Contact Information</h2>
              <div className="form-group">
                <label>Primary Contact Name *</label>
                <input required value={form.contactName} onChange={set('contactName')} />
              </div>
              <div className="form-group">
                <label>Contact Email *</label>
                <input type="email" required value={form.contactEmail} onChange={set('contactEmail')} />
              </div>
              <div className="form-group">
                <label>Contact Phone</label>
                <input type="tel" value={form.contactPhone} onChange={set('contactPhone')} />
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <h2 style={{ fontSize: '20px', marginBottom: '24px' }}>Review & Submit</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {[
                  ['Organization', form.organizationName, form.ein ? `EIN: ${form.ein}` : null],
                  ['Project Title', form.projectTitle, null],
                  ['Requested Amount', `$${Number(form.requestedAmount).toLocaleString()}`, null],
                  ['Summary', form.projectSummary.slice(0,200) + (form.projectSummary.length > 200 ? '…' : ''), null],
                  ['Contact', form.contactName, form.contactEmail],
                ].map(([label, val, sub]) => (
                  <div key={label} style={{ padding: '14px 16px', background: 'var(--gray-50)', borderRadius: '6px', borderLeft: '3px solid var(--navy)' }}>
                    <div style={{ fontSize: '12px', textTransform: 'uppercase', letterSpacing: '.05em', color: 'var(--gray-500)', marginBottom: '4px' }}>{label}</div>
                    <div style={{ fontWeight: 600 }}>{val}</div>
                    {sub && <div style={{ fontSize: '13px', color: 'var(--gray-600)', marginTop: '2px' }}>{sub}</div>}
                  </div>
                ))}
              </div>
              <div className="alert alert-info" style={{ marginTop: '24px' }}>
                By submitting, you certify that all information provided is accurate and complete to the best of your knowledge.
              </div>
            </>
          )}

          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '32px', paddingTop: '24px', borderTop: '1px solid var(--gray-100)' }}>
            <button className="btn btn-secondary" onClick={() => step > 0 ? setStep(s => s - 1) : navigate(`/grants/${grantId}`)} disabled={submitting}>
              {step === 0 ? 'Cancel' : '← Back'}
            </button>
            {step < 3 ? (
              <button className="btn btn-primary" onClick={saveAndNext} disabled={submitting}>{submitting ? 'Saving…' : 'Continue →'}</button>
            ) : (
              <button className="btn btn-primary" style={{ background: 'var(--green)', minWidth: '160px', justifyContent: 'center' }} onClick={handleSubmit} disabled={submitting}>
                {submitting ? 'Submitting…' : '✓ Submit Application'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
