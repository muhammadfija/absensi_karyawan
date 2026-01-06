import { useState, useEffect } from 'react';
import { Calendar, FileText, CheckCircle, XCircle, Clock, User, Download, Search, AlertCircle, TrendingUp } from 'lucide-react';
import api from '../../services/api';
import ConfirmModal from '../../components/ConfirmModal';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Loader, LoadingPage, SkeletonRow } from '../../components/Loading';

export default function IzinCuti() {
  const [leaves, setLeaves] = useState([]);
  const [stats, setStats] = useState({ pending: 0, approved: 0, rejected: 0 });
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [modalConfig, setModalConfig] = useState({
    isOpen: false,
    type: 'confirm',
    title: '',
    message: '',
    onConfirm: () => { }
  });

  useEffect(() => {
    fetchLeaves();
  }, []);

  const fetchLeaves = async () => {
    try {
      const response = await api.get('/leaves');
      setLeaves(response.data);
      calculateStats(response.data);
    } catch (error) {
      console.error('Error fetching leaves:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (data) => {
    setStats({
      pending: data.filter(l => l.status === 'pending').length,
      approved: data.filter(l => l.status === 'approved').length,
      rejected: data.filter(l => l.status === 'rejected').length,
    });
  };

  const handleApprove = (leave) => {
    setModalConfig({
      isOpen: true,
      type: 'success',
      title: 'Setujui Pengajuan',
      message: `Konfirmasi persetujuan ${getTypeLabel(leave.type)} untuk ${leave.user?.name}?`,
      confirmText: 'Setujui',
      onConfirm: () => executeApprove(leave.id)
    });
  };

  const executeApprove = async (id) => {
    setBusyId(id);
    try {
      await api.put(`/leaves/${id}/approve`);
      fetchLeaves();
    } catch (error) {
      console.error('Error approving leave:', error);
    } finally {
      setBusyId(null);
    }
  };

  const handleReject = (leave) => {
    setModalConfig({
      isOpen: true,
      type: 'danger',
      title: 'Tolak Pengajuan',
      message: `Apakah Anda yakin ingin menolak permohonan ${leave.user?.name}?`,
      confirmText: 'Tolak',
      onConfirm: () => executeReject(leave.id)
    });
  };

  const executeReject = async (id) => {
    setBusyId(id);
    try {
      await api.put(`/leaves/${id}/reject`);
      fetchLeaves();
    } catch (error) {
      console.error('Error rejecting leave:', error);
    } finally {
      setBusyId(null);
    }
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    const tableColumn = ["No", "Nama", "Tipe", "Mulai", "Selesai", "Status"];
    const tableRows = [];

    filteredLeaves.forEach((item, index) => {
      const rowData = [
        index + 1,
        item.user?.name || 'N/A',
        getTypeLabel(item.type),
        new Date(item.start_date).toLocaleDateString('id-ID'),
        new Date(item.end_date).toLocaleDateString('id-ID'),
        item.status === 'pending' ? 'Batal' : item.status === 'approved' ? 'Disetujui' : 'Ditolak'
      ];
      tableRows.push(rowData);
    });

    doc.setFontSize(18);
    doc.text("Laporan Pengajuan Izin & Cuti", 14, 20);
    doc.setFontSize(11);
    doc.text(`Filter Status: ${filter === 'all' ? 'Semua' : filter}`, 14, 28);

    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 35
    });
    doc.save(`Laporan_Izin_Cuti.pdf`);
  };

  const getTypeLabel = (type) => {
    const types = {
      sick: 'Sakit',
      annual: 'Cuti Tahunan',
      permission: 'Izin',
      emergency: 'Darurat'
    };
    return types[type] || type;
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: { bg: '#fef3c7', color: '#92400e', text: 'Menunggu', icon: Clock },
      approved: { bg: '#dcfce7', color: '#166534', text: 'Disetujui', icon: CheckCircle },
      rejected: { bg: '#fee2e2', color: '#991b1b', text: 'Ditolak', icon: XCircle },
    };

    const config = statusConfig[status] || statusConfig.pending;
    const Icon = config.icon;

    return (
      <span style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.4rem',
        padding: '0.4rem 1rem',
        background: config.bg,
        color: config.color,
        borderRadius: '2rem',
        fontSize: '0.75rem',
        fontWeight: 700,
        textTransform: 'uppercase',
        letterSpacing: '0.025em',
        boxShadow: `0 2px 10px -2px ${config.bg}CC`
      }}>
        <Icon size={14} />
        {config.text}
      </span>
    );
  };

  const filteredLeaves = leaves.filter(leave => {
    const matchesFilter = filter === 'all' || leave.status === filter;
    const name = (leave.user?.name || '').toLowerCase();
    const type = (leave.type || '').toLowerCase();
    const search = (searchTerm || '').toLowerCase();
    const matchesSearch = name.includes(search) || type.includes(search);
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="fade-in">
      {/* Stats Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem', marginBottom: '2.5rem' }}>
        <div className="card" style={{ padding: '2rem', background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)', color: 'white', border: 'none' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <p style={{ opacity: 0.8, fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem' }}>Pengajuan Masuk</p>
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
              <p style={{ opacity: 0.8, fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem' }}>Telah Disetujui</p>
              <p style={{ fontSize: '2.5rem', fontWeight: 800 }}>{stats.approved}</p>
            </div>
            <div style={{ padding: '1rem', background: 'rgba(255,255,255,0.2)', borderRadius: '1.25rem' }}>
              <CheckCircle size={32} />
            </div>
          </div>
        </div>

        <div className="card" style={{ padding: '2rem', background: 'linear-gradient(135deg, #f43f5e 0%, #e11d48 100%)', color: 'white', border: 'none' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <p style={{ opacity: 0.8, fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem' }}>Permohonan Ditolak</p>
              <p style={{ fontSize: '2.5rem', fontWeight: 800 }}>{stats.rejected}</p>
            </div>
            <div style={{ padding: '1rem', background: 'rgba(255,255,255,0.2)', borderRadius: '1.25rem' }}>
              <XCircle size={32} />
            </div>
          </div>
        </div>
      </div>

      {/* Filter & Search */}
      <div className="card" style={{ padding: '1.5rem', marginBottom: '2rem', border: '1px solid #e2e8f0' }}>
        <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            {['all', 'pending', 'approved', 'rejected'].map((status) => (
              <button
                key={status}
                onClick={() => setFilter(status)}
                className="btn"
                style={{
                  padding: '0.6rem 1.25rem',
                  fontSize: '0.85rem',
                  background: filter === status ? 'var(--color-primary)' : '#f8fafc',
                  color: filter === status ? 'white' : '#64748b',
                  border: filter === status ? 'none' : '1px solid #e2e8f0',
                  boxShadow: filter === status ? '0 4px 12px rgba(99, 102, 241, 0.4)' : 'none'
                }}
              >
                {status === 'all' ? 'Semua' : status === 'pending' ? 'Menunggu' : status === 'approved' ? 'Disetujui' : 'Ditolak'}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', gap: '1rem', flex: 1, justifyContent: 'flex-end', minWidth: '300px' }}>
            <div style={{ position: 'relative', flex: 1, maxWidth: '400px' }}>
              <Search size={18} style={{ position: 'absolute', left: '1.25rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
              <input
                type="text"
                placeholder="Cari nama karyawan atau tipe..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ padding: '0.75rem 1rem 0.75rem 3.5rem', borderRadius: '1rem' }}
              />
            </div>
            <button className="btn" onClick={exportPDF} style={{ background: '#f8fafc', border: '1px solid #e2e8f0', color: '#475569' }}>
              <Download size={20} /> Export
            </button>
          </div>
        </div>
      </div>

      {/* Modern Grid List */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '1.5rem' }}>
        {loading ? (
          [1, 2, 3, 4].map(i => (
            <div key={i} className="card" style={{ padding: '2rem' }}>
              <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
                <div className="skeleton" style={{ width: '56px', height: '56px', borderRadius: '1rem' }}></div>
                <div style={{ flex: 1 }}>
                  <div className="skeleton" style={{ width: '60%', height: '20px', marginBottom: '0.5rem' }}></div>
                  <div className="skeleton" style={{ width: '40%', height: '14px' }}></div>
                </div>
              </div>
              <div className="skeleton" style={{ width: '100%', height: '120px', borderRadius: '1rem' }}></div>
            </div>
          ))
        ) : filteredLeaves.length === 0 ? (
          <div className="card" style={{ gridColumn: '1 / -1', padding: '5rem', textAlign: 'center', background: 'white' }}>
            <div style={{ background: '#f8fafc', width: '100px', height: '100px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
              <FileText size={48} style={{ opacity: 0.2 }} />
            </div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#1e293b' }}>Tidak Ada Pengajuan</h3>
            <p style={{ color: '#64748b' }}>Saat ini tidak ada data izin atau cuti yang perlu ditampilkan.</p>
          </div>
        ) : (
          filteredLeaves.map((leave) => (
            <div key={leave.id} className="card" style={{ padding: '2rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                  <div style={{
                    width: '56px',
                    height: '56px',
                    borderRadius: '1rem',
                    background: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'white',
                    boxShadow: '0 8px 16px -4px rgba(99, 102, 241, 0.3)'
                  }}>
                    <User size={28} />
                  </div>
                  <div>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#1e293b', marginBottom: '0.2rem' }}>
                      {leave.user?.name}
                    </h3>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#6366f1', fontWeight: 700, fontSize: '0.8rem', textTransform: 'uppercase' }}>
                      <AlertCircle size={14} />
                      {getTypeLabel(leave.type)}
                    </div>
                  </div>
                </div>
                {getStatusBadge(leave.status)}
              </div>

              <div style={{
                padding: '1.5rem',
                background: '#f8fafc',
                borderRadius: '1.25rem',
                marginBottom: '1.5rem',
                border: '1px solid rgba(226, 232, 240, 0.8)'
              }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.25rem' }}>
                  <div>
                    <p style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 700, textTransform: 'uppercase', marginBottom: '0.5rem' }}>Mulai Dari</p>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: '#1e293b', fontWeight: 600 }}>
                      <Calendar size={18} color="#6366f1" />
                      {new Date(leave.start_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </div>
                  </div>
                  <div>
                    <p style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 700, textTransform: 'uppercase', marginBottom: '0.5rem' }}>Hingga Selesai</p>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: '#1e293b', fontWeight: 600 }}>
                      <Calendar size={18} color="#6366f1" />
                      {new Date(leave.end_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </div>
                  </div>
                </div>
                <div style={{ borderTop: '1px dashed #e2e8f0', paddingTop: '1.25rem' }}>
                  <p style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 700, textTransform: 'uppercase', marginBottom: '0.5rem' }}>Alasan Pengajuan</p>
                  <p style={{ fontSize: '0.95rem', color: '#475569', lineHeight: '1.5' }}>{leave.reason}</p>
                </div>
              </div>

              {leave.status === 'pending' && (
                <div style={{ display: 'flex', gap: '1rem' }}>
                  <button
                    onClick={() => handleApprove(leave)}
                    className="btn"
                    disabled={busyId === leave.id}
                    style={{ flex: 1, background: '#10b981', color: 'white', boxShadow: '0 8px 16px -4px rgba(16, 185, 129, 0.4)' }}
                  >
                    {busyId === leave.id ? <Loader /> : (
                      <>
                        <CheckCircle size={20} />
                        Setujui
                      </>
                    )}
                  </button>
                  <button
                    onClick={() => handleReject(leave)}
                    className="btn"
                    disabled={busyId === leave.id}
                    style={{ flex: 1, background: '#f43f5e', color: 'white', boxShadow: '0 8px 16px -4px rgba(244, 63, 94, 0.4)' }}
                  >
                    {busyId === leave.id ? <Loader /> : (
                      <>
                        <XCircle size={20} />
                        Tolak
                      </>
                    )}
                  </button>
                </div>
              )}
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
