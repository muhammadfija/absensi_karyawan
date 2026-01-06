import { useState, useEffect } from 'react';
import { Users, Search, Plus, Edit2, Trash2, CheckCircle, XCircle, Download, X, Save, Clock, ShieldCheck, Mail, Briefcase, MapPin } from 'lucide-react';
import api from '../../services/api';
import ConfirmModal from '../../components/ConfirmModal';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { SkeletonRow, Loader } from '../../components/Loading';

export default function DataKaryawan() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // States for Create/Edit Modal
  const [showModal, setShowModal] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    nik: '',
    position: '',
    department: '',
    role: 'employee'
  });

  const [modalConfig, setModalConfig] = useState({
    isOpen: false,
    type: 'confirm',
    title: '',
    message: '',
    onConfirm: () => { }
  });

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    setLoading(true);
    try {
      const response = await api.get('/employees');
      setEmployees(response.data);
    } catch (error) {
      console.error('Error fetching employees:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAddModal = () => {
    setEditingEmployee(null);
    setFormData({
      name: '',
      email: '',
      password: '',
      nik: '',
      position: '',
      department: '',
      role: 'employee'
    });
    setShowModal(true);
  };

  const handleOpenEditModal = (emp) => {
    setEditingEmployee(emp);
    setFormData({
      name: emp.user?.name || '',
      email: emp.user?.email || '',
      password: '', // Keep blank unless changing
      nik: emp.nik || '',
      position: emp.position || '',
      department: emp.department || '',
      role: emp.user?.role || 'employee'
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      if (editingEmployee) {
        await api.put(`/employees/${editingEmployee.id}`, formData);
      } else {
        await api.post('/employees', formData);
      }
      setShowModal(false);
      fetchEmployees();
    } catch (error) {
      alert(error.response?.data?.message || 'Terjadi kesalahan sistem');
    } finally {
      setBusy(false);
    }
  };

  const handleApprove = (employee) => {
    setModalConfig({
      isOpen: true,
      type: 'success',
      title: 'Setujui Karyawan',
      message: `Konfirmasi persetujuan untuk ${employee.user?.name}. Karyawan ini akan dapat mengakses sistem.`,
      confirmText: 'Setujui Karyawan',
      onConfirm: () => executeApprove(employee.user_id)
    });
  };

  const executeApprove = async (userId) => {
    try {
      await api.put(`/users/${userId}/approve`);
      fetchEmployees();
    } catch (error) {
      console.error('Error approving employee:', error);
    }
  };

  const handleDelete = (employee) => {
    setModalConfig({
      isOpen: true,
      type: 'danger',
      title: 'Hapus Karyawan',
      message: `Apakah Anda yakin ingin menghapus data ${employee.user?.name}? Tindakan ini akan menghapus akun user dan data karyawan secara permanen.`,
      confirmText: 'Hapus Permanen',
      onConfirm: () => executeDelete(employee.id)
    });
  };

  const executeDelete = async (id) => {
    try {
      await api.delete(`/employees/${id}`);
      fetchEmployees();
    } catch (error) {
      console.error('Error deleting employee:', error);
    }
  };

  const filteredEmployees = employees.filter(emp => {
    const name = emp.user?.name?.toLowerCase() || '';
    const nik = (emp.nik || '').toLowerCase();
    const search = (searchTerm || '').toLowerCase();
    return name.includes(search) || nik.includes(search);
  });

  const exportPDF = () => {
    const doc = new jsPDF();
    const tableColumn = ["No", "NIK", "Nama", "Email", "Jabatan", "Departemen", "Status"];
    const tableRows = [];

    filteredEmployees.forEach((item, index) => {
      const rowData = [
        index + 1,
        item.nik || '-',
        item.user?.name || 'N/A',
        item.user?.email || 'N/A',
        item.position || '-',
        item.department || '-',
        item.user?.is_approved ? 'Aktif' : 'Pending'
      ];
      tableRows.push(rowData);
    });

    doc.setFontSize(18);
    doc.text("Data Induk Karyawan", 14, 20);
    doc.setFontSize(11);
    doc.text(`Total Data: ${filteredEmployees.length}`, 14, 28);
    doc.text(`Dicetak pada: ${new Date().toLocaleString('id-ID')}`, 14, 34);

    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 40
    });
    doc.save(`Data_Karyawan.pdf`);
  };

  const getStatusBadge = (approved) => (
    <span style={{
      padding: '0.4rem 1rem',
      background: approved ? '#dcfce7' : '#fef3c7',
      color: approved ? '#166534' : '#92400e',
      borderRadius: '2rem',
      fontSize: '0.75rem',
      fontWeight: 700,
      textTransform: 'uppercase',
      letterSpacing: '0.025em',
      boxShadow: `0 2px 10px -2px ${approved ? '#dcfce7' : '#fef3c7'}CC`
    }}>
      {approved ? 'Aktif' : 'Pending'}
    </span>
  );

  return (
    <div className="fade-in">
      {/* Grid Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', marginBottom: '2.5rem' }}>
        <div className="card" style={{ padding: '2rem', background: 'linear-gradient(135deg, #0f172a 0%, #334155 100%)', color: 'white', border: 'none' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <p style={{ opacity: 0.8, fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem' }}>Total SDM Terdaftar</p>
              <p style={{ fontSize: '2.5rem', fontWeight: 800 }}>{employees.length}</p>
            </div>
            <div style={{ padding: '1rem', background: 'rgba(255,255,255,0.1)', borderRadius: '1.25rem' }}>
              <Users size={32} />
            </div>
          </div>
        </div>
        <div className="card" style={{ padding: '2rem', background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', color: 'white', border: 'none' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <p style={{ opacity: 0.8, fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem' }}>Akun Aktif</p>
              <p style={{ fontSize: '2.5rem', fontWeight: 800 }}>{employees.filter(e => e.user?.is_approved).length}</p>
            </div>
            <div style={{ padding: '1rem', background: 'rgba(255,255,255,0.2)', borderRadius: '1.25rem' }}>
              <CheckCircle size={32} />
            </div>
          </div>
        </div>
        <div className="card" style={{ padding: '2rem', background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)', color: 'white', border: 'none' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <p style={{ opacity: 0.8, fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem' }}>Menunggu Approval</p>
              <p style={{ fontSize: '2.5rem', fontWeight: 800 }}>{employees.filter(e => !e.user?.is_approved).length}</p>
            </div>
            <div style={{ padding: '1rem', background: 'rgba(255,255,255,0.2)', borderRadius: '1.25rem' }}>
              <Clock size={32} />
            </div>
          </div>
        </div>
      </div>

      {/* Actions & Filters */}
      <div className="card" style={{ padding: '1.5rem', marginBottom: '1.5rem', border: '1px solid #e2e8f0' }}>
        <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ position: 'relative', flex: 1, maxWidth: '500px' }}>
            <Search size={20} style={{ position: 'absolute', left: '1.25rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
            <input
              type="text"
              placeholder="Cari NIK atau Nama Karyawan..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ padding: '0.9rem 1rem 0.9rem 3.5rem', borderRadius: '1rem' }}
            />
          </div>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <button className="btn" onClick={exportPDF} style={{ background: '#f8fafc', color: '#475569', border: '1px solid #e2e8f0' }}>
              <Download size={20} /> Export
            </button>
            <button
              className="btn btn-primary"
              onClick={handleOpenAddModal}
            >
              <Plus size={20} /> Tambah Baru
            </button>
          </div>
        </div>
      </div>

      {/* Table Area */}
      <div className="card" style={{ padding: '1rem', overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table>
            <thead>
              <tr>
                <th>NIK</th>
                <th>Karyawan</th>
                <th>Posisi & Unit</th>
                <th>Status</th>
                <th style={{ textAlign: 'center' }}>Kelola</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                [1, 2, 3, 4, 5].map(i => <SkeletonRow key={i} columns={5} />)
              ) : filteredEmployees.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ padding: '5rem', textAlign: 'center' }}>
                    <div style={{ opacity: 0.3, marginBottom: '1rem' }}><Users size={64} /></div>
                    <p style={{ fontWeight: 700, fontSize: '1.25rem', color: '#1e293b' }}>Data Kosong</p>
                    <p style={{ color: '#64748b' }}>Belum ada karyawan yang terdaftar dengan kriteria ini.</p>
                  </td>
                </tr>
              ) : (
                filteredEmployees.map((emp) => (
                  <tr key={emp.id}>
                    <td style={{ fontWeight: 800, color: '#6366f1', letterSpacing: '0.05em' }}>{emp.nik}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: 'linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px solid white', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', overflow: 'hidden' }}>
                          {emp.user?.avatar ? (
                            <img
                              src={`${(import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api').replace('/api', '')}/storage/${emp.user.avatar}`}
                              alt={emp.user.name}
                              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            />
                          ) : (
                            <span style={{ fontWeight: 800, color: '#475569' }}>{emp.user?.name.charAt(0)}</span>
                          )}
                        </div>
                        <div>
                          <div style={{ fontWeight: 700, color: '#1e293b', fontSize: '0.95rem' }}>{emp.user?.name}</div>
                          <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>{emp.user?.email}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                        <Briefcase size={14} color="#6366f1" />
                        <span style={{ fontSize: '0.9rem', fontWeight: 600, color: '#475569' }}>{emp.position || '-'}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <MapPin size={14} color="#94a3b8" />
                        <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>{emp.department || '-'}</span>
                      </div>
                    </td>
                    <td>{getStatusBadge(emp.user?.is_approved)}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
                        {!emp.user?.is_approved && (
                          <button onClick={() => handleApprove(emp)} className="btn" style={{ padding: '0.6rem', background: '#dcfce7', color: '#166534' }}><CheckCircle size={18} /></button>
                        )}
                        <button onClick={() => handleOpenEditModal(emp)} className="btn" style={{ padding: '0.6rem', background: '#e0f2fe', color: '#0369a1' }}><Edit2 size={18} /></button>
                        <button onClick={() => handleDelete(emp)} className="btn" style={{ padding: '0.6rem', background: '#fee2e2', color: '#b91c1c' }}><Trash2 size={18} /></button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modern Form Modal */}
      {showModal && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(15, 23, 42, 0.6)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 100,
          padding: '2rem'
        }}>
          <div className="card fade-in" style={{
            width: '100%',
            maxWidth: '700px',
            padding: '3rem',
            background: 'white',
            borderRadius: '2.5rem',
            boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
              <div>
                <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#1e293b' }}>
                  {editingEmployee ? 'Perbarui Profil' : 'Karyawan Baru'}
                </h2>
                <p style={{ color: '#64748b', marginTop: '0.25rem' }}>Lengkapi informasi data induk karyawan</p>
              </div>
              <button onClick={() => setShowModal(false)} style={{ padding: '0.5rem', background: '#f1f5f9', borderRadius: '50%', color: '#94a3b8' }}><X size={24} /></button>
            </div>

            <form onSubmit={handleSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
                <div style={{ gridColumn: 'span 2' }}>
                  <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#475569', marginBottom: '0.6rem' }}>Nama Lengkap Sesuai KTP</label>
                  <div style={{ position: 'relative' }}>
                    <ShieldCheck size={18} style={{ position: 'absolute', left: '1.25rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                    <input required value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} style={{ paddingLeft: '3.5rem', borderRadius: '1rem' }} placeholder="Masukkan nama lengkap..." />
                  </div>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#475569', marginBottom: '0.6rem' }}>Nomor Induk Karyawan (NIK)</label>
                  <input required value={formData.nik} onChange={e => setFormData({ ...formData, nik: e.target.value })} style={{ borderRadius: '1rem' }} placeholder="Contoh: 2024001" />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#475569', marginBottom: '0.6rem' }}>Unit Kerja / Departemen</label>
                  <input value={formData.department} onChange={e => setFormData({ ...formData, department: e.target.value })} style={{ borderRadius: '1rem' }} placeholder="Contoh: IT Support" />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#475569', marginBottom: '0.6rem' }}>Email Korporat</label>
                  <div style={{ position: 'relative' }}>
                    <Mail size={18} style={{ position: 'absolute', left: '1.25rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                    <input required type="email" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} style={{ paddingLeft: '3.5rem', borderRadius: '1rem' }} placeholder="nama@perusahaan.com" />
                  </div>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#475569', marginBottom: '0.6rem' }}>Password {editingEmployee && '(Opsional)'}</label>
                  <div style={{ position: 'relative' }}>
                    <Clock size={18} style={{ position: 'absolute', left: '1.25rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                    <input required={!editingEmployee} type="password" value={formData.password} onChange={e => setFormData({ ...formData, password: e.target.value })} style={{ paddingLeft: '3.5rem', borderRadius: '1rem' }} placeholder="••••••••" />
                  </div>
                </div>
              </div>

              <button disabled={busy} type="submit" className="btn btn-primary" style={{ width: '100%', padding: '1.25rem', borderRadius: '1.25rem', marginTop: '1rem' }}>
                {busy ? <Loader /> : <><Save size={20} /> Simpan Perubahan</>}
              </button>
            </form>
          </div>
        </div>
      )}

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
