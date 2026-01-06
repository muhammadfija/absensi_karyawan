import { useState, useEffect, useRef } from 'react';
import { User, Mail, Lock, Shield, Save, Camera, Phone, MapPin, Briefcase, BadgeCheck, AlertCircle, Eye, EyeOff } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Loader } from '../components/Loading';

export default function Profile() {
  const { user, setUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [avatarPreview, setAvatarPreview] = useState(null);
  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
    nik: '',
    position: '',
    department: '',
    address: '',
    phone: '',
    avatar: null
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await api.get('/profile');
      setProfile(res.data);
      setFormData({
        name: res.data.name || '',
        email: res.data.email || '',
        password: '',
        password_confirmation: '',
        nik: res.data.employee?.nik || '',
        position: res.data.employee?.position || '',
        department: res.data.employee?.department || '',
        address: res.data.employee?.address || '',
        phone: res.data.employee?.phone || '',
        avatar: null
      });
      if (res.data.avatar) {
        // Construct full URL for avatar if needed, or rely on backend to serve it
        // Assuming Laravel storage link is setup and reachable via /storage/
        setAvatarPreview(`${(import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api').replace('/api', '')}/storage/${res.data.avatar}`);
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData({ ...formData, avatar: file });
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage({ type: '', text: '' });

    const data = new FormData();
    data.append('name', formData.name);
    data.append('email', formData.email);
    if (formData.password) {
      data.append('password', formData.password);
      data.append('password_confirmation', formData.password_confirmation);
    }
    if (formData.avatar) {
      data.append('avatar', formData.avatar);
    }
    // Only append employee data if user is employee
    if (profile?.role === 'karyawan') {
      data.append('nik', formData.nik);
      data.append('position', formData.position);
      data.append('department', formData.department);
      data.append('address', formData.address);
      data.append('phone', formData.phone);
    }

    // Have to use POST with _method=PUT for file uploads in Laravel if strictly using PUT, 
    // but FormData usually works best with POST. Let's try sending as POST with _method spoofing if PUT fails with files.
    // Actually, Laravel handles PUT with files sometimes poorly depending on server config. 
    // Best practice: POST with _method: 'PUT'
    data.append('_method', 'PUT');

    try {
      const res = await api.post('/profile', data, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      setProfile(res.data.user);
      setUser(res.data.user); // Update global auth context
      setMessage({ type: 'success', text: 'Profil Anda berhasil diperbarui!' });
      setFormData(prev => ({ ...prev, password: '', password_confirmation: '', avatar: null }));

      setTimeout(() => setMessage({ type: '', text: '' }), 5000);
    } catch (error) {
      const errorMsg = error.response?.data?.message || 'Gagal memperbarui profil.';
      setMessage({ type: 'error', text: errorMsg });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
      <Loader size="40px" />
    </div>
  );

  return (
    <div className="fade-in" style={{ maxWidth: '1000px', margin: '0 auto' }}>
      <div style={{ marginBottom: '2.5rem' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 800, color: '#1e293b', marginBottom: '0.5rem' }}>Pengaturan Profil</h1>
        <p style={{ color: '#64748b' }}>Kelola informasi akun dan data kepegawaian Anda</p>
      </div>

      {message.text && (
        <div style={{
          padding: '1.25rem 1.5rem',
          borderRadius: '1.25rem',
          background: message.type === 'success' ? '#dcfce7' : '#fee2e2',
          color: message.type === 'success' ? '#166534' : '#991b1b',
          marginBottom: '2rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          border: `1px solid ${message.type === 'success' ? '#bbf7d0' : '#fecaca'}`,
          fontWeight: 600
        }}>
          {message.type === 'success' ? <BadgeCheck size={20} /> : <AlertCircle size={20} />}
          {message.text}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: '2.5rem' }}>

        {/* Left Side: Avatar Card */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="card" style={{ padding: '2.5rem 2rem', textAlign: 'center' }}>
            <div style={{ position: 'relative', display: 'inline-block', marginBottom: '1.5rem' }}>
              {avatarPreview ? (
                <img
                  src={avatarPreview}
                  alt="Profile"
                  style={{
                    width: '120px',
                    height: '120px',
                    borderRadius: '50%',
                    objectFit: 'cover',
                    border: '4px solid white',
                    boxShadow: '0 10px 25px -5px rgba(99, 102, 241, 0.4)'
                  }}
                />
              ) : (
                <div style={{
                  width: '120px',
                  height: '120px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white',
                  fontSize: '3rem',
                  fontWeight: 800,
                  border: '4px solid white',
                  boxShadow: '0 10px 25px -5px rgba(99, 102, 241, 0.4)'
                }}>
                  {formData.name.charAt(0)}
                </div>
              )}

              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="image/*"
                style={{ display: 'none' }}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current.click()}
                title="Ganti Foto"
                style={{
                  position: 'absolute',
                  bottom: '5px',
                  right: '5px',
                  background: '#1e293b',
                  color: 'white',
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: '3px solid white',
                  cursor: 'pointer'
                }}>
                <Camera size={16} />
              </button>
            </div>

            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#1e293b', marginBottom: '0.25rem' }}>{formData.name}</h3>
            <p style={{ color: '#94a3b8', fontSize: '0.875rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '1.5rem' }}>
              {profile?.role === 'admin' ? 'Administrator' : (profile?.employee?.position || 'Employee')}
            </p>

            <div style={{
              background: '#f8fafc',
              padding: '0.75rem',
              borderRadius: '1rem',
              fontSize: '0.8rem',
              color: '#64748b',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              fontWeight: 600
            }}>
              <Shield size={14} color="#6366f1" /> Status: {profile?.is_approved ? 'Terverifikasi' : 'Pending'}
            </div>
          </div>

          <div className="card" style={{ padding: '1.5rem' }}>
            <h4 style={{ fontSize: '0.875rem', fontWeight: 800, color: '#1e293b', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Statistik Akun</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                <span style={{ color: '#94a3b8', fontWeight: 500 }}>Terdaftar Pada</span>
                <span style={{ color: '#475569', fontWeight: 700 }}>{new Date(profile?.created_at).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                <span style={{ color: '#94a3b8', fontWeight: 500 }}>ID Pengguna</span>
                <span style={{ color: '#475569', fontWeight: 700 }}>#{profile?.id}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Form */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <form onSubmit={handleSubmit} className="card" style={{ padding: '2.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2rem' }}>
              <div style={{ width: '40px', height: '40px', background: 'rgba(99, 102, 241, 0.1)', color: '#6366f1', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <User size={20} />
              </div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#1e293b' }}>Informasi Dasar</h3>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 700, color: '#64748b', marginBottom: '0.6rem', textTransform: 'uppercase' }}>Nama Lengkap</label>
                <div style={{ position: 'relative' }}>
                  <User size={18} style={{ position: 'absolute', left: '1.25rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                  <input
                    required
                    value={formData.name}
                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                    style={{ paddingLeft: '3.5rem' }}
                    placeholder="Masukkan nama"
                  />
                </div>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 700, color: '#64748b', marginBottom: '0.6rem', textTransform: 'uppercase' }}>Alamat Email</label>
                <div style={{ position: 'relative' }}>
                  <Mail size={18} style={{ position: 'absolute', left: '1.25rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                  <input
                    required
                    type="email"
                    value={formData.email}
                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                    style={{ paddingLeft: '3.5rem' }}
                    placeholder="nama@email.com"
                  />
                </div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2.5rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 700, color: '#64748b', marginBottom: '0.6rem', textTransform: 'uppercase' }}>Password Baru (Opsional)</label>
                <div style={{ position: 'relative' }}>
                  <Lock size={18} style={{ position: 'absolute', left: '1.25rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={formData.password}
                    onChange={e => setFormData({ ...formData, password: e.target.value })}
                    style={{ padding: '0 3.5rem' }}
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    style={{ position: 'absolute', right: '1.25rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 700, color: '#64748b', marginBottom: '0.6rem', textTransform: 'uppercase' }}>Konfirmasi Password</label>
                <div style={{ position: 'relative' }}>
                  <Shield size={18} style={{ position: 'absolute', left: '1.25rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={formData.password_confirmation}
                    onChange={e => setFormData({ ...formData, password_confirmation: e.target.value })}
                    style={{ paddingLeft: '3.5rem' }}
                    placeholder="••••••••"
                  />
                </div>
              </div>
            </div>

            {profile?.role === 'karyawan' && (
              <>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', margin: '1rem 0 2rem', padding: '1rem 0', borderTop: '1px solid #f1f5f9' }}>
                  <div style={{ width: '40px', height: '40px', background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Briefcase size={20} />
                  </div>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#1e293b' }}>Data Kepegawaian</h3>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 700, color: '#64748b', marginBottom: '0.6rem', textTransform: 'uppercase' }}>NIK (Nomor Induk Karyawan)</label>
                    <input
                      value={formData.nik}
                      onChange={e => setFormData({ ...formData, nik: e.target.value })}
                      placeholder="Contoh: 2024001"
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 700, color: '#64748b', marginBottom: '0.6rem', textTransform: 'uppercase' }}>Nomor Telepon</label>
                    <div style={{ position: 'relative' }}>
                      <Phone size={18} style={{ position: 'absolute', left: '1.25rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                      <input
                        value={formData.phone}
                        onChange={e => setFormData({ ...formData, phone: e.target.value })}
                        style={{ paddingLeft: '3.5rem' }}
                        placeholder="0812xxxx"
                      />
                    </div>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 700, color: '#64748b', marginBottom: '0.6rem', textTransform: 'uppercase' }}>Jabatan</label>
                    <input
                      value={formData.position}
                      onChange={e => setFormData({ ...formData, position: e.target.value })}
                      placeholder="Contoh: Senior Developer"
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 700, color: '#64748b', marginBottom: '0.6rem', textTransform: 'uppercase' }}>Unit Kerja / Departemen</label>
                    <input
                      value={formData.department}
                      onChange={e => setFormData({ ...formData, department: e.target.value })}
                      placeholder="Contoh: IT Infrastructure"
                    />
                  </div>
                </div>

                <div style={{ marginBottom: '2.5rem' }}>
                  <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 700, color: '#64748b', marginBottom: '0.6rem', textTransform: 'uppercase' }}>Alamat Tinggal</label>
                  <div style={{ position: 'relative' }}>
                    <MapPin size={18} style={{ position: 'absolute', left: '1.25rem', top: '1.25rem', color: '#94a3b8' }} />
                    <textarea
                      rows="3"
                      value={formData.address}
                      onChange={e => setFormData({ ...formData, address: e.target.value })}
                      style={{ paddingLeft: '3.5rem', minHeight: '100px' }}
                      placeholder="Masukkan alamat lengkap..."
                    ></textarea>
                  </div>
                </div>
              </>
            )}

            <button disabled={saving} type="submit" className="btn btn-primary" style={{ width: '100%', padding: '1.25rem', borderRadius: '1.25rem' }}>
              {saving ? <Loader /> : (
                <>
                  <Save size={20} />
                  Simpan Semua Perubahan
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
