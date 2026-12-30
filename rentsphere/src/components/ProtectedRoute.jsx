import { Link, Navigate, useLocation } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import LoadingSpinner from './LoadingSpinner.jsx';

// UI convenience only: the database's Row Level Security is what actually protects data.
export default function ProtectedRoute({ role, children }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <LoadingSpinner />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (user.role !== role) return (
    <div className="wrap py-20 text-center"><ShieldAlert className="mx-auto text-rose-500" size={40} />
      <h1 className="mt-3 text-2xl font-extrabold">Access denied</h1><p className="mt-1 text-sm text-slate-500">This area is for {role} accounts only.</p>
      <Link to={`/${user.role}`} className="btn-primary mt-5">Go to my dashboard</Link></div>
  );
  return children;
}
