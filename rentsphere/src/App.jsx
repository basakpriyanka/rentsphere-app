import { useEffect } from 'react';
import { Link, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import { CompareProvider } from './context/CompareContext.jsx';
import { useAuth } from './context/AuthContext.jsx';
import Home from './pages/Home.jsx';
import Properties from './pages/Properties.jsx';
import PropertyDetails from './pages/PropertyDetails.jsx';
import Compare from './pages/Compare.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import { ForgotPassword, ResetPassword } from './pages/Password.jsx';
import TenantDashboard from './dashboards/TenantDashboard.jsx';
import OwnerDashboard from './dashboards/OwnerDashboard.jsx';
import AdminDashboard from './dashboards/AdminDashboard.jsx';

export default function App() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { recovery } = useAuth();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  useEffect(() => { if (recovery) navigate('/reset-password'); }, [recovery]); // eslint-disable-line react-hooks/exhaustive-deps
  const guard = (role, el) => <ProtectedRoute role={role}>{el}</ProtectedRoute>;
  return (
    <CompareProvider>
      <Navbar />
      <main className="min-h-[70vh]">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/properties" element={<Properties />} />
          <Route path="/properties/:id" element={<PropertyDetails />} />
          <Route path="/compare" element={<Compare />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/tenant/*" element={guard('tenant', <TenantDashboard />)} />
          <Route path="/owner/*" element={guard('owner', <OwnerDashboard />)} />
          <Route path="/admin/*" element={guard('admin', <AdminDashboard />)} />
          <Route path="*" element={<div className="wrap py-24 text-center"><h1 className="text-3xl font-extrabold">Page not found</h1><Link to="/" className="btn-primary mt-5">Back home</Link></div>} />
        </Routes>
      </main>
      <Footer />
    </CompareProvider>
  );
}
