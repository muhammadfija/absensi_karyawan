import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { LogIn, Mail, Lock, Loader2, ArrowRight, ShieldCheck, Zap, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(email, password);
      if (user.role === 'admin') navigate('/admin/dashboard');
      else navigate('/karyawan/dashboard');
    } catch (err) {
      alert('Login gagal! Periksa email dan password Anda.');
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
      background: '#0a0a0c',
      padding: '1.5rem',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Premium Cinematic Background Nodes */}
      <div style={{ position: 'absolute', top: '-10%', right: '-5%', width: '50%', height: '60%', background: 'radial-gradient(circle, rgba(99, 102, 241, 0.15) 0%, transparent 70%)', filter: 'blur(80px)' }}></div>
      <div style={{ position: 'absolute', bottom: '-15%', left: '-10%', width: '60%', height: '70%', background: 'radial-gradient(circle, rgba(244, 63, 94, 0.1) 0%, transparent 70%)', filter: 'blur(100px)' }}></div>

      <div className="fade-in" style={{
        width: '100%',
        maxWidth: '460px',
        position: 'relative',
        zIndex: 10
      }}>

        {/* Top Branding Section */}
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <div style={{
            display: 'inline-flex',
            padding: '0.75rem 1.5rem',
            background: 'rgba(255,255,255,0.03)',
            borderRadius: '100px',
            border: '1px solid rgba(255,255,255,0.08)',
            alignItems: 'center',
            gap: '0.75rem',
            marginBottom: '1.5rem',
            backdropFilter: 'blur(10px)'
          }}>
            <Zap size={16} fill="#6366f1" color="#6366f1" />
            <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase' }}>Smart Attendance System</span>
          </div>
          <h1 style={{ fontSize: '2.75rem', fontWeight: 800, color: 'white', letterSpacing: '-0.04em', lineHeight: 1.1 }}>
            PT <span style={{ color: '#6366f1' }}>Mubarok</span>
          </h1>
        </div>

        <div className="card" style={{
          padding: '3.5rem 3rem',
          background: 'rgba(255, 255, 255, 0.03)',
          backdropFilter: 'blur(40px) saturate(180%)',
          WebkitBackdropFilter: 'blur(40px) saturate(180%)',
          borderRadius: '2.5rem',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          boxShadow: '0 40px 100px -20px rgba(0, 0, 0, 0.8)'
        }}>

          <form onSubmit={handleSubmit} style={{ textAlign: 'left' }}>
            <div style={{ marginBottom: '1.75rem' }}>
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#94a3b8', marginBottom: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Email</label>
              <div style={{ position: 'relative' }}>
                <Mail size={18} style={{ position: 'absolute', left: '1.25rem', top: '50%', transform: 'translateY(-50%)', color: '#6366f1' }} />
                <input
                  required
                  type="email"
                  placeholder="name@mubarok.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={{
                    padding: '0 1rem 0 3.5rem',
                    height: '60px',
                    borderRadius: '1.25rem',
                    fontSize: '1rem',
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    color: 'white',
                    outline: 'none',
                    transition: 'all 0.3s'
                  }}
                  onFocus={(e) => {
                    e.target.style.background = 'rgba(255,255,255,0.08)';
                    e.target.style.borderColor = '#6366f1';
                    e.target.style.boxShadow = '0 0 20px rgba(99, 102, 241, 0.2)';
                  }}
                  onBlur={(e) => {
                    e.target.style.background = 'rgba(255,255,255,0.05)';
                    e.target.style.borderColor = 'rgba(255,255,255,0.1)';
                    e.target.style.boxShadow = 'none';
                  }}
                />
              </div>
            </div>

            <div style={{ marginBottom: '2.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                <label style={{ fontSize: '0.75rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Password</label>
                <a href="#" style={{ fontSize: '0.75rem', color: '#6366f1', fontWeight: 700 }}>Recovery?</a>
              </div>
              <div style={{ position: 'relative' }}>
                <Lock size={18} style={{ position: 'absolute', left: '1.25rem', top: '50%', transform: 'translateY(-50%)', color: '#6366f1' }} />
                <input
                  required
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={{
                    padding: '0 3.5rem 0 3.5rem',
                    height: '60px',
                    borderRadius: '1.25rem',
                    fontSize: '1rem',
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    color: 'white',
                    outline: 'none',
                    transition: 'all 0.3s'
                  }}
                  onFocus={(e) => {
                    e.target.style.background = 'rgba(255,255,255,0.08)';
                    e.target.style.borderColor = '#6366f1';
                    e.target.style.boxShadow = '0 0 20px rgba(99, 102, 241, 0.2)';
                  }}
                  onBlur={(e) => {
                    e.target.style.background = 'rgba(255,255,255,0.05)';
                    e.target.style.borderColor = 'rgba(255,255,255,0.1)';
                    e.target.style.boxShadow = 'none';
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute',
                    right: '1.25rem',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    color: '#94a3b8',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    padding: 0
                  }}
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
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
                marginBottom: '2rem',
                background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
                color: 'white',
                boxShadow: '0 20px 40px -10px rgba(99, 102, 241, 0.5)',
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
                  <span>Login</span>
                  <ArrowRight size={20} />
                </>
              )}
            </button>

            <div style={{ textAlign: 'center' }}>
              <p style={{ color: '#64748b', fontSize: '0.9rem', fontWeight: 500 }}>
                Belum punya akun?{' '}
                <Link to="/register" style={{ color: 'white', fontWeight: 800, textDecoration: 'none', borderBottom: '2px solid #6366f1' }}>
                  Daftar Sekarang
                </Link>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
