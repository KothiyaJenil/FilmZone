import { useNavigate } from "react-router";
import useAuthStore from "../../store/useAuthStore"
import { useEffect } from "react";
import Loader from "./Loader";
import { toast } from "react-toastify";

export const Logout = () => {

  const logout = useAuthStore((state) => state.logout);
  const navigate = useNavigate();

  useEffect(() => {
    logout().finally(() => navigate("/login", { replace: true }))
  }, [logout, navigate]);

  return (
    <>
      {toast.success("logout successful")}
      <Loader />
    </>
  )
}
