import { useNavigate } from "react-router";
import useAuthStore from "../../store/useAuthStore"
import { useEffect } from "react";

export const Logout = () => {

  const logout = useAuthStore((state) => state.logout);
  const navigate = useNavigate()

  useEffect(() => {
    logout().finally(() => navigate("/", { replace: true }))
  }, [logout, navigate]);

  return <h1>logged out</h1>
}
