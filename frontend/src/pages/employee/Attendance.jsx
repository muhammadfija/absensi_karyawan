import { useState, useEffect } from 'react';
import { MapPin, Clock, Calendar, CheckCircle, ArrowRight, Camera, Loader2, Download, ShieldCheck, Activity, Map } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Loader, LoadingPage } from '../../components/Loading';
import ConfirmModal from '../../components/ConfirmModal';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

export default function Attendance() {
  const { user } = useAuth();
  const [todayStatus, setTodayStatus] = useState(null);
  const [history, setHistory] = useState([]);
  const [location, setLocation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [modalConfig, setModalConfig] = useState({
    isOpen: false,
    type: 'confirm',
    title: '',
    message: '',
    onConfirm: () => { }
  });

  useEffect(() => {
    fetchTodayStatus();
    fetchHistory();
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    getLocation();
    return () => clearInterval(timer);
  }, []);

  const fetchTodayStatus = async () => {
    try {
      const res = await api.get('/attendance/today');
      setTodayStatus(res.data);
    } catch (error) {
      console.error('Error fetching today status:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchHistory = async () => {
    try {
      const res = await api.get('/attendance/history');
      setHistory(res.data);
    } catch (error) {
      console.error('Error fetching history:', error);
    }
  };

  const getLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
          });
        },
        (error) => {
          console.error("Error getting location:", error);
        }
      );
    }
  };

  const handleCheckIn = () => {
    setModalConfig({
      isOpen: true,
      type: 'success',
      title: 'Konfirmasi Check-In',
      message: `Apakah Anda yakin ingin melakukan absensi masuk pada jam ${currentTime.toLocaleTimeString('id-ID')}?`,
      confirmText: 'Check-In Sekarang',
      onConfirm: executeCheckIn
    });
  };

  const executeCheckIn = async () => {
    setBusy(true);
    try {
      await api.post('/attendance/check-in', {
        lat: location?.latitude,
        long: location?.longitude
      });
      fetchTodayStatus();
      fetchHistory();
    } catch (error) {
      alert(error.response?.data?.message || 'Gagal Check-In');
    } finally {
      setBusy(false);
    }
  };

  const handleCheckOut = () => {
    setModalConfig({
      isOpen: true,
      type: 'confirm',
      title: 'Konfirmasi Check-Out',
      message: `Presensi pulang pada jam ${currentTime.toLocaleTimeString('id-ID')}. Pastikan Anda berada di area kantor.`,
      confirmText: 'Check-Out Sekarang',
      onConfirm: executeCheckOut
    });
  };

  const executeCheckOut = async () => {
    setBusy(true);
    try {
      await api.post('/attendance/check-out', {
        lat: location?.latitude,
        long: location?.longitude
      });
      fetchTodayStatus();
      fetchHistory();
    } catch (error) {
      alert(error.response?.data?.message || 'Gagal Check-Out');
    } finally {
      setBusy(false);
    }
  };

  const formatTime = (timeString) => {
    if (!timeString) return null;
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

  const formatDate = (dateString, full = true) => {
    if (full) {
      return new Date(dateString).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    }
    return new Date(dateString).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    const tableColumn = ["No", "Tanggal", "Masuk", "Pulang", "Status"];
    const tableRows = [];

    history.forEach((item, index) => {
      const rowData = [
        index + 1,
        formatDate(item.date),
        formatTime(item.time_in) || '-',
        formatTime(item.time_out) || '-',
        item.status === 'present' ? 'Hadir' : item.status
      ];
      tableRows.push(rowData);
    });

    doc.setFontSize(18);
    doc.text("Riwayat Kehadiran Karyawan", 14, 20);
    doc.setFontSize(11);
    doc.text(`Nama: ${user?.name}`, 14, 28);
    doc.text(`Dicetak pada: ${new Date().toLocaleString('id-ID')}`, 14, 34);

    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 40
    });
    doc.save(`Riwayat_Absensi_${user?.name}.pdf`);
  };

  return (
    <div className="fade-in" style={{ maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '2rem' }}>

        {/* Main Action Area */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>

          {/* Real-time Clock Card */}
          <div className="card" style={{
            padding: '3rem 2rem',
            textAlign: 'center',
            background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
            color: 'white',
            border: 'none',
            position: 'relative',
            overflow: 'hidden'
          }}>
            {/* Background Decoration */}
            <div style={{ position: 'absolute', top: '-20%', right: '-10%', width: '300px', height: '300px', background: 'rgba(99, 102, 241, 0.1)', filter: 'blur(100px)', borderRadius: '50%' }}></div>

            <div style={{ position: 'relative', zIndex: 1 }}>
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1.5rem' }}>
                <div style={{ padding: '0.6rem 1.25rem', background: 'rgba(255,255,255,0.1)', borderRadius: '2rem', display: 'flex', alignItems: 'center', gap: '0.5rem', border: '1px solid rgba(255,255,255,0.1)' }}>
                  <div style={{ width: '8px', height: '8px', background: '#10b981', borderRadius: '50%', boxShadow: '0 0 10px #10b981' }}></div>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Sistem Aktif</span>
                </div>
              </div>

              <h2 style={{ fontSize: '4.5rem', fontWeight: 800, color: 'white', marginBottom: '0.5rem', letterSpacing: '-0.02em', textShadow: '0 10px 20px rgba(0,0,0,0.3)' }}>
                {currentTime.toLocaleTimeString('id-ID', { hour12: false })}
              </h2>
              <p style={{ color: '#94a3b8', fontSize: '1.1rem', fontWeight: 500, marginBottom: '3rem' }}>
                {formatDate(currentTime)}
              </p>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                {loading ? (
                  <>
                    <div className="skeleton" style={{ height: '140px', borderRadius: '2rem', opacity: 0.1 }}></div>
                    <div className="skeleton" style={{ height: '140px', borderRadius: '2rem', opacity: 0.1 }}></div>
                  </>
                ) : (
                  <>
                    <button
                      onClick={handleCheckIn}
                      disabled={todayStatus?.time_in || busy}
                      className="btn"
                      style={{
                        height: '140px',
                        borderRadius: '2rem',
                        background: todayStatus?.time_in ? 'rgba(255,255,255,0.05)' : 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
                        color: todayStatus?.time_in ? '#475569' : 'white',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '1rem',
                        boxShadow: todayStatus?.time_in ? 'none' : '0 20px 40px -10px rgba(99, 102, 241, 0.5)',
                        border: todayStatus?.time_in ? '1px dashed rgba(255,255,255,0.1)' : 'none',
                        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
                      }}
                    >
                      <div style={{ padding: '1rem', background: todayStatus?.time_in ? 'rgba(0,0,0,0.1)' : 'rgba(255,255,255,0.2)', borderRadius: '1.25rem' }}>
                        <ArrowRight size={32} />
                      </div>
                      <span style={{ fontWeight: 800, fontSize: '1rem' }}>{todayStatus?.time_in ? 'Sudah Check-In' : 'Absen Masuk'}</span>
                      {todayStatus?.time_in && <span style={{ fontSize: '0.8rem', opacity: 0.6 }}>{formatTime(todayStatus.time_in)}</span>}
                    </button>

                    <button
                      onClick={handleCheckOut}
                      disabled={!todayStatus?.time_in || todayStatus?.time_out || busy}
                      className="btn"
                      style={{
                        height: '140px',
                        borderRadius: '2rem',
                        background: !todayStatus?.time_in || todayStatus?.time_out ? 'rgba(255,255,255,0.05)' : 'linear-gradient(135deg, #f43f5e 0%, #e11d48 100%)',
                        color: !todayStatus?.time_in || todayStatus?.time_out ? '#475569' : 'white',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '1rem',
                        boxShadow: (!todayStatus?.time_in || todayStatus?.time_out) ? 'none' : '0 20px 40px -10px rgba(244, 63, 94, 0.5)',
                        border: (!todayStatus?.time_in || todayStatus?.time_out) ? '1px dashed rgba(255,255,255,0.1)' : 'none',
                        transition: 'all 0.3s'
                      }}
                    >
                      <div style={{ padding: '1rem', background: (!todayStatus?.time_in || todayStatus?.time_out) ? 'rgba(0,0,0,0.1)' : 'rgba(255,255,255,0.2)', borderRadius: '1.25rem' }}>
                        <ArrowRight size={32} style={{ transform: 'rotate(180deg)' }} />
                      </div>
                      <span style={{ fontWeight: 800, fontSize: '1rem' }}>{todayStatus?.time_out ? 'Sudah Pulang' : 'Absen Pulang'}</span>
                      {todayStatus?.time_out && <span style={{ fontSize: '0.8rem', opacity: 0.6 }}>{formatTime(todayStatus.time_out)}</span>}
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Location Info Card */}
          <div className="card" style={{ padding: '2rem', display: 'flex', gap: '2rem', alignItems: 'center' }}>
            <div style={{
              width: '80px',
              height: '80px',
              borderRadius: '1.5rem',
              background: '#f1f5f9',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#6366f1'
            }}>
              <MapPin size={40} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '0.5rem' }}>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#1e293b' }}>Lokasi Anda</h3>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: location ? '#10b981' : '#f59e0b', padding: '0.4rem 0.8rem', background: location ? '#dcfce7' : '#fef3c7', borderRadius: '1rem' }}>
                  {location ? 'SINYAL GPS TERKUNCI' : 'MENCARI LOKASI...'}
                </span>
              </div>
              <p style={{ color: '#64748b', lineHeight: '1.6' }}>
                {location
                  ? `Koordinat terkini: ${location.latitude.toFixed(6)}, ${location.longitude.toFixed(6)}. Pastikan Anda berada dalam radius kantor.`
                  : 'Mohon izinkan akses lokasi pada browser Anda untuk dapat melakukan presensi.'}
              </p>
            </div>
          </div>
        </div>

        {/* Sidebar History Area */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="card" style={{ padding: 0, overflow: 'hidden', height: '100%', display: 'flex', flexDirection: 'column' }}>
            <div style={{ padding: '1.75rem', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#1e293b' }}>Riwayat Absensi</h3>
                <p style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 600 }}>Cek progres kehadiran Anda</p>
              </div>
              <button
                onClick={exportPDF}
                className="btn"
                style={{ padding: '0.6rem 1rem', background: '#f8fafc', border: '1px solid #e2e8f0', color: '#475569', fontSize: '0.8rem' }}
              >
                <Download size={16} /> PDF
              </button>
            </div>

            <div style={{ overflowY: 'auto', flex: 1, padding: '1rem' }}>
              {loading ? (
                [1, 2, 3, 4].map(i => (
                  <div key={i} className="skeleton" style={{ height: '80px', borderRadius: '1.25rem', marginBottom: '1rem', opacity: 0.1 }}></div>
                ))
              ) : history.length === 0 ? (
                <div style={{ padding: '4rem 2rem', textAlign: 'center' }}>
                  <div style={{ background: '#f8fafc', width: '70px', height: '70px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
                    <Activity size={32} style={{ color: '#cbd5e1' }} />
                  </div>
                  <p style={{ fontWeight: 700, color: '#475569' }}>Belum ada riwayat</p>
                  <p style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '0.25rem' }}>Mulai absen hari ini!</p>
                </div>
              ) : (
                history.map((row) => (
                  <div key={row.id} style={{
                    padding: '1.25rem',
                    borderRadius: '1.25rem',
                    marginBottom: '1rem',
                    background: '#f8fafc',
                    border: '1px solid rgba(226, 232, 240, 0.5)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <div style={{
                        width: '44px',
                        height: '44px',
                        borderRadius: '12px',
                        background: 'white',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: row.status === 'present' ? '#10b981' : '#f59e0b',
                        boxShadow: '0 4px 10px rgba(0,0,0,0.03)'
                      }}>
                        <Calendar size={20} />
                      </div>
                      <div>
                        <p style={{ fontSize: '0.9rem', fontWeight: 700, color: '#1e293b' }}>{formatDate(row.date, false)}</p>
                        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.25rem' }}>
                          <span style={{ fontSize: '0.7rem', color: '#6366f1', display: 'flex', alignItems: 'center', gap: '0.2rem', fontWeight: 600 }}>
                            <Clock size={12} /> {formatTime(row.time_in) || '--:--'}
                          </span>
                          <span style={{ fontSize: '0.7rem', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '0.2rem', fontWeight: 600 }}>
                            <ArrowRight size={10} />
                          </span>
                          <span style={{ fontSize: '0.7rem', color: '#f43f5e', display: 'flex', alignItems: 'center', gap: '0.2rem', fontWeight: 600 }}>
                            <Clock size={12} /> {formatTime(row.time_out) || '--:--'}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <span style={{
                        fontSize: '0.65rem',
                        fontWeight: 800,
                        padding: '0.3rem 0.6rem',
                        borderRadius: '0.6rem',
                        background: row.status === 'present' ? '#dcfce7' : '#fef3c7',
                        color: row.status === 'present' ? '#166534' : '#92400e',
                        textTransform: 'uppercase',
                        display: 'block',
                        marginBottom: '0.4rem'
                      }}>
                        {row.status === 'present' ? 'HADIR' : 'LATE'}
                      </span>
                      {row.lat_in && (
                        <a href={`https://maps.google.com/?q=${row.lat_in},${row.long_in}`} target="_blank" rel="noreferrer" style={{ fontSize: '0.7rem', color: '#6366f1', display: 'flex', alignItems: 'center', gap: '0.2rem', fontWeight: 700, textDecoration: 'none' }}>
                          <Map size={12} /> MAPS
                        </a>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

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
