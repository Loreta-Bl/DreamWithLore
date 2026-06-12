import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { ToastProvider } from './context/ToastContext';
import ProtectedRoute from './components/dashboard/ProtectedRoute';
import Home from './pages/Home';
import AdminDashboard from './pages/dashboards/AdminDashboard';
import OrganizerDashboard from './pages/dashboards/OrganizerDashboard';
import CustomerDashboard from './pages/dashboards/CustomerDashboard';
import { ROLES } from './utils/roles';

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <CartProvider>
            <Routes>
              <Route path="/" element={<Home />} />

              <Route
                path="/dashboard/admin"
                element={
                  <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/organizer"
                element={
                  <ProtectedRoute allowedRoles={[ROLES.ORGANIZER]}>
                    <OrganizerDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/customer"
                element={
                  <ProtectedRoute allowedRoles={[ROLES.CUSTOMER]}>
                    <CustomerDashboard />
                  </ProtectedRoute>
                }
              />

              {/* Legacy redirect */}
              <Route path="/admin" element={<Navigate to="/dashboard/admin" replace />} />
            </Routes>
          </CartProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
