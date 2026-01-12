import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import LoginPage from './modules/auth/LoginPage';
import { Layout } from './components/layout/Layout';
import VerificationPage from './modules/verificacion/VerificationPage';
import DashboardPage from './modules/admin/DashboardPage';
import EnrolPage from './modules/personas/EnrolPage';
import UsersPage from './modules/admin/UsersPage';
import CentersPage from './modules/admin/CentersPage';
import HistorialPage from './modules/historial/HistorialPage';
import CentroDetailPage from './modules/centros/CentroDetailPage';
import BenchmarkPage from './modules/admin/BenchmarkPage';
import LogsPage from './modules/admin/LogsPage';

const ProtectedRoute = ({ children, allowedRoles }: { children: React.ReactNode; allowedRoles?: string[] }) => {
  const { isAuthenticated, loading, user } = useAuth();
  if (loading) return <div className="flex h-screen items-center justify-center">Cargando...</div>;
  if (!isAuthenticated) return <Navigate to="/login" />;

  // Check role-based access
  if (allowedRoles && user && !allowedRoles.includes(user.rol)) {
    return <Navigate to="/" />;
  }

  return <>{children}</>;
};

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        <Route path="/" element={<ProtectedRoute allowedRoles={['ADMIN', 'SUPERVISOR']}><DashboardPage /></ProtectedRoute>} />
        <Route path="/verificar" element={<VerificationPage />} />
        <Route path="/personas" element={<EnrolPage />} />
        <Route path="/historial" element={<HistorialPage />} />
        <Route path="/centros" element={<ProtectedRoute allowedRoles={['ADMIN']}><CentersPage /></ProtectedRoute>} />
        <Route path="/centros/:centroId" element={<ProtectedRoute allowedRoles={['ADMIN', 'SUPERVISOR']}><CentroDetailPage /></ProtectedRoute>} />
        <Route path="/usuarios" element={<ProtectedRoute allowedRoles={['ADMIN']}><UsersPage /></ProtectedRoute>} />
        <Route path="/logs" element={<ProtectedRoute allowedRoles={['ADMIN']}><LogsPage /></ProtectedRoute>} />
        <Route path="/benchmark" element={<ProtectedRoute allowedRoles={['ADMIN', 'SUPERVISOR']}><BenchmarkPage /></ProtectedRoute>} />
      </Route>

      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App

