import { Navigate, Outlet, useLocation } from 'react-router';
import useAuthStore, { ROLE_HOME } from '../store/useAuthStore';
import { NotFound } from '../common/components/NotFound';

export default function ProtectedRoute({ allowedRoles, allowGuest = false }) {
  const user = useAuthStore((state) => state.user);
  const loading = useAuthStore((state) => state.loading);
  const location = useLocation();

  if (loading) return <div>Loading...</div>;

  if (!user) {
    if (allowGuest) return <Outlet />;
    return <Navigate to="/login" state={ { from: location } } replace />;
  }

  if (user) {
    return <Navigate to={ ROLE_HOME[user.role] || "/" } />
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <NotFound />;
  }

  return <Outlet />;
}
