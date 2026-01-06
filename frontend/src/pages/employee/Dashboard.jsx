import { useState, useEffect } from 'react';
import { Clock, Calendar, CheckCircle, AlertCircle, FileText, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function EmployeeDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    present: 0,
    late: 0,
    permitted: 0,
    absent: 0
  });
  const [todayAttendance, setTodayAttendance] = useState(null);
  const [recentLeaves, setRecentLeaves] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      // Fetch Today's Status
      const todayRes = await api.get('/attendance/today');
      setTodayAttendance(todayRes.data);

      // Fetch History for Stats
      const historyRes = await api.get('/attendance/history');
      const history = historyRes.data;

      const currentMonth = new Date().getMonth();
      const currentMonthHistory = history.filter(h => new Date(h.date).getMonth() === currentMonth);

      setStats({
        present: currentMonthHistory.filter(h => h.status === 'present').length,
        late: currentMonthHistory.filter(h => h.status === 'late').length,
        permitted: 0, // Placeholder
        absent: 0 // Placeholder
      });

      // Fetch Recent Leaves
      const leaveRes = await api.get('/leaves/my');
      setRecentLeaves(leaveRes.data.slice(0, 3));

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }} className="fade-in">
      {/* Welcome Header */}
      <div style={{ marginBottom: '2.5rem' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 'bold', color: '#1e293b', marginBottom: '0.5rem' }}>
          Halo, {user?.name}! 👋
        </h1>
        <p style={{ color: '#64748b', fontSize: '1.1rem' }}>Selamat datang di dashboard panel Anda.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>

        {/* Left Column: Today's Status & Quick Stats */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>

          {/* Today's Card */}
          <div className="card" style={{
            padding: '2rem',
            background: 'linear-gradient(135deg, #1e293b 0%, #334155 100%)',
            color: 'white',
            border: 'none',
            position: 'relative',
            overflow: 'hidden'
          }}>
            {loading ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div className="skeleton" style={{ width: '100px', height: '24px', borderRadius: '1rem', opacity: 0.2 }}></div>
                <div className="skeleton" style={{ width: '200px', height: '30px', borderRadius: '4px', opacity: 0.2 }}></div>
                <div className="skeleton" style={{ width: '150px', height: '40px', borderRadius: '4px', opacity: 0.2 }}></div>
              </div>
            ) : (
              <div style={{ position: 'relative', zIndex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                  <span style={{ fontSize: '0.875rem', opacity: 0.8, background: 'rgba(255,255,255,0.1)', padding: '0.25rem 0.75rem', borderRadius: '1rem' }}>
                    Status Hari Ini
                  </span>
                  <Clock size={20} style={{ opacity: 0.8 }} />
                </div>

                <h3 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>
                  {todayAttendance?.time_in ? 'Sudah Absen Masuk' : 'Belum Absen Masuk'}
                </h3>
                <p style={{ opacity: 0.7, marginBottom: '2rem' }}>
                  {todayAttendance?.time_in
                    ? `Anda masuk jam ${todayAttendance.time_in.substring(0, 5)} WIB`
                    : 'Jangan lupa untuk melakukan presensi hari ini.'}
                </p>

                <Link
                  to="/karyawan/attendance"
                  className="btn btn-primary"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    background: 'white',
                    color: '#1e293b',
                    fontSize: '0.875rem',
                    fontWeight: 600,
                    padding: '0.75rem 1.5rem'
                  }}
                >
                  Ke Menu Absen <ArrowRight size={16} />
                </Link>
              </div>
            )}
            <div style={{
              position: 'absolute',
              right: '-20px',
              bottom: '-20px',
              opacity: 0.1,
              transform: 'rotate(-15deg)'
            }}>
              <Clock size={150} />
            </div>
          </div>

          {/* Monthly Stats Summary */}
          <div className="card" style={{ padding: '1.5rem' }}>
            <h3 style={{ fontSize: '1.125rem', fontWeight: 600, color: '#1e293b', marginBottom: '1.5rem' }}>
              Ringkasan Bulan Ini
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              {loading ? [1, 2, 3, 4].map(i => (
                <div key={i} className="skeleton" style={{ height: '80px', borderRadius: '0.75rem' }}></div>
              )) : (
                <>
                  <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: '0.75rem', textAlign: 'center' }}>
                    <p style={{ fontSize: '0.75rem', color: '#64748b', marginBottom: '0.5rem' }}>Hadir</p>
                    <p style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#22c55e' }}>{stats.present}</p>
                  </div>
                  <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: '0.75rem', textAlign: 'center' }}>
                    <p style={{ fontSize: '0.75rem', color: '#64748b', marginBottom: '0.5rem' }}>Terlambat</p>
                    <p style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#f59e0b' }}>{stats.late}</p>
                  </div>
                  <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: '0.75rem', textAlign: 'center' }}>
                    <p style={{ fontSize: '0.75rem', color: '#64748b', marginBottom: '0.5rem' }}>Izin</p>
                    <p style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#3b82f6' }}>{stats.permitted}</p>
                  </div>
                  <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: '0.75rem', textAlign: 'center' }}>
                    <p style={{ fontSize: '0.75rem', color: '#64748b', marginBottom: '0.5rem' }}>Alpha</p>
                    <p style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#ef4444' }}>{stats.absent}</p>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Recent Leaves & Announcements */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>

          {/* Recent Leave Requests */}
          <div className="card" style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h3 style={{ fontSize: '1.125rem', fontWeight: 600, color: '#1e293b' }}>Izin/Cuti Terakhir</h3>
              <Link to="/karyawan/leaves" style={{ fontSize: '0.8125rem', color: '#3b82f6', textDecoration: 'none' }}>Lihat Semua</Link>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {loading ? [1, 2].map(i => (
                <div key={i} className="skeleton" style={{ height: '60px', borderRadius: '0.75rem' }}></div>
              )) : recentLeaves.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '2rem', color: '#94a3b8' }}>
                  <FileText size={32} style={{ margin: '0 auto 0.5rem', opacity: 0.5 }} />
                  <p style={{ fontSize: '0.875rem' }}>Belum ada pengajuan</p>
                </div>
              ) : (
                recentLeaves.map(leave => (
                  <div key={leave.id} style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '1rem',
                    background: '#f8fafc',
                    borderRadius: '0.75rem',
                    border: '1px solid #f1f5f9'
                  }}>
                    <div>
                      <p style={{ fontSize: '0.875rem', fontWeight: 600, color: '#1e293b' }}>{leave.type}</p>
                      <p style={{ fontSize: '0.75rem', color: '#64748b' }}>{new Date(leave.start_date).toLocaleDateString('id-ID')}</p>
                    </div>
                    <span style={{
                      fontSize: '0.7rem',
                      padding: '0.25rem 0.6rem',
                      borderRadius: '1rem',
                      background: leave.status === 'approved' ? '#dcfce7' : leave.status === 'rejected' ? '#fee2e2' : '#fef3c7',
                      color: leave.status === 'approved' ? '#166534' : leave.status === 'rejected' ? '#991b1b' : '#92400e',
                      fontWeight: 500,
                      textTransform: 'capitalize'
                    }}>
                      {leave.status}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Simple Information Card */}
          <div className="card" style={{ padding: '1.5rem', borderLeft: '4px solid #3b82f6' }}>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <AlertCircle size={24} style={{ color: '#3b82f6' }} />
              <div>
                <h4 style={{ fontSize: '0.875rem', fontWeight: 600, color: '#1e293b', marginBottom: '0.25rem' }}>Update Kebijakan Kantor</h4>
                <p style={{ fontSize: '0.8125rem', color: '#64748b', lineHeight: '1.5' }}>
                  Mulai minggu depan, harap upload bukti jika Anda mengajukan izin sakit (Surat Keterangan Dokter).
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
