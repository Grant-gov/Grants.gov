import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';

const statusBadge = (s) => {
  const map = { DRAFT:'draft', SUBMITTED:'submitted', UNDER_REVIEW:'under-review', APPROVED:'approved', REJECTED:'rejected' };
  return <span className={`badge badge-${map[s] || 'draft'}`}>{s.replace('_',' ')}</span>;
};

export default function AdminDashboard() {
  const [apps, setApps] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    Promise.all([
      api.get('/admin/applications' + (filter ? `?status=${filter}` : '')),
      api.get('/admin/stats')
    ]).then(([a, s]) => { setApps(a.data); setStats(s.data); })
      .catch(() => {}).finally(() => setLoading(false));
  }, [filter]);

  return (
    <div>
      <div className="page-header">
        <div className="container">
          <h1>Admin Dashboard</h1>
          <p>Review and manage grant applications</p>
        </div>
      </div>

      <div style={{ padding: '40px 0' }}>
        <div className="container">
          {stats && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))', gap: '16px', marginBottom: '36px' }}>
              {[
                { label: 'Total', val: stats.total, color: 'var(--navy)' },
                { label: 'Submitted', val: stats.submitted, color: '#1e40af' },
                { label: 'Under Review', val: stats.underReview, color: '#92400e' },
                { label: 'Approved', val: stats.approved, color: 'var(--green)' },
                { label: 'Rejected', val: stats.rejected, color: 'var(--red)' },
                { label: 'Open Grants', val: stats.totalGrants, color: 'var(--navy-light)' },
              ].map(s => (
                <div key={s.label} style={{ background: '#fff', border: '1px solid var(--gray-200)', borderRadius: '8px', padding: '20px', borderTop: `3px solid ${s.color}` }}>
                  <div style={{ fontSize: '32px', fontWeight: 700, fontFamily: 'var(--font-serif)', color: s.color }}>{s.val}</div>
                  <div style={{ fontSize: '13px', color: 'var(--gray-600)' }}>{s.label}</div>
                </div>
              ))}
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
            <h2 style={{ fontSize: '22px' }}>Applications</h2>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {['', 'SUBMITTED', 'UNDER_REVIEW', 'APPROVED', 'REJECTED'].map(s => (
                <button key={s} onClick={() => setFilter(s)}
                  className={`btn btn-sm ${filter === s ? 'btn-primary' : 'btn-secondary'}`}>
                  {s || 'All'}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="loading-center"><div className="spinner" /></div>
          ) : apps.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px', background: '#fff', border: '1px solid var(--gray-200)', borderRadius: '8px', color: 'var(--gray-500)' }}>
              No applications found
            </div>
          ) : (
            <div style={{ background: '#fff', border: '1px solid var(--gray-200)', borderRadius: '8px', overflow: 'hidden' }}>
              <table>
                <thead>
                  <tr>
                    <th>Applicant</th>
                    <th>Grant</th>
                    <th>Project</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Submitted</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {apps.map(a => (
                    <tr key={a.id}>
                      <td>
                        <div style={{ fontWeight: 600, fontSize: '14px' }}>{a.user?.fullName}</div>
                        <div style={{ fontSize: '12px', color: 'var(--gray-500)' }}>{a.user?.email}</div>
                      </td>
                      <td style={{ fontSize: '13px', maxWidth: '200px' }}>{a.grant?.title}</td>
                      <td style={{ fontSize: '13px' }}>{a.projectTitle}</td>
                      <td style={{ fontWeight: 600, fontFamily: 'var(--font-serif)', fontSize: '14px' }}>
                        ${Number(a.requestedAmount).toLocaleString()}
                      </td>
                      <td>{statusBadge(a.status)}</td>
                      <td style={{ fontSize: '13px', color: 'var(--gray-500)' }}>
                        {a.submittedAt ? new Date(a.submittedAt).toLocaleDateString() : '—'}
                      </td>
                      <td>
                        <Link to={`/admin/review/${a.id}`} className="btn btn-sm btn-primary">Review</Link>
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
