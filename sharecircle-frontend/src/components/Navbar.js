import { Link, useLocation } from "react-router-dom";
import { useContext, useState, useEffect } from "react";
import { AuthContext } from "../context/AuthContext";
import API from "../api/axios";

function Navbar() {
  const { user, logout } = useContext(AuthContext);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();
  const [pendingCount, setPendingCount] = useState(0);

  useEffect(() => {
    let mounted = true;
    const fetchPending = async () => {
      if (!user) return setPendingCount(0);
      try {
        const res = await API.get("/requests/owner");
        if (!mounted) return;
        const pending = res.data.filter((r) => r.status === "pending").length;
        setPendingCount(pending);
      } catch (err) {
        // ignore
      }
    };

    fetchPending();
    const t = setInterval(fetchPending, 30000);
    return () => {
      mounted = false;
      clearInterval(t);
    };
  }, [user]);

  const handleLogout = () => {
    logout();
    setIsMobileMenuOpen(false);
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="navbar">
      <div className="nav-brand">
        <Link to="/" className="brand-link">
          🌱 ShareCircle
        </Link>
      </div>

      <div className={`nav-links ${isMobileMenuOpen ? "mobile-open" : ""}`}>
        <Link
          to="/"
          className={`nav-link ${isActive("/") ? "active" : ""}`}
          onClick={() => setIsMobileMenuOpen(false)}
        >
          <span className="nav-icon">🏠</span>
          Home
        </Link>

        {user ? (
          <>
            <Link
              to="/add"
              className={`nav-link ${isActive("/add") ? "active" : ""}`}
              onClick={() => setIsMobileMenuOpen(false)}
            >
              <span className="nav-icon">➕</span>
              Add Resource
            </Link>
            <Link
              to="/my"
              className={`nav-link ${isActive("/my") ? "active" : ""}`}
              onClick={() => setIsMobileMenuOpen(false)}
            >
              <span className="nav-icon">📦</span>
              My Resources
              {pendingCount > 0 && (
                <span className="notif-badge">{pendingCount}</span>
              )}
            </Link>
            <Link
              to="/requests"
              className={`nav-link ${isActive("/requests") ? "active" : ""}`}
              onClick={() => setIsMobileMenuOpen(false)}
            >
              <span className="nav-icon">📋</span>
              My Requests
            </Link>
            <div className="user-info">
              <span className="user-name">👋 Welcome, {user.name}!</span>
            </div>
            <button onClick={handleLogout} className="nav-button logout-btn">
              <span className="nav-icon">🚪</span>
              Logout
            </button>
          </>
        ) : (
          <>
            <Link
              to="/login"
              className={`nav-link ${isActive("/login") ? "active" : ""}`}
              onClick={() => setIsMobileMenuOpen(false)}
            >
              <span className="nav-icon">🔐</span>
              Login
            </Link>
            <Link
              to="/register"
              className={`nav-link ${isActive("/register") ? "active" : ""}`}
              onClick={() => setIsMobileMenuOpen(false)}
            >
              <span className="nav-icon">✨</span>
              Register
            </Link>
          </>
        )}
      </div>

      <div
        className="mobile-menu-toggle"
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
      >
        <span className={`hamburger ${isMobileMenuOpen ? "open" : ""}`}></span>
      </div>
    </nav>
  );
}

export default Navbar;
