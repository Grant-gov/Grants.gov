import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/client';

const statusBadge = (s) => {
  const map = { DRAFT:'draft', SUBMITTED:'submitted', UNDER_REVIEW:'under-review', APPROVED:'approved', REJECTED:'rejected' };
  return <span className={`badge badge-${map[s] || 'draft'}`} style={{ fontSize: '14px', padding: '5px 14px' }}>{s.replace('_',' ')}</span>;
};

export default function ApplicationDetail() {
  const { id } = useParams();
  const [app, setApp] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/applications/${id}`).then(r => setApp(r.data)).catch(() => {}).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;
  if (!app) return <div className="container" style={{ padding: '60px 24px', textAlign: 'center' }}><h2>Application not found</h2></div>;

  const refNum = `GFA-${new Date(app.createdAt).getFullYear()}-${app.id.slice(-6).toUpperCase()}`;

  return (
    <div>
      <div className="page-header">
        <div className="container">
          <div style={{ fontSize: '13px', opacity: .7, marginBottom: '10px' }}>
            <Link to="/dashboard" style={{ color: '#adc6e8' }}>My Applications</Link> / Application Detail
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '16px', flexWrap: 'wrap' }}>
            <div>
              <h1 style={{ fontSize: '28px', marginBottom: '6px' }}>{app.projectTitle}</h1>
              <p style={{ opacity: .8 }}>{app.grant?.title}</p>
            </div>
            {statusBadge(app.status)}
          </div>
        </div>
      </div>

      <div style={{ padding: '40px 0' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '32px', alignItems: 'start' }}>
            <div>
              {app.status === 'APPROVED' && (
                <div className="alert alert-success" style={{ fontSize: '15px', marginBottom: '24px' }}>
                  🎉 Congratulations! This application has been approved.
                </div>
              )}
              {app.status === 'REJECTED' && (
                <div className="alert alert-error" style={{ fontSize: '15px', marginBottom: '24px' }}>
                  This application was not selected for funding.
                </div>
              )}

              <div className="card" style={{ marginBottom: '20px' }}>
                <h3 style={{ fontSize: '17px', marginBottom: '16px', paddingBottom: '10px', borderBottom: '1px solid var(--gray-100)' }}>Project Details</h3>
                <div className="form-group">
                  <label style={{ fontWeight: 600, fontSize: '13px', color: 'var(--gray-500)', textTransform: 'uppercase', letterSpacing: '.04em' }}>Summary</label>
                  <p style={{ lineHeight: 1.7, color: 'var(--gray-700)', marginTop: '6px' }}>{app.projectSummary}</p>
                </div>
              </div>

              <div className="card" style={{ marginBottom: '20px' }}>
                <h3 style={{ fontSize: '17px', marginBottom: '16px', paddingBottom: '10px', borderBottom: '1px solid var(--gray-100)' }}>Organization</h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  {[['Organization', app.organizationName], ['EIN', app.ein || '—'], ['Contact', app.contactName], ['Email', app.contactEmail], ['Phone', app.contactPhone || '—']].map(([l, v]) => (
                    <div key={l}>
                      <div style={{ fontSize: '12px', color: 'var(--gray-500)', marginBottom: '3px', textTransform: 'uppercase', letterSpacing: '.04em' }}>{l}</div>
                      <div style={{ fontWeight: 500 }}>{v}</div>
                    </div>
                  ))}
                </div>
              </div>

              {app.reviews?.length > 0 && (
                <div className="card">
                  <h3 style={{ fontSize: '17px', marginBottom: '16px', paddingBottom: '10px', borderBottom: '1px solid var(--gray-100)' }}>Review Notes</h3>
                  {app.reviews.map(r => (
                    <div key={r.id} style={{ padding: '14px', background: 'var(--gray-50)', borderRadius: '6px', marginBottom: '10px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                        <span style={{ fontWeight: 600, fontSize: '14px' }}>{r.reviewer?.fullName}</span>
                        <span style={{ fontSize: '12px', color: 'var(--gray-500)' }}>{new Date(r.createdAt).toLocaleDateString()}</span>
                      </div>
                      {r.notes && <p style={{ color: 'var(--gray-700)', fontSize: '14px', lineHeight: 1.6 }}>{r.notes}</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <div style={{ background: '#fff', border: '1px solid var(--gray-200)', borderRadius: '8px', padding: '24px', marginBottom: '16px' }}>
                <h3 style={{ fontSize: '16px', marginBottom: '16px' }}>Application Summary</h3>
                {[
                  ['Reference #', refNum],
                  ['Requested', `$${Number(app.requestedAmount).toLocaleString()}`],
                  ['Available', `$${Number(app.grant?.amount).toLocaleString()}`],
                  ['Submitted', app.submittedAt ? new Date(app.submittedAt).toLocaleDateString() : 'Not yet'],
                  ['Grant Deadline', new Date(app.grant?.deadline).toLocaleDateString()],
                ].map(([l, v]) => (
                  <div key={l} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--gray-100)', fontSize: '14px' }}>
                    <span style={{ color: 'var(--gray-500)' }}>{l}</span>
                    <span style={{ fontWeight: 600 }}>{v}</span>
                  </div>
                ))}
              </div>
              <Link to="/grants" className="btn btn-secondary" style={{ width: '100%', justifyContent: 'center' }}>Browse More Grants</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
