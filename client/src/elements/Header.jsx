import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

const links = [
  { to: "/", label: "Home", end: true },
  { to: "/menu", label: "Menu" },
  { to: "/cart", label: "Cart" },
  { to: "/contact", label: "Contact" },
  { to: "/admin", label: "Admin" },
];

function Header() {
  const { isAdmin, logout } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/admin/login");
  };

  return (
    <header className="site-header">
      <NavLink to="/" className="brand">
        PASS Coffee
      </NavLink>
      <nav aria-label="Main" className="main-nav">
        {links.map((link) => (
          <NavLink key={link.to} to={link.to} end={link.end} className="nav-link">
            {link.label}
            {link.label === "Cart" && count > 0 && (
              <span className="cart-count" aria-label={`${count} items in cart`}>
                {count}
              </span>
            )}
          </NavLink>
        ))}
        {isAdmin && (
          <button type="button" className="btn-blue logout" onClick={handleLogout}>
            Logout
          </button>
        )}
      </nav>
    </header>
  );
}

export default Header;
