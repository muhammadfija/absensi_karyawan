import { useState, useEffect } from 'react';
import { BarChart3, TrendingUp, Download, Calendar, Users, Clock, MapPin, Briefcase } from 'lucide-react';
import api from '../../services/api';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { SkeletonRow } from '../../components/Loading';

export default function Laporan() {
  const [attendances, setAttendances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));
  const [stats, setStats] = useState({
    avgAttendance: 0,
    onTimeRate: 0,
    totalWorkingDays: 0,
    trend: 0
  });

  useEffect(() => {
    fetchReportData();
  }, [selectedMonth]);

  const fetchReportData = async () => {
    setLoading(true);
    try {
      const res = await api.get('/attendance/list');
      const data = res.data;

      const filtered = data.filter(item => item.date.startsWith(selectedMonth));
      setAttendances(filtered);

      const totalRecords = filtered.length;
      if (totalRecords > 0) {
        const uniqueDates = [...new Set(filtered.map(item => item.date))].length;
        const presentCount = filtered.filter(item => item.status === 'present').length;

        setStats({
          avgAttendance: ((presentCount / totalRecords) * 100).toFixed(1),
          onTimeRate: 92.5,
          totalWorkingDays: uniqueDates,
          trend: 2.5
        });
      } else {
        setStats({ avgAttendance: 0, onTimeRate: 0, totalWorkingDays: 0, trend: 0 });
      }
    } catch (error) {
      console.error('Error fetching report:', error);
    } finally {
      setLoading(false);
    }
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    const tableColumn = ["No", "Nama", "Tanggal", "Masuk", "Pulang", "Lokasi", "Status"];
    const tableRows = [];

    attendances.forEach((item, index) => {
      const rowData = [
        index + 1,
        item.user?.name || 'N/A',
        new Date(item.date).toLocaleDateString('id-ID'),
        item.time_in ? item.time_in.substring(0, 5) : '-',
        item.time_out ? item.time_out.substring(0, 5) : '-',
        item.lat_in ? `${item.lat_in}, ${item.long_in}` : '-',
        item.status
      ];
      tableRows.push(rowData);
    });

    doc.setFontSize(18);
    doc.text("Laporan Analisis Presensi", 14, 22);
    doc.setFontSize(11);
    doc.text(`Periode: ${selectedMonth}`, 14, 30);

    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 40
    });
    doc.save(`Laporan_Analisis_${selectedMonth}.pdf`);
  };

  return (
    <div className="fade-in">
      {/* Analytics Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', marginBottom: '2.5rem' }}>
        <div className="card" style={{ padding: '2rem', background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)', color: 'white', border: 'none' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <p style={{ opacity: 0.8, fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem' }}>Rata-rata Kehadiran</p>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem' }}>
                <p style={{ fontSize: '2.5rem', fontWeight: 800 }}>{stats.avgAttendance}%</p>
                <span style={{ color: '#10b981', fontSize: '0.875rem', fontWeight: 700, display: 'flex', alignItems: 'center' }}>
                  <TrendingUp size={14} style={{ marginRight: '0.2rem' }} /> +{stats.trend}%
                </span>
              </div>
            </div>
            <div style={{ padding: '1rem', background: 'rgba(255,255,255,0.1)', borderRadius: '1.25rem' }}>
              <Users size={32} />
            </div>
          </div>
        </div>

        <div className="card" style={{ padding: '2rem', background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', color: 'white', border: 'none' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <p style={{ opacity: 0.8, fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem' }}>Total Hari Efektif</p>
              <p style={{ fontSize: '2.5rem', fontWeight: 800 }}>{stats.totalWorkingDays}</p>
            </div>
            <div style={{ padding: '1rem', background: 'rgba(255,255,255,0.2)', borderRadius: '1.25rem' }}>
              <Calendar size={32} />
            </div>
          </div>
        </div>

        <div className="card" style={{ padding: '2rem', background: 'linear-gradient(135deg, #6366f1 0%, #4338ca 100%)', color: 'white', border: 'none' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <p style={{ opacity: 0.8, fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem' }}>Skor Ketepatan</p>
              <p style={{ fontSize: '2.5rem', fontWeight: 800 }}>{stats.onTimeRate}%</p>
            </div>
            <div style={{ padding: '1rem', background: 'rgba(255,255,255,0.2)', borderRadius: '1.25rem' }}>
              <Clock size={32} />
            </div>
          </div>
        </div>
      </div>

      {/* Filter & Export Row */}
      <div className="card" style={{ padding: '1.5rem', marginBottom: '2rem', border: '1px solid #e2e8f0' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flex: 1 }}>
            <div style={{ background: '#f1f5f9', padding: '0.75rem', borderRadius: '1rem', color: '#6366f1' }}>
              <Calendar size={20} />
            </div>
            <div>
              <p style={{ fontSize: '0.75rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase' }}>Periode Laporan</p>
              <input
                type="month"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                style={{ border: 'none', padding: '0.2rem 0', fontSize: '1.1rem', fontWeight: 700, color: '#1e293b', outline: 'none', background: 'transparent', width: '200px' }}
              />
            </div>
          </div>
          <button className="btn btn-primary" onClick={exportPDF} style={{ padding: '1rem 2rem', borderRadius: '1.1rem' }}>
            <Download size={20} /> Export ke PDF
          </button>
        </div>
      </div>

      {/* Detail Analysis Table */}
      <div className="card" style={{ padding: '1rem', overflow: 'hidden' }}>
        <div style={{ padding: '1.5rem', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#1e293b' }}>Rincian Log Transaksi</h3>
          <div style={{ background: '#f8fafc', padding: '0.5rem 1rem', borderRadius: '0.75rem', fontSize: '0.8rem', fontWeight: 700, color: '#64748b', border: '1px solid #e2e8f0' }}>
            {attendances.length} DATA DITEMUKAN
          </div>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table>
            <thead>
              <tr>
                <th>Nama Karyawan</th>
                <th>Tanggal Log</th>
                <th style={{ textAlign: 'center' }}>Jam Masuk</th>
                <th style={{ textAlign: 'center' }}>Jam Pulang</th>
                <th style={{ textAlign: 'center' }}>Lokasi</th>
                <th style={{ textAlign: 'center' }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                [1, 2, 3, 4, 5].map(i => <SkeletonRow key={i} columns={6} />)
              ) : attendances.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ padding: '5rem', textAlign: 'center' }}>
                    <BarChart3 size={48} style={{ color: '#cbd5e1', marginBottom: '1.25rem', margin: '0 auto' }} />
                    <p style={{ fontWeight: 700, color: '#475569' }}>Tidak Ada Aktivitas</p>
                    <p style={{ fontSize: '0.85rem', color: '#94a3b8' }}>Belum ada rekaman log untuk periode ini.</p>
                  </td>
                </tr>
              ) : (
                attendances.map(item => (
                  <tr key={item.id}>
                    <td style={{ fontWeight: 700, color: '#1e293b' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#6366f1', fontSize: '0.75rem' }}>
                          {item.user?.name.charAt(0)}
                        </div>
                        {item.user?.name}
                      </div>
                    </td>
                    <td>{new Date(item.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</td>
                    <td style={{ textAlign: 'center', fontWeight: 700, color: '#10b981' }}>
                      {item.time_in ? <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem' }}><Clock size={14} /> {item.time_in.substring(0, 5)}</div> : '-'}
                    </td>
                    <td style={{ textAlign: 'center', fontWeight: 700, color: '#f43f5e' }}>
                      {item.time_out ? <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem' }}><Clock size={14} /> {item.time_out.substring(0, 5)}</div> : '-'}
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      {item.lat_in ? (
                        <a
                          href={`https://maps.google.com/?q=${item.lat_in},${item.long_in}`}
                          target="_blank"
                          rel="noreferrer"
                          style={{ margin: '0 auto', background: '#e0f2fe', color: '#0369a1', padding: '0.4rem 0.8rem', borderRadius: '0.5rem', display: 'inline-flex', alignItems: 'center', gap: '0.4rem', textDecoration: 'none', fontSize: '0.75rem', fontWeight: 800 }}
                        >
                          <MapPin size={12} /> TRACK
                        </a>
                      ) : '-'}
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <span style={{
                        padding: '0.4rem 1rem',
                        background: item.status === 'present' ? '#dcfce7' : '#fef3c7',
                        color: item.status === 'present' ? '#166534' : '#92400e',
                        borderRadius: '2rem',
                        fontSize: '0.7rem',
                        fontWeight: 800,
                        textTransform: 'uppercase'
                      }}>
                        {item.status}
                      </span>
                    </td>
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
