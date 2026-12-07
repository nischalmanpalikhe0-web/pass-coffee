import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function useAdminGuard(error) {
  const { logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (error?.response?.status === 401) {
      logout();
      navigate("/admin/login", { replace: true });
    }
  }, [error, logout, navigate]);
}
