import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import api from '../api/client';

export default function Home() {
  const [grants, setGrants] = useState([]);

  useEffect(() => {
    api.get('/grants?status=OPEN').then(r => setGrants(r.data.slice(0, 3))).catch(() => {});
  }, []);

  return (
    <div>
      {/* Hero */}
      <section style={{ background: 'linear-gradient(135deg, var(--navy) 0%, var(--navy-light) 100%)', color: '#fff', padding: '72px 0 64px' }}>
        <div className="container" style={{ maxWidth: '900px' }}>
          <div style={{ fontSize: '13px', textTransform: 'uppercase', letterSpacing: '.1em', opacity: .7, marginBottom: '16px' }}>
            U.S. Department of Health &amp; Human Services
          </div>
          <h1 style={{ fontSize: '48px', fontFamily: 'var(--font-serif)', fontWeight: 700, lineHeight: 1.15, marginBottom: '20px' }}>
            Find and apply for<br />federal grants.
          </h1>
          <p style={{ fontSize: '19px', opacity: .85, maxWidth: '560px', marginBottom: '36px', lineHeight: 1.6 }}>
            Grants.gov is your source for federal grant opportunities from across the U.S. government.
          </p>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <Link to="/grants" className="btn btn-lg" style={{ background: '#fff', color: 'var(--navy)', fontWeight: 700 }}>Search Grants</Link>
            <Link to="/register" className="btn btn-lg" style={{ background: 'var(--red)', color: '#fff', border: 'none' }}>Create Account</Link>
          </div>
        </div>
      </section>

      {/* Stats bar */}
      <div style={{ background: 'var(--navy-dark)', color: '#fff', padding: '20px 0' }}>
        <div className="container">
          <div style={{ display: 'flex', gap: '48px', flexWrap: 'wrap' }}>
            {[['1,000+','Grant Opportunities'],['$500B+','Awarded Annually'],['26','Federal Agencies'],['Free','No Cost to Apply']].map(([val, label]) => (
              <div key={label}>
                <div style={{ fontFamily: 'var(--font-serif)', fontSize: '24px', fontWeight: 700, color: '#adc6e8' }}>{val}</div>
                <div style={{ fontSize: '13px', opacity: .7 }}>{label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* How it works */}
      <section style={{ padding: '72px 0', background: 'var(--gray-50)' }}>
        <div className="container">
          <h2 style={{ fontSize: '32px', marginBottom: '8px', textAlign: 'center' }}>How It Works</h2>
          <p style={{ textAlign: 'center', color: 'var(--gray-600)', marginBottom: '48px' }}>Apply for federal funding in four steps</p>
          <div className="grid-4" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: '24px' }}>
            {[
              { n:'01', title:'Create Account', body:'Register for free with your email address. No fees, ever.' },
              { n:'02', title:'Search Grants', body:'Browse open opportunities by category, agency, or keyword.' },
              { n:'03', title:'Submit Application', body:'Complete and submit your application through our secure portal.' },
              { n:'04', title:'Track Status', body:'Monitor your application status in real time from your dashboard.' },
            ].map(s => (
              <div key={s.n} style={{ background: '#fff', border: '1px solid var(--gray-200)', borderRadius: '8px', padding: '28px 24px' }}>
                <div style={{ fontFamily: 'var(--font-serif)', fontSize: '36px', fontWeight: 700, color: 'var(--navy)', opacity: .2, lineHeight: 1, marginBottom: '12px' }}>{s.n}</div>
                <h3 style={{ fontSize: '18px', marginBottom: '8px', fontFamily: 'var(--font-serif)' }}>{s.title}</h3>
                <p style={{ color: 'var(--gray-600)', fontSize: '15px', lineHeight: 1.6 }}>{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Recent grants */}
      {grants.length > 0 && (
        <section style={{ padding: '72px 0' }}>
          <div className="container">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '32px' }}>
              <h2 style={{ fontSize: '28px' }}>Open Opportunities</h2>
              <Link to="/grants" style={{ color: 'var(--navy)', fontWeight: 600, fontSize: '14px' }}>View all →</Link>
            </div>
            <div className="grid-3">
              {grants.map(g => (
                <Link to={`/grants/${g.id}`} key={g.id} style={{ textDecoration: 'none', color: 'inherit' }}>
                  <div className="card" style={{ height: '100%', transition: 'box-shadow .2s' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                      <span className="badge badge-open">Open</span>
                      <span style={{ fontSize: '13px', color: 'var(--gray-500)' }}>{g.category}</span>
                    </div>
                    <h3 style={{ fontSize: '17px', marginBottom: '8px', fontFamily: 'var(--font-serif)', lineHeight: 1.4 }}>{g.title}</h3>
                    <p style={{ fontSize: '14px', color: 'var(--gray-600)', marginBottom: '16px', lineHeight: 1.6 }}>{g.description.slice(0,120)}…</p>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', paddingTop: '12px', borderTop: '1px solid var(--gray-100)' }}>
                      <span style={{ fontWeight: 700, color: 'var(--navy)' }}>${Number(g.amount).toLocaleString()}</span>
                      <span style={{ color: 'var(--gray-500)' }}>Due {new Date(g.deadline).toLocaleDateString()}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section style={{ background: 'var(--navy)', color: '#fff', padding: '64px 0', textAlign: 'center' }}>
        <div className="container" style={{ maxWidth: '600px' }}>
          <h2 style={{ fontSize: '32px', marginBottom: '16px' }}>Ready to apply?</h2>
          <p style={{ opacity: .85, marginBottom: '32px', fontSize: '17px' }}>Create a free account and start your application today.</p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
            <Link to="/register" className="btn btn-lg" style={{ background: '#fff', color: 'var(--navy)', fontWeight: 700 }}>Get Started</Link>
            <Link to="/grants" className="btn btn-lg" style={{ background: 'transparent', color: '#fff', border: '2px solid rgba(255,255,255,.4)' }}>Browse Grants</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
