import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, Users, Clock, Calendar, FileText, LogOut, UserCheck, User, Building2 } from 'lucide-react';

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = user?.role === 'admin' ? [
    { label: 'Dashboard', path: '/admin/dashboard', icon: <LayoutDashboard size={20} /> },
    { label: 'Approval Karyawan', path: '/admin/approval', icon: <UserCheck size={20} /> },
    { label: 'Data Karyawan', path: '/admin/data-karyawan', icon: <Users size={20} /> },
    { label: 'Absensi', path: '/admin/absensi', icon: <Clock size={20} /> },
    { label: 'Izin/Cuti', path: '/admin/izin-cuti', icon: <Calendar size={20} /> },
    { label: 'Laporan', path: '/admin/laporan', icon: <FileText size={20} /> },
    { label: 'Profil Saya', path: '/admin/profile', icon: <User size={20} /> },
  ] : [
    { label: 'Dashboard', path: '/karyawan/dashboard', icon: <LayoutDashboard size={20} /> },
    { label: 'Absen Saya', path: '/karyawan/attendance', icon: <Clock size={20} /> },
    { label: 'Izin Saya', path: '/karyawan/leaves', icon: <Calendar size={20} /> },
    { label: 'Profil Saya', path: '/karyawan/profile', icon: <User size={20} /> },
  ];

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#f4f7fa' }}>
      {/* Sidebar - Sleek Dark Design */}
      <aside style={{
        width: '280px',
        background: 'linear-gradient(180deg, #0f172a 0%, #1e293b 100%)',
        color: 'white',
        display: 'flex',
        flexDirection: 'column',
        position: 'fixed',
        height: '100vh',
        zIndex: 50,
        boxShadow: '10px 0 30px -10px rgba(0,0,0,0.2)'
      }}>
        <div style={{ padding: '2.5rem 2rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{
            width: '40px',
            height: '40px',
            background: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 8px 16px -4px rgba(99, 102, 241, 0.5)'
          }}>
            <Building2 size={24} color="white" />
          </div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, letterSpacing: '-0.02em', background: 'linear-gradient(to right, #fff, #94a3b8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            PT Mubarok
          </h1>
        </div>

        <nav style={{ flex: 1, padding: '0 1.25rem' }}>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            {navItems.map((item) => {
              const isActive = location.pathname.startsWith(item.path);
              return (
                <li key={item.path}>
                  <Link to={item.path} style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '1rem',
                    padding: '0.9rem 1.25rem',
                    borderRadius: '1rem',
                    color: isActive ? 'white' : '#94a3b8',
                    background: isActive ? 'linear-gradient(90deg, rgba(99, 102, 241, 0.15) 0%, rgba(99, 102, 241, 0) 100%)' : 'transparent',
                    borderLeft: isActive ? '4px solid #6366f1' : '4px solid transparent',
                    textDecoration: 'none',
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    fontWeight: isActive ? 600 : 400,
                  }}>
                    <span style={{
                      color: isActive ? '#6366f1' : 'inherit',
                      transition: 'color 0.3s'
                    }}>
                      {item.icon}
                    </span>
                    <span style={{ fontSize: '0.95rem' }}>{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div style={{ padding: '1.5rem', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
          <div style={{
            background: 'rgba(255,255,255,0.03)',
            padding: '1.25rem',
            borderRadius: '1.25rem',
            marginBottom: '1rem',
            border: '1px solid rgba(255,255,255,0.05)'
          }}>
            <p style={{ fontSize: '0.75rem', color: '#64748b', marginBottom: '0.5rem' }}>Logged in as</p>
            <Link to={user?.role === 'admin' ? '/admin/profile' : '/karyawan/profile'} style={{ textDecoration: 'none' }}>
              <p style={{ fontSize: '0.9rem', fontWeight: 600, color: 'white', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                {user?.name}
                <User size={12} color="#6366f1" />
              </p>
            </Link>
          </div>
          <button onClick={handleLogout} style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            padding: '0.9rem 1.25rem',
            color: '#f43f5e',
            background: 'rgba(244, 63, 94, 0.05)',
            border: 'none',
            cursor: 'pointer',
            borderRadius: '1rem',
            fontWeight: 600,
            transition: 'all 0.2s'
          }}
            onMouseOver={(e) => e.currentTarget.style.background = 'rgba(244, 63, 94, 0.1)'}
            onMouseOut={(e) => e.currentTarget.style.background = 'rgba(244, 63, 94, 0.05)'}
          >
            <LogOut size={18} />
            <span>Keluar Akun</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main style={{ marginLeft: '280px', flex: 1, padding: '2.5rem', minHeight: '100vh', maxWidth: '1600px' }}>
        <header style={{
          marginBottom: '3rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          animation: 'fadeInDown 0.6s ease-out'
        }}>
          <div>
            <h2 style={{ fontSize: '2rem', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.03em' }}>
              {navItems.find(i => location.pathname.startsWith(i.path))?.label || 'Dashboard'}
            </h2>
            <p style={{ color: '#64748b', marginTop: '0.25rem' }}>Kelola absensi dan produktivitas tim Anda</p>
          </div>
          <div style={{
            padding: '0.75rem 1.5rem',
            background: 'white',
            borderRadius: '1rem',
            boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)',
            fontSize: '0.9rem',
            fontWeight: 600,
            color: '#475569',
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            border: '1px solid rgba(226, 232, 240, 0.8)'
          }}>
            <Calendar size={18} color="#6366f1" />
            {new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </div>
        </header>

        <div className="fade-in">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
