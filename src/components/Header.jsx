
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import logo from "../assets/logo.png";
import { clearTokens } from "../api";
import { getStreak } from "../utils/Streak";

export default function Header() {
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [streak, setStreak] = useState(getStreak());

  const [notifications, setNotifications] = useState(() => {
    try {
      const saved = localStorage.getItem("truequeNotifications");

      return saved
        ? JSON.parse(saved)
        : [
            {
              id: 1,
              title: "Welcome to TRUEQUE!",
              message: "Start your skill-sharing journey today.",
              type: "welcome",
              read: false,
            },
            {
              id: 2,
              title: "Explore New Skills",
              message: "Discover skills you can learn and teach.",
              type: "skill",
              read: false,
            },
            {
              id: 3,
              title: "Complete Your Profile",
              message: "Add your personal details to your profile.",
              type: "profile",
              read: true,
            },
            {
              id: 4,
              title: "Skill Verification",
              message: "Take a quiz to verify your skills.",
              type: "quiz",
              read: false,
            },
          ];
    } catch {
      return [];
    }
  });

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

  const unreadCount = notifications.filter(
    (item) => !item.read
  ).length;

  useEffect(() => {
    localStorage.setItem(
      "truequeNotifications",
      JSON.stringify(notifications)
    );
  }, [notifications]);

  useEffect(() => {
    const updateStreak = () => setStreak(getStreak());

    window.addEventListener("truequeStreakUpdated", updateStreak);
    window.addEventListener("storage", updateStreak);

    return () => {
      window.removeEventListener("truequeStreakUpdated", updateStreak);
      window.removeEventListener("storage", updateStreak);
    };
  }, []);

  const markAsRead = (id) => {
    setNotifications((previous) =>
      previous.map((item) =>
        item.id === id ? { ...item, read: true } : item
      )
    );
  };

  const markAllAsRead = () => {
    setNotifications((previous) =>
      previous.map((item) => ({ ...item, read: true }))
    );
  };

  const clearNotifications = () => {
    setNotifications([]);
  };

  return (
    <header className="site-header">
      <Link to="/" className="logo-area" onClick={closeMenu}>
        <img src={logo} alt="TRUEQUE" className="header-logo" />
        <span className="logo-text">TRUEQUE</span>
      </Link>

      {/* HORIZONTAL NAVIGATION */}
      <nav className="nav-links" aria-label="Main navigation">
        <Link to="/dashboard" className="nav-button">
          Dashboard
        </Link>

        <Link to="/matching" className="nav-button">
          Skills
        </Link>

        <Link to="/session" className="nav-button">
          Session
        </Link>
      </nav>

      <div className="header-actions">
        {/* STREAK */}
        <div className="header-streak">
          <span>🔥</span>
          <strong>{streak}</strong>
          <span className="streak-label">Day Streak</span>
        </div>

        {/* NOTIFICATIONS */}
        <div className="header-notification-wrapper">
          <button
            type="button"
            className="header-notification-button"
            aria-label="Notifications"
            aria-expanded={showNotifications}
            onClick={() =>
              setShowNotifications((prev) => !prev)
            }
          >
            <span>♧</span>

            {unreadCount > 0 && (
              <span className="header-notification-count">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="header-notification-panel">
              <div className="header-notification-heading">
                <div>
                  <small>YOUR UPDATES</small>
                  <h3>Notifications</h3>
                </div>

                <button
                  type="button"
                  onClick={() => setShowNotifications(false)}
                  aria-label="Close notifications"
                >
                  ×
                </button>
              </div>

              <div className="header-notification-actions">
                <button type="button" onClick={markAllAsRead}>
                  Mark all read
                </button>

                <button type="button" onClick={clearNotifications}>
                  Clear all
                </button>
              </div>

              <div className="header-notification-list">
                {notifications.length > 0 ? (
                  notifications.map((item) => (
                    <div
                      key={item.id}
                      className={`header-notification-item ${
                        item.read ? "is-read" : "is-unread"
                      }`}
                    >
                      <div className="notification-dot" />

                      <div>
                        <strong>{item.title}</strong>
                        <p>{item.message}</p>

                        {!item.read && (
                          <button
                            type="button"
                            onClick={() => markAsRead(item.id)}
                          >
                            Mark as read
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="empty-message">
                    You're all caught up!
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* HAMBURGER MENU */}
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

              <Link to="/profile" onClick={closeMenu}>My Account</Link>
              <Link to="/profile" onClick={closeMenu}>Settings</Link>

              <button type="button" onClick={handleDeleteAccount}>
                Delete Account
              </button>

              <button type="button" onClick={handleLogout}>
                Log Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
