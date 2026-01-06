import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { UserPlus, Mail, Lock, User, Loader2, ShieldCheck, ArrowRight, CheckCircle2, Info, Eye, EyeOff } from 'lucide-react';
import api from '../services/api';

export default function Register() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    password_confirmation: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/register', formData);
      alert('Registrasi berhasil! Silakan tunggu persetujuan admin.');
      navigate('/login');
    } catch (err) {
      alert(err.response?.data?.message || 'Registrasi gagal!');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: '#0a0f1d',
      padding: '2rem',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Cinematic Ambient Lighting */}
      <div style={{ position: 'absolute', bottom: '-10%', left: '-5%', width: '50%', height: '50%', background: 'radial-gradient(circle, rgba(16, 185, 129, 0.1) 0%, transparent 70%)', filter: 'blur(100px)' }}></div>
      <div style={{ position: 'absolute', top: '-10%', right: '-5%', width: '40%', height: '60%', background: 'radial-gradient(circle, rgba(99, 102, 241, 0.1) 0%, transparent 70%)', filter: 'blur(100px)' }}></div>

      <div className="fade-in" style={{ width: '100%', maxWidth: '1000px', position: 'relative', zIndex: 10, display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: '0', background: 'rgba(255,255,255,0.02)', borderRadius: '3rem', border: '1px solid rgba(255,255,255,0.06)', overflow: 'hidden', boxShadow: '0 50px 100px -20px rgba(0,0,0,0.5)', backdropFilter: 'blur(20px)' }}>

        {/* Left Side: Onboarding Info */}
        <div style={{ padding: '4rem 3rem', background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.1) 0%, rgba(16, 185, 129, 0.1) 100%)', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <div style={{ width: '60px', height: '60px', background: '#10b981', borderRadius: '1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '2rem', boxShadow: '0 10px 20px rgba(16, 185, 129, 0.3)' }}>
            <UserPlus size={32} color="white" />
          </div>
          <h2 style={{ fontSize: '2.5rem', fontWeight: 800, color: 'white', marginBottom: '1.5rem', letterSpacing: '-0.02em', lineHeight: 1.1 }}>PT <span style={{ color: '#10b981' }}>Mubarok</span></h2>
          <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '1.1rem', lineHeight: '1.6', marginBottom: '3rem' }}>Sistem Manajemen Kehadiran Digital Terpadu untuk Karyawan PT Mubarok.</p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', color: 'rgba(255,255,255,0.8)', fontSize: '0.95rem', fontWeight: 600 }}>
              <CheckCircle2 size={20} color="#10b981" /> Tracking lokasi presisi tinggi
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', color: 'rgba(255,255,255,0.8)', fontSize: '0.95rem', fontWeight: 600 }}>
              <CheckCircle2 size={20} color="#10b981" /> Pengajuan izin & cuti otomatis
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', color: 'rgba(255,255,255,0.8)', fontSize: '0.95rem', fontWeight: 600 }}>
              <CheckCircle2 size={20} color="#10b981" /> Akses riwayat kehadiran real-time
            </div>
          </div>
        </div>

        {/* Right Side: Form */}
        <div style={{ padding: '4rem 4rem', background: 'rgba(255,255,255,0.03)' }}>
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gap: '1.75rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: 800, color: '#94a3b8', marginBottom: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Nama Lengkap</label>
                <div style={{ position: 'relative' }}>
                  <User size={18} style={{ position: 'absolute', left: '1.25rem', top: '50%', transform: 'translateY(-50%)', color: '#10b981' }} />
                  <input
                    required
                    placeholder="Masukkan nama sesuai KTP"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    style={{ padding: '0 1rem 0 3.5rem', height: '56px', borderRadius: '1.1rem', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', color: 'white' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: 800, color: '#94a3b8', marginBottom: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Email</label>
                <div style={{ position: 'relative' }}>
                  <Mail size={18} style={{ position: 'absolute', left: '1.25rem', top: '50%', transform: 'translateY(-50%)', color: '#10b981' }} />
                  <input
                    required
                    type="email"
                    placeholder="name@mubarok.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    style={{ padding: '0 1rem 0 3.5rem', height: '56px', borderRadius: '1.1rem', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', color: 'white' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: 800, color: '#94a3b8', marginBottom: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Password</label>
                  <div style={{ position: 'relative' }}>
                    <Lock size={18} style={{ position: 'absolute', left: '1.25rem', top: '50%', transform: 'translateY(-50%)', color: '#10b981' }} />
                    <input
                      required
                      type={showPassword ? 'text' : 'password'}
                      placeholder="••••••••"
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      style={{ padding: '0 3rem 0 3.5rem', height: '56px', borderRadius: '1.1rem', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', color: 'white' }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      style={{ position: 'absolute', right: '1rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', display: 'flex', alignItems: 'center', padding: 0 }}
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: 800, color: '#94a3b8', marginBottom: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Konfirmasi Password</label>
                  <div style={{ position: 'relative' }}>
                    <ShieldCheck size={18} style={{ position: 'absolute', left: '1.25rem', top: '50%', transform: 'translateY(-50%)', color: '#10b981' }} />
                    <input
                      required
                      type={showConfirmPassword ? 'text' : 'password'}
                      placeholder="••••••••"
                      value={formData.password_confirmation}
                      onChange={(e) => setFormData({ ...formData, password_confirmation: e.target.value })}
                      style={{ padding: '0 3rem 0 3.5rem', height: '56px', borderRadius: '1.1rem', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', color: 'white' }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      style={{ position: 'absolute', right: '1rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', display: 'flex', alignItems: 'center', padding: 0 }}
                    >
                      {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>
              </div>

              <div style={{
                background: 'rgba(16, 185, 129, 0.05)',
                border: '1px solid rgba(16, 185, 129, 0.15)',
                padding: '1rem 1.25rem',
                borderRadius: '1rem',
                display: 'flex',
                gap: '0.75rem',
                alignItems: 'center',
                marginTop: '0.5rem'
              }}>
                <Info size={18} color="#10b981" />
                <p style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.7)', fontWeight: 500 }}>Akun memerlukan aktivasi dari Admin PT Mubarok setelah pendaftaran.</p>
              </div>

              <button
                disabled={loading}
                type="submit"
                className="btn"
                style={{
                  width: '100%',
                  height: '64px',
                  borderRadius: '1.25rem',
                  fontSize: '1.1rem',
                  fontWeight: 800,
                  marginTop: '1rem',
                  background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                  color: 'white',
                  boxShadow: '0 20px 40px -10px rgba(16, 185, 129, 0.4)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '1rem',
                  border: 'none',
                  cursor: 'pointer'
                }}
              >
                {loading ? <Loader2 className="spinner" /> : (
                  <>
                    <span>Daftar</span>
                    <ArrowRight size={20} />
                  </>
                )}
              </button>
            </div>

            <div style={{ textAlign: 'center', marginTop: '2.5rem' }}>
              <p style={{ color: '#64748b', fontSize: '0.9rem', fontWeight: 500 }}>
                Sudah ada akun?{' '}
                <Link to="/login" style={{ color: 'white', fontWeight: 800, textDecoration: 'none', borderBottom: '2px solid #10b981' }}>
                  Login Sekarang
                </Link>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
