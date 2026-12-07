import { Navigate, NavLink, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

function AdminLayout() {
  const { isAdmin } = useAuth();
  const { pathname } = useLocation();
  const onLoginPage = pathname === "/admin/login";

  if (!isAdmin && !onLoginPage) return <Navigate to="/admin/login" replace />;
  if (onLoginPage) return <Outlet />;

  return (
    <div>
      <nav aria-label="Admin" className="admin-nav">
        <NavLink to="/admin/orders">Orders</NavLink>
        <NavLink to="/admin/menu">Manage Items</NavLink>
      </nav>
      <Outlet />
    </div>
  );
}

export default AdminLayout;
