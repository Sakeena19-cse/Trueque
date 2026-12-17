
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import logo from "../assets/logo.png";
import { isLoggedIn, clearTokens } from "../api";

export default function Header() {
  const navigate = useNavigate();

  const [loggedIn, setLoggedIn] = useState(isLoggedIn());
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);

  useEffect(() => {
    const updateAuth = () => setLoggedIn(isLoggedIn());

    window.addEventListener("authChange", updateAuth);
    window.addEventListener("storage", updateAuth);

    return () => {
      window.removeEventListener("authChange", updateAuth);
      window.removeEventListener("storage", updateAuth);
    };
  }, []);

  const closeMenus = () => {
    setMenuOpen(false);
    setAccountOpen(false);
  };

  const handleLogout = () => {
    clearTokens();
    closeMenus();
    navigate("/login");
  };

  const handleDeleteAccount = () => {
    const confirmed = window.confirm(
      "Are you sure you want to delete your TRUEQUE account?"
    );

    if (confirmed) {
      window.alert(
        "Permanent account deletion is not configured yet. Please contact the administrator."
      );
    }

    closeMenus();
  };

  return (
    <header className="site-header">
      <Link to="/" className="logo-area" onClick={closeMenus}>
        <img src={logo} alt="TRUEQUE" className="header-logo" />
        <span className="logo-text">TRUEQUE</span>
      </Link>

      <button
        type="button"
        className="mobile-menu-button"
        aria-label="Toggle navigation"
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen(!menuOpen)}
      >
        {menuOpen ? "✕" : "☰"}
      </button>

      <nav className={`nav-links ${menuOpen ? "mobile-open" : ""}`}>
        <Link to="/" onClick={closeMenus}>Home</Link>

        {loggedIn ? (
          <>
            <Link to="/dashboard" onClick={closeMenus}>Dashboard</Link>
            <Link to="/matching" onClick={closeMenus}>Skills</Link>
            <Link to="/quiz" onClick={closeMenus}>Quiz</Link>
            <Link to="/session" onClick={closeMenus}>Session</Link>

            <div className="account-menu">
              <button
                type="button"
                className="account-menu-button"
                aria-expanded={accountOpen}
                onClick={() => setAccountOpen(!accountOpen)}
              >
                My Account <span>▾</span>
              </button>

              {accountOpen && (
                <div className="account-dropdown">
                  <Link to="/profile" onClick={closeMenus}>
                    My Profile
                  </Link>

                  <button
                    type="button"
                    onClick={() => {
                      closeMenus();
                      navigate("/profile");
                    }}
                  >
                    Settings
                  </button>

                  <button
                    type="button"
                    onClick={handleDeleteAccount}
                    className="delete-account-option"
                  >
                    Delete Account
                  </button>

                  <button
                    type="button"
                    onClick={handleLogout}
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          </>
        ) : (
          <>
            <Link to="/login" onClick={closeMenus}>Login</Link>
            <Link
              to="/register"
              className="nav-button"
              onClick={closeMenus}
            >
              Sign Up
            </Link>
          </>
        )}
      </nav>
    </header>
  );
}
