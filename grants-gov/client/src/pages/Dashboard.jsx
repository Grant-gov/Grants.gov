import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';

const statusBadge = (s) => {
  const map = { DRAFT:'draft', SUBMITTED:'submitted', UNDER_REVIEW:'under-review', APPROVED:'approved', REJECTED:'rejected' };
  return <span className={`badge badge-${map[s] || 'draft'}`}>{s.replace('_',' ')}</span>;
};

export default function Dashboard() {
  const { user } = useAuth();
  const location = useLocation();
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/applications/my').then(r => setApps(r.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const submitted = location.state?.submitted;

  return (
    <div>
      <div className="page-header">
        <div className="container">
          <h1>My Dashboard</h1>
          <p>Welcome back, {user?.fullName}</p>
        </div>
      </div>

      <div style={{ padding: '40px 0' }}>
        <div className="container">
          {submitted && (
            <div className="alert alert-success" style={{ marginBottom: '24px', fontSize: '15px' }}>
              ✓ Your application has been submitted successfully. You will receive a confirmation email shortly.
            </div>
          )}

          {/* Stats */}
          <div className="grid-4" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))', gap: '16px', marginBottom: '36px' }}>
            {[
              { label: 'Total Applications', val: apps.length, color: 'var(--navy)' },
              { label: 'Under Review', val: apps.filter(a => a.status === 'UNDER_REVIEW' || a.status === 'SUBMITTED').length, color: '#92400e' },
              { label: 'Approved', val: apps.filter(a => a.status === 'APPROVED').length, color: 'var(--green)' },
              { label: 'Drafts', val: apps.filter(a => a.status === 'DRAFT').length, color: 'var(--gray-600)' },
            ].map(s => (
              <div key={s.label} style={{ background: '#fff', border: '1px solid var(--gray-200)', borderRadius: '8px', padding: '20px 20px 16px', borderTop: `3px solid ${s.color}` }}>
                <div style={{ fontSize: '28px', fontWeight: 700, fontFamily: 'var(--font-serif)', color: s.color }}>{s.val}</div>
                <div style={{ fontSize: '13px', color: 'var(--gray-600)', marginTop: '4px' }}>{s.label}</div>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h2 style={{ fontSize: '22px' }}>My Applications</h2>
            <Link to="/grants" className="btn btn-primary btn-sm">+ Apply for a Grant</Link>
          </div>

          {loading ? (
            <div className="loading-center"><div className="spinner" /></div>
          ) : apps.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px', background: '#fff', border: '1px solid var(--gray-200)', borderRadius: '8px' }}>
              <div style={{ fontSize: '48px', marginBottom: '16px' }}>📋</div>
              <h3 style={{ marginBottom: '8px' }}>No applications yet</h3>
              <p style={{ color: 'var(--gray-600)', marginBottom: '24px' }}>Browse available grants and start your first application.</p>
              <Link to="/grants" className="btn btn-primary">Find Grants</Link>
            </div>
          ) : (
            <div style={{ background: '#fff', border: '1px solid var(--gray-200)', borderRadius: '8px', overflow: 'hidden' }}>
              <table>
                <thead>
                  <tr>
                    <th>Grant / Project</th>
                    <th>Requested</th>
                    <th>Status</th>
                    <th>Submitted</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {apps.map(a => (
                    <tr key={a.id}>
                      <td>
                        <div style={{ fontWeight: 600, fontSize: '14px' }}>{a.projectTitle || '—'}</div>
                        <div style={{ fontSize: '12px', color: 'var(--gray-500)', marginTop: '2px' }}>{a.grant?.title}</div>
                      </td>
                      <td style={{ fontWeight: 600, fontFamily: 'var(--font-serif)' }}>
                        {a.requestedAmount ? `$${Number(a.requestedAmount).toLocaleString()}` : '—'}
                      </td>
                      <td>{statusBadge(a.status)}</td>
                      <td style={{ color: 'var(--gray-500)', fontSize: '13px' }}>
                        {a.submittedAt ? new Date(a.submittedAt).toLocaleDateString() : '—'}
                      </td>
                      <td>
                        <Link to={`/applications/${a.id}`} style={{ fontSize: '13px', fontWeight: 600 }}>View →</Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
