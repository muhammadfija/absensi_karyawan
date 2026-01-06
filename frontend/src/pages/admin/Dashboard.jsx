import { useState, useEffect } from 'react';
import { Users, UserCheck, Clock, Calendar, CheckCircle, ArrowRight, AlertCircle, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { Loader } from '../../components/Loading';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalEmployees: 0,
    pendingApprovals: 0,
    todayPresent: 0,
    pendingLeaves: 0
  });
  const [recentAttendance, setRecentAttendance] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await api.get('/dashboard/stats');
      const { stats, recentAttendance } = response.data;

      setStats({
        totalEmployees: stats.totalEmployees,
        pendingApprovals: stats.pendingApprovals,
        todayPresent: stats.todayPresent,
        pendingLeaves: stats.pendingLeaves
      });

      setRecentAttendance(recentAttendance);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    { label: 'Total Karyawan', value: stats.totalEmployees, icon: Users, color: 'linear-gradient(135deg, #6366f1 0%, #4338ca 100%)', path: '/admin/data-karyawan' },
    { label: 'Approval Akun', value: stats.pendingApprovals, icon: UserCheck, color: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)', path: '/admin/approval' },
    { label: 'Hadir Hari Ini', value: stats.todayPresent, icon: CheckCircle, color: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', path: '/admin/absensi' },
    { label: 'Izin Pending', value: stats.pendingLeaves, icon: Calendar, color: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)', path: '/admin/izin-cuti' },
  ];

  return (
    <div className="fade-in">
      {/* Welcome Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
        <div>
          <h1 style={{ fontSize: '1.875rem', fontWeight: 800, color: '#1e293b', marginBottom: '0.5rem' }}>
            Ringkasan Statistik
          </h1>
          <p style={{ color: '#64748b' }}>Pantau performa dan operasional SDM hari ini</p>
        </div>
        <div style={{ padding: '0.75rem 1.25rem', background: 'white', borderRadius: '1rem', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <TrendingUp size={20} style={{ color: '#10b981' }} />
          <span style={{ fontWeight: 600, color: '#1e293b' }}>Sistem Normal</span>
        </div>
      </div>

      {/* Stats Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem', marginBottom: '2.5rem' }}>
        {statCards.map((card, idx) => (
          <Link key={idx} to={card.path} style={{ textDecoration: 'none' }}>
            {loading ? (
              <div className="skeleton" style={{ height: '120px', borderRadius: '1.25rem', border: 'none', opacity: 0.1 }}></div>
            ) : (
              <div className="card" style={{
                padding: '1.5rem',
                background: card.color,
                color: 'white',
                border: 'none',
                transition: 'transform 0.2s',
                cursor: 'pointer'
              }}
                onMouseOver={e => e.currentTarget.style.transform = 'translateY(-5px)'}
                onMouseOut={e => e.currentTarget.style.transform = 'translateY(0)'}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                  <div>
                    <p style={{ opacity: 0.9, fontSize: '0.875rem', fontWeight: 500, marginBottom: '0.5rem' }}>{card.label}</p>
                    <p style={{ fontSize: '2.25rem', fontWeight: 800 }}>{card.value}</p>
                  </div>
                  <div style={{ background: 'rgba(255,255,255,0.2)', padding: '0.75rem', borderRadius: '1rem' }}>
                    <card.icon size={24} />
                  </div>
                </div>
              </div>
            )}
          </Link>
        ))}
      </div>

      {/* Content Sections */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '1.5rem' }}>

        {/* Recent Attendance */}
        <div className="card" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h3 style={{ fontSize: '1.125rem', fontWeight: 700, color: '#1e293b' }}>Kehadiran Hari Ini</h3>
            <Link to="/admin/absensi" style={{ color: '#3b82f6', fontSize: '0.875rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.25rem', textDecoration: 'none' }}>
              Lihat Semua <ArrowRight size={14} />
            </Link>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {loading ? (
              [1, 2, 3, 4].map(i => <div key={i} className="skeleton" style={{ height: '60px', borderRadius: '0.75rem', opacity: 0.05 }}></div>)
            ) : recentAttendance.length === 0 ? (
              <p style={{ textAlign: 'center', color: '#64748b', padding: '2rem' }}>Belum ada yang absen hari ini.</p>
            ) : (
              recentAttendance.map((att, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '0.75rem', borderRadius: '0.75rem', background: '#f8fafc' }}>
                  <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600, color: '#475569' }}>
                    {att.user?.name.charAt(0)}
                  </div>
                  <div style={{ flex: 1 }}>
                    <p style={{ fontWeight: 600, fontSize: '0.875rem', color: '#1e293b' }}>{att.user?.name}</p>
                    <p style={{ fontSize: '0.75rem', color: '#64748b' }}>{att.status === 'late' ? 'Terlambat' : 'Hadir Tepat Waktu'}</p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <p style={{ fontWeight: 700, fontSize: '0.875rem', color: att.status === 'late' ? '#f59e0b' : '#10b981' }}>{att.time_in?.substring(0, 5)}</p>
                    <p style={{ fontSize: '0.75rem', color: '#94a3b8' }}>WIB</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Quick Actions / Pending Leaves */}
        <div className="card" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h3 style={{ fontSize: '1.125rem', fontWeight: 700, color: '#1e293b' }}>Butuh Persetujuan</h3>
            {loading ? (
              <div className="skeleton" style={{ width: '60px', height: '24px', borderRadius: '0.5rem' }}></div>
            ) : (
              <span style={{ fontSize: '0.75rem', fontWeight: 600, padding: '0.25rem 0.6rem', background: '#fee2e2', color: '#ef4444', borderRadius: '0.5rem' }}>
                {stats.pendingApprovals + stats.pendingLeaves} Total
              </span>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'start', gap: '1rem' }}>
              <div style={{ background: '#fef3c7', padding: '0.75rem', borderRadius: '0.75rem', color: '#f59e0b' }}>
                <UserCheck size={24} />
              </div>
              <div style={{ flex: 1 }}>
                <p style={{ fontWeight: 600, color: '#1e293b' }}>Persetujuan Akun</p>
                {loading ? (
                  <div className="skeleton" style={{ width: '80%', height: '14px', margin: '0.5rem 0' }}></div>
                ) : (
                  <p style={{ fontSize: '0.875rem', color: '#64748b', marginBottom: '0.75rem' }}>{stats.pendingApprovals} karyawan baru menunggu aktivasi akun.</p>
                )}
                <Link to="/admin/approval" className="btn btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.8125rem', textDecoration: 'none', display: 'inline-block' }}>Review Sekarang</Link>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'start', gap: '1rem' }}>
              <div style={{ background: '#dbeafe', padding: '0.75rem', borderRadius: '0.75rem', color: '#3b82f6' }}>
                <Calendar size={24} />
              </div>
              <div style={{ flex: 1 }}>
                <p style={{ fontWeight: 600, color: '#1e293b' }}>Izin & Cuti</p>
                {loading ? (
                  <div className="skeleton" style={{ width: '80%', height: '14px', margin: '0.5rem 0' }}></div>
                ) : (
                  <p style={{ fontSize: '0.875rem', color: '#64748b', marginBottom: '0.75rem' }}>{stats.pendingLeaves} pengajuan cuti masuk butuh verifikasi.</p>
                )}
                <Link to="/admin/izin-cuti" className="btn btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.8125rem', textDecoration: 'none', display: 'inline-block' }}>Cek Pengajuan</Link>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
