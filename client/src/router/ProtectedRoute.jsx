import { Navigate, Outlet, useLocation } from 'react-router';
import useAuthStore, { ROLE_HOME } from '../store/useAuthStore';
import Loader from '../common/components/Loader';

export default function ProtectedRoute({ allowedRoles, allowGuest = false }) {
  const user = useAuthStore((state) => state.user);
  const loading = useAuthStore((state) => state.loading);
  const location = useLocation();

  if (loading) return <Loader />;

  if (!user) {
    if (allowGuest) return <Outlet />;
    return <Navigate to="/login" state={ { from: location } } replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    if (allowGuest && (user.role === "THEATER_ADMIN" || user.role === "SITE_ADMIN")) {
      return <Navigate to={ ROLE_HOME[user.role] } replace />;
    }
    return <Navigate to="/404" replace />;
  }

  return <Outlet />;
}
