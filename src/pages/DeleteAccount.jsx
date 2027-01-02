import { Link } from "react-router-dom";
import "./Settings.css";

export default function DeleteAccount() {
  return (
    <div className="delete-account-page">
      <h1>Delete Account</h1>

      <p>
        Are you sure you want to delete your TRUEQUE account?
      </p>

      <div className="delete-warning">
        <h3>Important Notice</h3>
        <p>
          Account deletion is permanent. Your account data may be lost.
        </p>
      </div>

      <div className="delete-actions">
        <Link to="/settings" className="cancel-delete">
          Cancel
        </Link>

        <button type="button" disabled>
          Delete Account
        </button>
      </div>

      <p className="delete-note">
        Account deletion will be enabled after backend integration.
      </p>
    </div>
  );
}