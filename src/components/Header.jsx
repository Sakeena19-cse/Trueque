
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import logo from "../assets/logo.png";
import { clearTokens } from "../api";

export default function Header() {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  const handleLogout = () => {
    clearTokens();
    closeMenu();
    navigate("/login");
  };

  const handleDeleteAccount = () => {
    const confirmed = window.confirm(
      "Are you sure you want to delete your TRUEQUE account?"
    );

    if (confirmed) {
      alert("Account deletion is not configured yet.");
    }

    closeMenu();
  };

  return (
    <header className="site-header">
      <Link to="/" className="logo-area" onClick={closeMenu}>
        <img src={logo} alt="TRUEQUE" className="header-logo" />
        <span className="logo-text">TRUEQUE</span>
      </Link>

      <div className="header-menu-wrapper">
        <button
          type="button"
          className="hamburger-button"
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          <span></span>
          <span></span>
          <span></span>
        </button>

        {menuOpen && (
          <div className="account-dropdown">

            <Link to="/" onClick={closeMenu}>Home</Link>
<Link to="/dashboard" onClick={closeMenu}>Dashboard</Link>
<Link to="/matching" onClick={closeMenu}>Skills</Link>
<Link to="/session" onClick={closeMenu}>Session</Link>
<Link to="/profile" onClick={closeMenu}>Profile</Link>
<Link to="/quiz" onClick={closeMenu}>Quiz</Link>
<Link to="/login" onClick={closeMenu}>Login</Link>
<Link to="/register" onClick={closeMenu}>Sign Up</Link>
<Link to="/code-mentor" onClick={closeMenu}>Code Mentor</Link>

            <div className="menu-divider"></div>

            <Link to="/profile" onClick={closeMenu}>
              My Account
            </Link>

            <Link to="/profile" onClick={closeMenu}>
              Settings
            </Link>

            <button
              type="button"
              onClick={handleDeleteAccount}
            >
              Delete Account
            </button>

            <button
              type="button"
              onClick={handleLogout}
            >
              Log Out
            </button>

          </div>
        )}
      </div>
    </header>
  );
}
