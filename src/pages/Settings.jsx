
import { Link } from "react-router-dom";
import "./Settings.css";

export default function Settings() {
  return (
    <div className="settings-page">
      <h1>Settings</h1>
      <p>Manage your TRUEQUE account and preferences.</p>

      <div className="settings-list">
        <Link to="/profile">Personal Information</Link>
        <button type="button">Change Password</button>
        <Link to="/privacy">Privacy & Security</Link>
        <button type="button">Notification Preferences</button>
        <Link to="/help">Help & Support</Link>
        <Link to="/terms">Terms & Conditions</Link>
      </div>

      <div className="settings-danger">
        <h2>Danger Zone</h2>
        <p>Delete Account</p>
        <p>Account deletion requires backend support.</p>
      </div>
    </div>
  );
}
