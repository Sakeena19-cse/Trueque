
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import logo from "../assets/logo.png";
import { clearTokens } from "../api";

export default function Header() {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    clearTokens();
    setMenuOpen(false);
    navigate("/login");
  };

  const handleDeleteAccount = () => {
    const confirmed = window.confirm(
      "Are you sure you want to delete your TRUEQUE account?"
    );

    if (confirmed) {
      alert("Account deletion is not configured yet.");
    }

    setMenuOpen(false);
  };

  return (
    <header className="site-header">
      <Link to="/" className="logo-area">
        <img src={logo} alt="TRUEQUE" className="header-logo" />
        <span className="logo-text">TRUEQUE</span>
      </Link>

      <nav className="nav-links">
        <Link to="/">Home</Link>
        <Link to="/dashboard">Dashboard</Link>
        <Link to="/matching">Skills</Link>
        <Link to="/profile">Profile</Link>
        <Link to="/quiz">Quiz</Link>
        <Link to="/login">Login</Link>
        <Link to="/register" className="nav-button">
          Sign Up
        </Link>

        <div className="account-menu">
          <button
            type="button"
            className="account-menu-button"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            ⋮
          </button>

          {menuOpen && (
            <div className="account-dropdown">
              <Link to="/profile" onClick={() => setMenuOpen(false)}>
                My Account
              </Link>

              <Link to="/profile" onClick={() => setMenuOpen(false)}>
                Settings
              </Link>

              <button
                type="button"
                onClick={handleDeleteAccount}
              >
                Delete Account
              </button>

              <button type="button" onClick={handleLogout}>
                Log Out
              </button>
            </div>
          )}
        </div>
      </nav>
    </header>
  );
}
