import { Navigate, Outlet, useLocation } from 'react-router';
import useAuthStore from '../store/useAuthStore';

export default function ProtectedRoute({ allowedRoles }) {


  const user = useAuthStore((state) => state.user);
  const loading = useAuthStore((state) => state.loading);
  const location = useLocation();

  console.log(loading);
  console.log(user);

  const roleRoutes = {
    MOVIEGOER: "/",
    THEATER_ADMIN: "/theater-admin/dashboard",
    SITE_ADMIN: "/site-admin/dashboard"
  }

  if (loading) return <div>Loading...</div>

  if (!user) return <Navigate to="/login" state={ { form: location } } replace />

  if (allowedRoles && !allowedRoles.includes(user.role)) return <Navigate to={ roleRoutes[user.role] || "/" } replace />

  return <Outlet />
}
