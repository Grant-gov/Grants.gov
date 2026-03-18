import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';

const CATEGORIES = ['All','Health','Education','Research','Community Development','Environment','Technology','Housing','Agriculture'];

export default function Grants() {
  const [grants, setGrants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({ status: 'OPEN' });
    if (search) params.set('search', search);
    if (category !== 'All') params.set('category', category);
    api.get(`/grants?${params}`).then(r => setGrants(r.data)).catch(() => {}).finally(() => setLoading(false));
  }, [search, category]);

  return (
    <div>
      <div className="page-header">
        <div className="container">
          <h1>Find Grant Opportunities</h1>
          <p>Browse open federal funding opportunities</p>
        </div>
      </div>

      <div style={{ background: 'var(--gray-50)', borderBottom: '1px solid var(--gray-200)', padding: '20px 0' }}>
        <div className="container">
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <input type="search" placeholder="Search grants by keyword…" value={search}
              onChange={e => setSearch(e.target.value)} style={{ maxWidth: '360px', margin: 0 }} />
            <select value={category} onChange={e => setCategory(e.target.value)} style={{ maxWidth: '220px', margin: 0 }}>
              {CATEGORIES.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
        </div>
      </div>

      <div style={{ padding: '40px 0' }}>
        <div className="container">
          {loading ? (
            <div className="loading-center"><div className="spinner" /></div>
          ) : grants.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '80px 0', color: 'var(--gray-500)' }}>
              <div style={{ fontSize: '48px', marginBottom: '16px' }}>🔍</div>
              <h3>No grants found</h3>
              <p>Try adjusting your search or filters</p>
            </div>
          ) : (
            <>
              <div style={{ marginBottom: '20px', color: 'var(--gray-600)', fontSize: '14px' }}>{grants.length} opportunit{grants.length === 1 ? 'y' : 'ies'} found</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {grants.map(g => (
                  <Link to={`/grants/${g.id}`} key={g.id} style={{ textDecoration: 'none', color: 'inherit' }}>
                    <div style={{ background: '#fff', border: '1px solid var(--gray-200)', borderRadius: '8px', padding: '24px', transition: 'box-shadow .15s', display: 'flex', justifyContent: 'space-between', gap: '24px', flexWrap: 'wrap' }}
                      onMouseEnter={e => e.currentTarget.style.boxShadow='var(--shadow-md)'}
                      onMouseLeave={e => e.currentTarget.style.boxShadow='none'}>
                      <div style={{ flex: 1, minWidth: '260px' }}>
                        <div style={{ display: 'flex', gap: '8px', marginBottom: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
                          <span className="badge badge-open">Open</span>
                          <span style={{ fontSize: '12px', color: 'var(--gray-500)', background: 'var(--gray-100)', padding: '2px 8px', borderRadius: '10px' }}>{g.category}</span>
                        </div>
                        <h3 style={{ fontSize: '18px', marginBottom: '6px', fontFamily: 'var(--font-serif)', color: 'var(--navy)' }}>{g.title}</h3>
                        <p style={{ fontSize: '14px', color: 'var(--gray-600)', lineHeight: 1.6 }}>{g.description.slice(0,200)}…</p>
                      </div>
                      <div style={{ minWidth: '160px', textAlign: 'right', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                        <div>
                          <div style={{ fontSize: '22px', fontWeight: 700, fontFamily: 'var(--font-serif)', color: 'var(--navy)' }}>${Number(g.amount).toLocaleString()}</div>
                          <div style={{ fontSize: '12px', color: 'var(--gray-500)' }}>Award Amount</div>
                        </div>
                        <div>
                          <div style={{ fontSize: '14px', color: 'var(--gray-700)', fontWeight: 600 }}>Deadline</div>
                          <div style={{ fontSize: '14px', color: new Date(g.deadline) < new Date(Date.now() + 7*86400000) ? 'var(--red)' : 'var(--gray-600)' }}>
                            {new Date(g.deadline).toLocaleDateString('en-US', { month:'short', day:'numeric', year:'numeric' })}
                          </div>
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
