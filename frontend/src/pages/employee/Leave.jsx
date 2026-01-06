import { useState, useEffect } from 'react';
import { Calendar, FileText, Send, Clock, CheckCircle, XCircle, Plus, Info, Download, Trash2, Camera, AlertCircle } from 'lucide-react';
import api from '../../services/api';
import ConfirmModal from '../../components/ConfirmModal';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { useAuth } from '../../context/AuthContext';
import { SkeletonRow } from '../../components/Loading';

export default function Leave() {
  const { user } = useAuth();
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    type: 'permission',
    start_date: '',
    end_date: '',
    reason: ''
  });
  const [modalConfig, setModalConfig] = useState({
    isOpen: false,
    type: 'confirm',
    title: '',
    message: '',
    onConfirm: () => { }
  });

  useEffect(() => {
    fetchMyLeaves();
  }, []);

  const fetchMyLeaves = async () => {
    try {
      const res = await api.get('/leaves/my');
      setLeaves(res.data);
    } catch (error) {
      console.error('Error fetching leaves:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setModalConfig({
      isOpen: true,
      type: 'confirm',
      title: 'Kirim Pengajuan',
      message: 'Apakah Anda yakin ingin mengirim pengajuan izin/cuti ini? Admin akan meninjau permohonan Anda.',
      confirmText: 'Kirim Pengajuan',
      onConfirm: executeSubmit
    });
  };

  const executeSubmit = async () => {
    try {
      await api.post('/leaves', formData);
      setShowForm(false);
      setFormData({ type: 'permission', start_date: '', end_date: '', reason: '' });
      fetchMyLeaves();
    } catch (error) {
      alert(error.response?.data?.message || 'Gagal mengirim pengajuan');
    }
  };

  const deleteLeave = (id) => {
    setModalConfig({
      isOpen: true,
      type: 'danger',
      title: 'Batalkan Pengajuan',
      message: 'Apakah Anda yakin ingin membatalkan pengajuan ini?',
      confirmText: 'Ya, Batalkan',
      onConfirm: async () => {
        try {
          await api.delete(`/leaves/${id}`);
          fetchMyLeaves();
        } catch (error) {
          alert('Gagal membatalkan pengajuan');
        }
      }
    });
  };

  const getStatusBadge = (status) => {
    const config = {
      pending: { bg: '#fef3c7', color: '#92400e', text: 'Menunggu', icon: Clock },
      approved: { bg: '#dcfce7', color: '#166534', text: 'Disetujui', icon: CheckCircle },
      rejected: { bg: '#fee2e2', color: '#991b1b', text: 'Ditolak', icon: XCircle },
    };
    const s = config[status] || config.pending;
    const Icon = s.icon;
    return (
      <span style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.4rem',
        padding: '0.4rem 1rem',
        background: s.bg,
        color: s.color,
        borderRadius: '2rem',
        fontSize: '0.75rem',
        fontWeight: 700,
        textTransform: 'uppercase',
        letterSpacing: '0.025em'
      }}>
        <Icon size={14} />
        {s.text}
      </span>
    );
  };

  const getTypeLabel = (type) => {
    const types = { sick: 'Sakit', annual: 'Cuti Tahunan', permission: 'Izin', emergency: 'Darurat' };
    return types[type] || type;
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    const tableColumn = ["No", "Tipe", "Mulai", "Selesai", "Status", "Alasan"];
    const tableRows = [];

    leaves.forEach((item, index) => {
      const rowData = [
        index + 1,
        getTypeLabel(item.type),
        new Date(item.start_date).toLocaleDateString('id-ID'),
        new Date(item.end_date).toLocaleDateString('id-ID'),
        item.status === 'pending' ? 'Batal' : item.status === 'approved' ? 'Disetujui' : 'Ditolak',
        item.reason
      ];
      tableRows.push(rowData);
    });

    doc.setFontSize(18);
    doc.text("Riwayat Pengajuan Izin & Cuti", 14, 20);
    doc.setFontSize(11);
    doc.text(`Nama: ${user?.name}`, 14, 28);
    doc.text(`Dicetak pada: ${new Date().toLocaleString('id-ID')}`, 14, 34);

    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 40
    });
    doc.save(`Riwayat_Izin_Cuti_${user?.name}.pdf`);
  };

  return (
    <div className="fade-in" style={{ maxWidth: '1000px', margin: '0 auto' }}>
      {/* Header Area */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
        <div>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#1e293b' }}>Izin & Cuti</h2>
          <p style={{ color: '#64748b', marginTop: '0.25rem' }}>Manajemen pengajuan ketidakhadiran kerja</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button className="btn" onClick={exportPDF} style={{ background: '#f8fafc', border: '1px solid #e2e8f0', color: '#475569' }}>
            <Download size={20} /> Export
          </button>
          {!showForm && (
            <button className="btn btn-primary" onClick={() => setShowForm(true)}>
              <Plus size={20} /> Buat Pengajuan
            </button>
          )}
        </div>
      </div>

      {showForm && (
        <div className="card fade-in" style={{ padding: '3rem', marginBottom: '3rem', border: 'none', boxShadow: '0 25px 50px -12px rgba(99, 102, 241, 0.15)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
            <div>
              <h3 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#1e293b' }}>Permohonan Baru</h3>
              <p style={{ color: '#64748b', marginTop: '0.25rem' }}>Silakan isi detail pengajuan Anda</p>
            </div>
            <button onClick={() => setShowForm(false)} style={{ padding: '0.5rem', background: '#f1f5f9', borderRadius: '50%', color: '#94a3b8' }}><XCircle size={24} /></button>
          </div>

          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '2rem', marginBottom: '2rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#475569', marginBottom: '0.6rem' }}>Jenis Izin/Cuti</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  style={{ borderRadius: '1rem', padding: '0.9rem 1rem' }}
                  required
                >
                  <option value="permission">Izin Mendadak</option>
                  <option value="sick">Sakit (Dengan Surat Dokter)</option>
                  <option value="annual">Cuti Tahunan</option>
                  <option value="emergency">Keadaan Darurat</option>
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#475569', marginBottom: '0.6rem' }}>Mulai Tanggal</label>
                <input
                  type="date"
                  value={formData.start_date}
                  onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                  style={{ borderRadius: '1rem', padding: '0.8rem 1rem' }}
                  required
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#475569', marginBottom: '0.6rem' }}>Sampai Tanggal</label>
                <input
                  type="date"
                  value={formData.end_date}
                  onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                  style={{ borderRadius: '1rem', padding: '0.8rem 1rem' }}
                  required
                />
              </div>
            </div>
            <div style={{ marginBottom: '2.5rem' }}>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#475569', marginBottom: '0.6rem' }}>Alasan Lengkap</label>
              <textarea
                rows="4"
                value={formData.reason}
                onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                placeholder="Berikan detail alasan pengajuan Anda agar admin dapat mempertimbangkannya..."
                style={{ borderRadius: '1.25rem', padding: '1.25rem', height: 'auto' }}
                required
              ></textarea>
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '1.25rem', borderRadius: '1.25rem' }}>
              <Send size={20} />
              Kirim Pengajuan Ke Admin
            </button>
          </form>
        </div>
      )}

      {/* Modern List View */}
      <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#1e293b', marginBottom: '1.5rem' }}>Status & Riwayat</h3>
      <div style={{ display: 'grid', gap: '1.5rem' }}>
        {loading ? (
          [1, 2, 3].map(i => <div key={i} className="card" style={{ height: '120px', background: '#f8fafc', border: 'none' }}></div>)
        ) : leaves.length === 0 ? (
          <div className="card" style={{ padding: '5rem', textAlign: 'center' }}>
            <div style={{ width: '80px', height: '80px', background: '#f8fafc', borderRadius: '50%', margin: '0 auto 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <FileText size={40} style={{ opacity: 0.2 }} />
            </div>
            <p style={{ fontWeight: 700, fontSize: '1.1rem', color: '#475569' }}>Belum ada pengajuan</p>
            <p style={{ color: '#94a3b8', fontSize: '0.9rem' }}>Ajukan izin pertama Anda hari ini!</p>
          </div>
        ) : (
          leaves.map((leave) => (
            <div key={leave.id} className="card fade-in" style={{ padding: '1.75rem 2rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.75rem', flex: 1 }}>
                  <div style={{
                    width: '60px',
                    height: '60px',
                    borderRadius: '1.25rem',
                    background: '#f1f5f9',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#6366f1'
                  }}>
                    <Calendar size={32} />
                  </div>
                  <div>
                    <h4 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#1e293b', marginBottom: '0.4rem' }}>
                      {getTypeLabel(leave.type)}
                    </h4>
                    <div style={{ display: 'flex', gap: '1rem', color: '#94a3b8', fontSize: '0.85rem', fontWeight: 600 }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <Clock size={14} /> Berdurasi {Math.ceil((new Date(leave.end_date) - new Date(leave.start_date)) / (1000 * 60 * 60 * 24)) + 1} Hari
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <Info size={14} /> {new Date(leave.start_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })} - {new Date(leave.end_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </span>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                  {getStatusBadge(leave.status)}
                  {leave.status === 'pending' && (
                    <button
                      onClick={() => deleteLeave(leave.id)}
                      title="Batalkan"
                      className="btn"
                      style={{ padding: '0.75rem', background: '#fee2e2', color: '#ef4444' }}
                    >
                      <Trash2 size={20} />
                    </button>
                  )}
                </div>
              </div>

              <div style={{
                marginTop: '1.5rem',
                padding: '1.25rem',
                background: '#f8fafc',
                borderRadius: '1rem',
                border: '1px solid rgba(226, 232, 240, 0.5)',
                display: 'flex',
                gap: '1rem',
                alignItems: 'start'
              }}>
                <AlertCircle size={18} style={{ color: '#94a3b8', marginTop: '0.1rem' }} />
                <p style={{ fontSize: '0.9rem', color: '#475569', lineHeight: '1.6', fontStyle: 'italic' }}>
                  "{leave.reason}"
                </p>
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
