
import { Link } from "react-router-dom";
import "./Settings.css";

export default function Settings() {
  const options = [
    {
      title: "Personal Information",
      description: "View and update your profile details",
      path: "/profile",
    },
    {
      title: "Change Password",
      description: "Manage your account password",
      path: "/change-password",
    },
    {
      title: "Privacy & Security",
      description: "Manage your privacy settings",
      path: "/privacy",
    },
    {
      title: "Notification Preferences",
      description: "Manage your notifications",
      path: "/notification-settings",
    },
    {
      title: "Help & Support",
      description: "Get help with TRUEQUE",
      path: "/help",
    },
    {
      title: "Terms & Conditions",
      description: "View terms and conditions",
      path: "/terms",
    },
  ];

  return (
    <div className="settings-page">
      <h1>Settings</h1>
      <p>Manage your TRUEQUE account and preferences.</p>

      <div className="settings-list">
        {options.map((item) => (
          <Link
            to={item.path}
            className="settings-option"
            key={item.title}
          >
            <div>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </div>
            <span>›</span>
          </Link>
        ))}
      </div>

      <div className="settings-danger">
        <h2>Danger Zone</h2>
        <p>Delete your TRUEQUE account.</p>

        <Link
          to="/delete-account"
          className="delete-account-button"
        >
          Delete Account →
        </Link>
      </div>
    </div>
  );
}
