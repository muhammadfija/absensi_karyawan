import { useState, useEffect } from 'react';
import { UserCheck, UserX, Trash2, AlertCircle, CheckCircle, Clock, Download, TrendingUp, Mail, Calendar } from 'lucide-react';
import api from '../../services/api';
import ConfirmModal from '../../components/ConfirmModal';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

export default function ApprovalKaryawan() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ pending: 0, approved: 0, total: 0 });
  const [modalConfig, setModalConfig] = useState({
    isOpen: false,
    type: 'confirm',
    title: '',
    message: '',
    onConfirm: () => { }
  });

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await api.get('/users');
      setUsers(response.data);
      calculateStats(response.data);
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (data) => {
    setStats({
      total: data.length,
      pending: data.filter(u => !u.is_approved).length,
      approved: data.filter(u => u.is_approved).length,
    });
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    const tableColumn = ["No", "Nama", "Status", "Tanggal Daftar"];
    const tableRows = [];

    users.forEach((user, index) => {
      const rowData = [
        index + 1,
        user.name,
        user.is_approved ? 'Aktif' : 'Pending',
        new Date(user.created_at).toLocaleDateString('id-ID')
      ];
      tableRows.push(rowData);
    });

    doc.setFontSize(18);
    doc.text("Daftar Pengguna & Status Approval", 14, 20);
    doc.setFontSize(11);
    doc.text(`Total Pengguna: ${users.length}`, 14, 28);
    doc.text(`Dicetak pada: ${new Date().toLocaleString('id-ID')}`, 14, 34);

    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 40
    });
    doc.save("Daftar_Approval_Karyawan.pdf");
  };

  const handleApprove = (user) => {
    setModalConfig({
      isOpen: true,
      type: 'success',
      title: 'Setujui Karyawan',
      message: `Apakah Anda yakin ingin menyetujui akun ${user.name}? Karyawan akan mendapatkan akses penuh ke fitur absensi.`,
      confirmText: 'Setujui Sekarang',
      onConfirm: () => executeApprove(user.id)
    });
  };

  const executeApprove = async (userId) => {
    try {
      await api.put(`/users/${userId}/approve`);
      fetchUsers();
    } catch (error) {
      console.error('Error approving user:', error);
    }
  };

  const handleReject = (user) => {
    setModalConfig({
      isOpen: true,
      type: 'confirm',
      title: 'Tangguhkan Akun',
      message: `Tangguhkan akses untuk ${user.name}? Mereka tidak akan bisa login sementara waktu.`,
      confirmText: 'Tangguhkan',
      onConfirm: () => executeReject(user.id)
    });
  };

  const executeReject = async (userId) => {
    try {
      await api.put(`/users/${userId}/reject`);
      fetchUsers();
    } catch (error) {
      console.error('Error rejecting user:', error);
    }
  };

  const handleDelete = (user) => {
    setModalConfig({
      isOpen: true,
      type: 'danger',
      title: 'Hapus Akun Permanen',
      message: `PERINGATAN: Menghapus akun ${user.name} akan menghapus seluruh datanya di sistem.`,
      confirmText: 'Hapus Permanen',
      onConfirm: () => executeDelete(user.id)
    });
  };

  const executeDelete = async (userId) => {
    try {
      await api.delete(`/users/${userId}`);
      fetchUsers();
    } catch (error) {
      console.error('Error deleting user:', error);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  return (
    <div className="fade-in">
      {/* High-End Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem', marginBottom: '2.5rem' }}>
        <div className="card" style={{ padding: '2rem', background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)', color: 'white', border: 'none' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <p style={{ opacity: 0.8, fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem' }}>Total Pengguna</p>
              <p style={{ fontSize: '2.5rem', fontWeight: 800 }}>{stats.total}</p>
            </div>
            <div style={{ padding: '1rem', background: 'rgba(255,255,255,0.2)', borderRadius: '1.25rem' }}>
              <UserCheck size={32} />
            </div>
          </div>
        </div>

        <div className="card" style={{ padding: '2rem', background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)', color: 'white', border: 'none' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <p style={{ opacity: 0.8, fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem' }}>Pending Approval</p>
              <p style={{ fontSize: '2.5rem', fontWeight: 800 }}>{stats.pending}</p>
            </div>
            <div style={{ padding: '1rem', background: 'rgba(255,255,255,0.2)', borderRadius: '1.25rem' }}>
              <Clock size={32} />
            </div>
          </div>
        </div>

        <div className="card" style={{ padding: '2rem', background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', color: 'white', border: 'none' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <p style={{ opacity: 0.8, fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem' }}>Akun Terverifikasi</p>
              <p style={{ fontSize: '2.5rem', fontWeight: 800 }}>{stats.approved}</p>
            </div>
            <div style={{ padding: '1rem', background: 'rgba(255,255,255,0.2)', borderRadius: '1.25rem' }}>
              <CheckCircle size={32} />
            </div>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#1e293b' }}>Daftar Pengajuan Akun</h2>
        <button onClick={exportPDF} className="btn" style={{ background: '#f8fafc', border: '1px solid #e2e8f0', color: '#475569' }}>
          <Download size={20} /> Export Report
        </button>
      </div>

      {stats.pending > 0 && (
        <div className="fade-in" style={{
          padding: '1.25rem 2rem',
          background: 'linear-gradient(90deg, #fef3c7 0%, #fff 100%)',
          borderLeft: '4px solid #f59e0b',
          borderRadius: '1rem',
          marginBottom: '2rem',
          display: 'flex',
          alignItems: 'center',
          gap: '1.25rem',
          boxShadow: '0 4px 15px rgba(245, 158, 11, 0.1)'
        }}>
          <div style={{ background: '#fff', padding: '0.6rem', borderRadius: '50%', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
            <AlertCircle size={24} style={{ color: '#f59e0b' }} />
          </div>
          <div>
            <p style={{ fontWeight: 800, color: '#92400e', fontSize: '1rem' }}>Attention Needed!</p>
            <p style={{ color: '#b45309', fontSize: '0.9rem' }}>Terdapat <strong>{stats.pending}</strong> akun baru yang menunggu verifikasi admin untuk dapat mengakses sistem.</p>
          </div>
        </div>
      )}

      {/* Modern Card List */}
      <div style={{ display: 'grid', gap: '1.25rem' }}>
        {loading ? (
          [1, 2, 3].map(i => <div key={i} className="card" style={{ height: '140px', background: '#f8fafc', border: 'none' }}></div>)
        ) : users.length === 0 ? (
          <div className="card" style={{ padding: '5rem', textAlign: 'center' }}>
            <UserCheck size={64} style={{ color: '#cbd5e1', marginBottom: '1.5rem' }} />
            <p style={{ fontWeight: 700, fontSize: '1.25rem' }}>Database Kosong</p>
          </div>
        ) : (
          users.map((user) => (
            <div key={user.id} className="card" style={{ padding: '1.5rem 2rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                  <div style={{
                    width: '64px',
                    height: '64px',
                    borderRadius: '1.25rem',
                    background: user.is_approved ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)' : 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'white',
                    fontWeight: 800,
                    boxShadow: '0 8px 16px -4px rgba(0,0,0,0.1)',
                    overflow: 'hidden'
                  }}>
                    {user.avatar ? (
                      <img
                        src={`${(import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api').replace('/api', '')}/storage/${user.avatar}`}
                        alt={user.name}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    ) : (
                      user.name.charAt(0)
                    )}
                  </div>
                  <div>
                    <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#1e293b', marginBottom: '0.4rem' }}>{user.name}</h3>
                    <div style={{ display: 'flex', gap: '1.25rem' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#64748b', fontSize: '0.85rem', fontWeight: 600 }}>
                        <Mail size={14} /> {user.email}
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#64748b', fontSize: '0.85rem', fontWeight: 600 }}>
                        <Calendar size={14} /> Registered: {formatDate(user.created_at)}
                      </span>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                  <span style={{
                    padding: '0.4rem 1rem',
                    borderRadius: '2rem',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    background: user.is_approved ? '#dcfce7' : '#fef3c7',
                    color: user.is_approved ? '#166534' : '#92400e',
                    border: '1px solid transparent'
                  }}>
                    {user.is_approved ? 'VERIFIED' : 'PENDING'}
                  </span>

                  <div style={{ display: 'flex', gap: '0.6rem' }}>
                    {!user.is_approved ? (
                      <button onClick={() => handleApprove(user)} title="Approve" className="btn" style={{ background: '#10b981', color: 'white', padding: '0.75rem' }}><UserCheck size={20} /></button>
                    ) : (
                      <button onClick={() => handleReject(user)} title="Suspend" className="btn" style={{ background: '#f59e0b', color: 'white', padding: '0.75rem' }}><UserX size={20} /></button>
                    )}
                    <button onClick={() => handleDelete(user)} title="Delete" className="btn" style={{ background: '#f43f5e', color: 'white', padding: '0.75rem' }}><Trash2 size={20} /></button>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <ConfirmModal
        isOpen={modalConfig.isOpen}
        onClose={() => setModalConfig({ ...modalConfig, isOpen: false })}
        onConfirm={modalConfig.onConfirm}
        title={modalConfig.title}
        message={modalConfig.message}
        type={modalConfig.type}
        confirmText={modalConfig.confirmText}
      />
    </div>
  );
}
