
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import logo from "../assets/logo.png";
import { isLoggedIn, clearTokens } from "../api";

export default function Header() {
  const navigate = useNavigate();

  const [loggedIn, setLoggedIn] = useState(isLoggedIn());
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const updateAuth = () => setLoggedIn(isLoggedIn());

    window.addEventListener("authChange", updateAuth);
    window.addEventListener("storage", updateAuth);

    return () => {
      window.removeEventListener("authChange", updateAuth);
      window.removeEventListener("storage", updateAuth);
    };
  }, []);

  const handleLogout = () => {
    clearTokens();
    setMenuOpen(false);
    navigate("/login");
  };

  const handleDeleteAccount = () => {
    const confirmed = window.confirm(
      "Are you sure you want to delete your TRUEQUE account? This action cannot be completed permanently without account deletion support."
    );

    if (confirmed) {
      alert(
        "Permanent account deletion is not configured yet. Please contact the administrator."
      );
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

        {loggedIn ? (
          <>
            <Link to="/dashboard">Dashboard</Link>
            <Link to="/matching">Skills</Link>
            <Link to="/profile">Profile</Link>
            <Link to="/quiz">Quiz</Link>
            <Link to="/session">Session</Link>

            <div className="account-menu">
              <button
                type="button"
                className="account-menu-button"
                onClick={() => setMenuOpen(!menuOpen)}
              >
                My Account ▾
              </button>

              {menuOpen && (
                <div className="account-dropdown">
                  <Link to="/profile" onClick={() => setMenuOpen(false)}>
                    My Profile
                  </Link>

                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      navigate("/profile");
                    }}
                  >
                    Account Settings
                  </button>

                  <button
                    type="button"
                    onClick={handleLogout}
                  >
                    Logout
                  </button>

                  <button
                    type="button"
                    className="delete-account-option"
                    onClick={handleDeleteAccount}
                  >
                    Delete Account
                  </button>
                </div>
              )}
            </div>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register" className="nav-button">
              Sign Up
            </Link>
          </>
        )}
      </nav>
    </header>
  );
}
