import { Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import DashboardLayout from './layouts/DashboardLayout';
import { useAuth } from './context/AuthContext';

import AdminDashboard from './pages/admin/Dashboard';
import ApprovalKaryawan from './pages/admin/ApprovalKaryawan';
import DataKaryawan from './pages/admin/DataKaryawan';
import Absensi from './pages/admin/Absensi';
import IzinCuti from './pages/admin/IzinCuti';
import Laporan from './pages/admin/Laporan';
import KaryawanDashboard from './pages/employee/Dashboard';
import KaryawanAttendance from './pages/employee/Attendance';
import KaryawanLeave from './pages/employee/Leave';
import Profile from './pages/Profile';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();

  console.log('ProtectedRoute - user:', user, 'loading:', loading, 'allowedRoles:', allowedRoles);

  if (loading) {
    return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading...</div>;
  }

  if (!user) {
    console.log('No user, redirecting to login');
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    console.log('User role not allowed:', user?.role, 'Required:', allowedRoles);
    return <Navigate to="/login" replace />;
  }

  return children;
};

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Admin Routes */}
      <Route path="/admin" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <DashboardLayout />
        </ProtectedRoute>
      }>
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="approval" element={<ApprovalKaryawan />} />
        <Route path="data-karyawan" element={<DataKaryawan />} />
        <Route path="absensi" element={<Absensi />} />
        <Route path="izin-cuti" element={<IzinCuti />} />
        <Route path="laporan" element={<Laporan />} />
        <Route path="profile" element={<Profile />} />
      </Route>

      {/* Karyawan Routes */}
      <Route path="/karyawan" element={
        <ProtectedRoute allowedRoles={['karyawan']}>
          <DashboardLayout />
        </ProtectedRoute>
      }>
        <Route path="dashboard" element={<KaryawanDashboard />} />
        <Route path="attendance" element={<KaryawanAttendance />} />
        <Route path="leaves" element={<KaryawanLeave />} />
        <Route path="profile" element={<Profile />} />
      </Route>

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default App;
