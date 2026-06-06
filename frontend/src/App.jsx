import { Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { selectIsAuthenticated } from './store/slices/authSlice';
import { Layout } from './components/layout/Layout';
import { ToastContainer } from './components/shared';

// Auth Pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import ForgotPassword from './pages/auth/ForgotPassword';

// App Pages
import Dashboard from './pages/Dashboard';
import Vendors from './pages/vendors/Vendors';
import RFQs from './pages/rfqs/RFQs';
import Quotations from './pages/quotations/Quotations';
import QuotationCompare from './pages/quotations/QuotationCompare';
import Approvals from './pages/approvals/Approvals';
import PurchaseOrders from './pages/purchase-orders/PurchaseOrders';
import Invoices from './pages/invoices/Invoices';
import ActivityLogs from './pages/activity/ActivityLogs';
import Reports from './pages/reports/Reports';
import Users from './pages/users/Users';

const PrivateRoute = ({ children }) => {
  const isAuth = useSelector(selectIsAuthenticated);
  return isAuth ? children : <Navigate to="/login" replace />;
};

const PublicRoute = ({ children }) => {
  const isAuth = useSelector(selectIsAuthenticated);
  return !isAuth ? children : <Navigate to="/" replace />;
};

export default function App() {
  return (
    <>
      <ToastContainer />
      <Routes>
        {/* Public */}
        <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
        <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
        <Route path="/forgot-password" element={<PublicRoute><ForgotPassword /></PublicRoute>} />

        {/* Protected */}
        <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
          <Route index element={<Dashboard />} />
          <Route path="vendors" element={<Vendors />} />
          <Route path="rfqs" element={<RFQs />} />
          <Route path="quotations" element={<Quotations />} />
          <Route path="quotations/compare" element={<QuotationCompare />} />
          <Route path="approvals" element={<Approvals />} />
          <Route path="purchase-orders" element={<PurchaseOrders />} />
          <Route path="invoices" element={<Invoices />} />
          <Route path="activity-logs" element={<ActivityLogs />} />
          <Route path="reports" element={<Reports />} />
          <Route path="users" element={<Users />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
