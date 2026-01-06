import { useState, useEffect } from 'react';
import { Calendar as CalendarIcon, Clock, MapPin, Filter, Download } from 'lucide-react';
import api from '../../services/api';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { SkeletonRow } from '../../components/Loading';

export default function Absensi() {
  const [attendances, setAttendances] = useState([]);
  const [stats, setStats] = useState({ hadir: 0, terlambat: 0, izin: 0, alpha: 0 });
  const [loading, setLoading] = useState(true);
  const [filterDate, setFilterDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    fetchAttendances();
  }, [filterDate]);

  const fetchAttendances = async () => {
    setLoading(true);
    try {
      const response = await api.get(`/attendance/list?date=${filterDate}`);
      setAttendances(response.data);
      calculateStats(response.data);
    } catch (error) {
      console.error('Error fetching attendances:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (data) => {
    const stats = {
      hadir: data.filter(a => a.status === 'present').length,
      terlambat: data.filter(a => a.status === 'late').length,
      izin: data.filter(a => a.status === 'permission').length,
      alpha: data.filter(a => a.status === 'absent').length,
    };
    setStats(stats);
  };

  const formatTime = (timeString) => {
    if (!timeString || timeString === '-') return '-';
    if (typeof timeString === 'string' && timeString.length === 8 && timeString.includes(':')) {
      return timeString.substring(0, 5);
    }
    try {
      const date = new Date(timeString);
      if (isNaN(date.getTime())) return timeString.substring(0, 5);
      return date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    } catch (e) {
      return timeString.substring(0, 5);
    }
  };

  const formatDate = (datetime) => {
    if (!datetime) return '-';
    return new Date(datetime).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    const tableColumn = ["No", "Nama", "Tanggal", "Masuk", "Keluar", "Status"];
    const tableRows = [];

    attendances.forEach((item, index) => {
      const rowData = [
        index + 1,
        item.user?.name || 'N/A',
        formatDate(item.date),
        formatTime(item.time_in),
        formatTime(item.time_out),
        item.status
      ];
      tableRows.push(rowData);
    });

    doc.setFontSize(18);
    doc.text("Laporan Harian Presensi", 14, 20);
    doc.setFontSize(11);
    doc.text(`Tanggal: ${formatDate(filterDate)}`, 14, 28);

    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 40
    });
    doc.save(`Absensi_${filterDate}.pdf`);
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      present: { bg: '#dcfce7', color: '#166534', text: 'Hadir' },
      late: { bg: '#fef3c7', color: '#92400e', text: 'Terlambat' },
      permission: { bg: '#dbeafe', color: '#1e40af', text: 'Izin' },
      absent: { bg: '#fee2e2', color: '#991b1b', text: 'Alpa' },
    };

    const config = statusConfig[status] || statusConfig.present;

    return (
      <span style={{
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
        {config.text}
      </span>
    );
  };

  const dashboardStats = [
    { label: 'Hadir Tepat Waktu', value: stats.hadir, icon: Clock, color: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' },
    { label: 'Terlambat Masuk', value: stats.terlambat, icon: Clock, color: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)' },
    { label: 'Izin / Sakit', value: stats.izin, icon: MapPin, color: 'linear-gradient(135deg, #6366f1 0%, #4338ca 100%)' },
    { label: 'Tanpa Keterangan', value: stats.alpha, icon: Filter, color: 'linear-gradient(135deg, #f43f5e 0%, #e11d48 100%)' },
  ];

  return (
    <div className="fade-in">
      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.875rem', fontWeight: 800, color: '#1e293b', marginBottom: '0.5rem' }}>
          Real-time Attendance
        </h1>
        <p style={{ color: '#64748b' }}>Monitoring kehadiran karyawan per tanggal {formatDate(filterDate)}</p>
      </div>

      {/* Stats Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem', marginBottom: '2.5rem' }}>
        {dashboardStats.map((st, i) => (
          loading ? (
            <div key={i} className="skeleton" style={{ height: '120px', borderRadius: '1.5rem', opacity: 0.1 }}></div>
          ) : (
            <div key={i} className="card" style={{ padding: '1.75rem', background: st.color, color: 'white', border: 'none' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <p style={{ fontSize: '0.875rem', opacity: 0.9, fontWeight: 600, marginBottom: '0.5rem' }}>{st.label}</p>
                  <p style={{ fontSize: '2.5rem', fontWeight: 800 }}>{st.value}</p>
                </div>
                <div style={{ padding: '0.75rem', background: 'rgba(255,255,255,0.2)', borderRadius: '1rem' }}>
                  <st.icon size={28} />
                </div>
              </div>
            </div>
          )
        ))}
      </div>

      {/* Filter */}
      <div className="card" style={{ padding: '1.5rem', marginBottom: '1.5rem', border: '1px solid #e2e8f0' }}>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <div style={{ background: '#f1f5f9', padding: '0.75rem', borderRadius: '1rem', color: '#6366f1' }}>
              <Filter size={20} />
            </div>
            <input
              type="date"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              style={{
                background: 'transparent',
                border: 'none',
                padding: '0.5rem',
                fontSize: '1rem',
                fontWeight: 700,
                color: '#1e293b',
                outline: 'none'
              }}
            />
          </div>
          <button
            className="btn"
            onClick={exportPDF}
            style={{ background: '#f8fafc', border: '1px solid #e2e8f0', color: '#475569' }}
          >
            <Download size={20} />
            Export Data
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="card" style={{ padding: '1rem', overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table>
            <thead>
              <tr>
                <th>Tanggal</th>
                <th>Nama Karyawan</th>
                <th style={{ textAlign: 'center' }}>Jam Masuk</th>
                <th style={{ textAlign: 'center' }}>Jam Keluar</th>
                <th style={{ textAlign: 'center' }}>Lokasi GPS</th>
                <th style={{ textAlign: 'center' }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                [1, 2, 3, 4, 5].map(i => <SkeletonRow key={i} columns={6} />)
              ) : attendances.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ padding: '5rem', textAlign: 'center', color: '#94a3b8' }}>
                    <div style={{ background: '#f8fafc', width: '80px', height: '80px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
                      <CalendarIcon size={40} style={{ opacity: 0.2 }} />
                    </div>
                    <p style={{ fontSize: '1.1rem', fontWeight: 600, color: '#475569' }}>Tidak ada data absensi</p>
                    <p style={{ fontSize: '0.9rem' }}>Silakan pilih tanggal lain atau cek kembali nanti.</p>
                  </td>
                </tr>
              ) : (
                attendances.map((attendance) => (
                  <tr key={attendance.id}>
                    <td style={{ fontWeight: 600, color: '#1e293b' }}>
                      {formatDate(attendance.date)}
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: 700, color: '#6366f1' }}>
                          {attendance.user?.name.charAt(0)}
                        </div>
                        {attendance.user?.name}
                      </div>
                    </td>
                    <td style={{ textAlign: 'center' }}><div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem', fontWeight: 700, color: '#10b981' }}><Clock size={14} /> {formatTime(attendance.time_in)}</div></td>
                    <td style={{ textAlign: 'center' }}><div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem', fontWeight: 700, color: '#f43f5e' }}><Clock size={14} /> {formatTime(attendance.time_out)}</div></td>
                    <td style={{ textAlign: 'center' }}>
                      {attendance.lat_in ? (
                        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                          <a href={`https://maps.google.com/?q=${attendance.lat_in},${attendance.long_in}`} target="_blank" rel="noreferrer" style={{ padding: '0.4rem 0.8rem', background: '#e0f2fe', color: '#0369a1', borderRadius: '0.5rem', fontSize: '0.7rem', fontWeight: 800, textDecoration: 'none' }}>MAPS MASUK</a>
                          {attendance.lat_out && <a href={`https://maps.google.com/?q=${attendance.lat_out},${attendance.long_out}`} target="_blank" rel="noreferrer" style={{ padding: '0.4rem 0.8rem', background: '#fee2e2', color: '#b91c1c', borderRadius: '0.5rem', fontSize: '0.7rem', fontWeight: 800, textDecoration: 'none' }}>MAPS PULANG</a>}
                        </div>
                      ) : '-'}
                    </td>
                    <td style={{ textAlign: 'center' }}>{getStatusBadge(attendance.status)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
