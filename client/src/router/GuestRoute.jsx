import { Navigate, Outlet } from "react-router";
import useAuthStore, { ROLE_HOME } from "../store/useAuthStore";


const GuestRoute = () => {
  const user = useAuthStore((state) => state.user);
  const loading = useAuthStore((state) => state.loading);

  if (loading) return <div>Loading...</div>;

  if (user) {
    return <Navigate to={ ROLE_HOME[user.role] || "/" } replace />;
  }

  return <Outlet />;
}

export default GuestRoute;
