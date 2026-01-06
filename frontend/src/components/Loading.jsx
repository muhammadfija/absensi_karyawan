import React from 'react';

export const Loader = ({ size = '24px', color = 'white' }) => (
  <div style={{
    width: size,
    height: size,
    border: `3px solid rgba(0,0,0,0.1)`,
    borderTopColor: color,
    borderRadius: '50%',
    animation: 'spin 0.8s linear infinite',
    display: 'inline-block'
  }}>
    <style>{`
      @keyframes spin {
        to { transform: rotate(360deg); }
      }
    `}</style>
  </div>
);

export const LoadingPage = () => (
  <div style={{
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    height: '60vh',
    gap: '1rem',
    color: '#64748b'
  }}>
    <Loader size="40px" color="var(--color-primary)" />
    <p style={{ fontWeight: 500, fontSize: '0.875rem' }}>Memuat data...</p>
  </div>
);

export const SkeletonRow = ({ columns = 5 }) => (
  <tr>
    {Array(columns).fill(0).map((_, i) => (
      <td key={i} style={{ padding: '1rem' }}>
        <div className="skeleton" style={{ height: '20px', width: '100%', borderRadius: '4px' }}></div>
      </td>
    ))}
  </tr>
);
