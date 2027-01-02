
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_URL, saveTokens } from "../api";

function Register() {
  const navigate = useNavigate();

  const [page, setPage] = useState(1);
  const [error, setError] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    mobile: "",
    qualification: "",
    location: "",
    username: "",
    password: "",
    confirmPassword: "",
    purpose: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handlePageOne = (e) => {
    e.preventDefault();
    setPage(2);
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (!formData.purpose) {
      setError("Please select why you want to use TRUEQUE.");
      return;
    }

    try {
      const res = await fetch(`${API_URL}/auth/register/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: formData.username,
          email: formData.email,
          password: formData.password,
          first_name: formData.firstName,
          last_name: formData.lastName,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        const first = Object.values(data)[0];

        setError(
          Array.isArray(first)
            ? first[0]
            : "Registration failed."
        );

        return;
      }

      // Save registration details for the Profile page.
      try {
        localStorage.setItem(
          "truequePendingProfile",
          JSON.stringify({
            firstName: formData.firstName,
            lastName: formData.lastName,
            email: formData.email,
            mobile: formData.mobile,
            qualification: formData.qualification,
            location: formData.location,
            username: formData.username,
          })
        );

        localStorage.setItem(
          "truequeRegisteredUsername",
          formData.username
        );
      } catch {
        setError(
          "Account created, but profile details could not be saved on this device."
        );
        return;
      }

      // Log in automatically after registration.
      const loginRes = await fetch(`${API_URL}/auth/login/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: formData.username,
          password: formData.password,
        }),
      });

      if (loginRes.ok) {
        saveTokens(await loginRes.json());
        navigate("/matching");
      } else {
        navigate("/login");
      }
    } catch {
      setError(
        "Cannot reach the server. Is the backend running?"
      );
    }
  };

  const EyeIcon = ({ visible }) => (
    visible ? (
      <svg
        width="21"
        height="21"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M3 3l18 18" />
        <path d="M10.6 10.6a2 2 0 002.8 2.8" />
        <path d="M9.9 5.2A10.8 10.8 0 0112 5c5 0 9 4 10 7-.4 1.2-1.3 2.5-2.5 3.5" />
        <path d="M6.2 6.2C3.9 7.5 2.5 9.5 2 12c1 3 5 7 10 7 1.2 0 2.3-.2 3.3-.6" />
      </svg>
    ) : (
      <svg
        width="21"
        height="21"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7z" />
        <circle cx="12" cy="12" r="3" />
      </svg>
    )
  );

  const passwordInputStyle = {
    paddingRight: "45px",
    boxSizing: "border-box",
  };

  const eyeButtonStyle = {
    position: "absolute",
    right: "12px",
    top: "50%",
    transform: "translateY(-50%)",
    background: "transparent",
    border: "none",
    padding: "5px",
    cursor: "pointer",
    color: "#351E28",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  };

  return (
    <div className="register-page">

      {/* LEFT SIDE */}
      <section className="register-intro">
        <div className="register-intro-content">

          <p className="section-label">
            TRUEQUE REGISTRATION
          </p>

          <h1>
            Create Your
            <br />
            <span>TRUEQUE Account.</span>
          </h1>

          <p>
            Join a community where people learn,
            teach and exchange valuable skills
            with each other.
          </p>

          <div className="register-benefits">

            <div className="register-benefit">
              <span>01</span>
              <div>
                <h3>Create Your Profile</h3>
                <p>
                  Add your personal and educational
                  information.
                </p>
              </div>
            </div>

            <div className="register-benefit">
              <span>02</span>
              <div>
                <h3>Choose Your Purpose</h3>
                <p>
                  Tell us whether you want to learn,
                  teach or do both.
                </p>
              </div>
            </div>

            <div className="register-benefit">
              <span>03</span>
              <div>
                <h3>Verify Your Skills</h3>
                <p>
                  Choose skills and complete quizzes
                  to earn verification badges.
                </p>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* RIGHT SIDE */}
      <section className="register-form-section">

        <div className="register-card">

          {/* PROGRESS */}
          <div className="register-progress">

            <div
              className={`progress-step ${
                page === 1 ? "active" : "completed"
              }`}
            >
              <span>01</span>
              <p>Personal Details</p>
            </div>

            <div className="progress-line"></div>

            <div
              className={`progress-step ${
                page === 2 ? "active" : ""
              }`}
            >
              <span>02</span>
              <p>Account Details</p>
            </div>

          </div>

          {/* PAGE 1 */}
          {page === 1 && (
            <form
              className="register-form"
              onSubmit={handlePageOne}
            >

              <div className="register-heading">
                <p className="section-label">STEP 01</p>
                <h2>Personal Information</h2>
                <p>
                  Tell us a little about yourself.
                </p>
              </div>

              <div className="register-form-grid">

                <div className="register-field">
                  <label>First Name</label>
                  <input
                    type="text"
                    name="firstName"
                    placeholder="Enter your first name"
                    value={formData.firstName}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="register-field">
                  <label>Last Name</label>
                  <input
                    type="text"
                    name="lastName"
                    placeholder="Enter your last name"
                    value={formData.lastName}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="register-field">
                  <label>Email ID</label>
                  <input
                    type="email"
                    name="email"
                    placeholder="Enter your email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="register-field">
                  <label>Mobile No</label>
                  <input
                    type="tel"
                    name="mobile"
                    placeholder="Enter your mobile number"
                    value={formData.mobile}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="register-field">
                  <label>Qualification</label>
                  <input
                    type="text"
                    name="qualification"
                    placeholder="Enter your qualification"
                    value={formData.qualification}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="register-field">
                  <label>Location</label>
                  <input
                    type="text"
                    name="location"
                    placeholder="Enter your location"
                    value={formData.location}
                    onChange={handleChange}
                    required
                  />
                </div>

              </div>

              <button
                type="submit"
                className="register-next-button"
              >
                Continue to Account →
              </button>

              <div className="register-login-text">
                <p>Already have a TRUEQUE account?</p>

                <button
                  type="button"
                  onClick={() => navigate("/login")}
                >
                  Login →
                </button>
              </div>

            </form>
          )}

          {/* PAGE 2 */}
          {page === 2 && (
            <form
              className="register-form"
              onSubmit={handleRegister}
            >

              <div className="register-heading">
                <p className="section-label">STEP 02</p>
                <h2>Account Details</h2>
                <p>
                  Complete your account setup to continue.
                </p>
              </div>

              <div className="register-form-grid">

                <div className="register-field">
                  <label>Username</label>
                  <input
                    type="text"
                    name="username"
                    placeholder="Create a username"
                    value={formData.username}
                    onChange={handleChange}
                    required
                  />
                </div>

                {/* GENERATE PASSWORD */}
                <div className="register-field">
                  <label>Generate Password</label>

                  <div
                    style={{
                      position: "relative",
                      width: "100%",
                    }}
                  >
                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      placeholder="Create a password"
                      value={formData.password}
                      onChange={handleChange}
                      required
                      style={passwordInputStyle}
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowPassword(!showPassword)
                      }
                      aria-label={
                        showPassword
                          ? "Hide password"
                          : "Show password"
                      }
                      title={
                        showPassword
                          ? "Hide password"
                          : "Show password"
                      }
                      style={eyeButtonStyle}
                    >
                      <EyeIcon visible={showPassword} />
                    </button>
                  </div>
                </div>

                {/* CONFIRM PASSWORD */}
                <div className="register-field">
                  <label>Confirm Password</label>

                  <div
                    style={{
                      position: "relative",
                      width: "100%",
                    }}
                  >
                    <input
                      type={
                        showConfirmPassword
                          ? "text"
                          : "password"
                      }
                      name="confirmPassword"
                      placeholder="Confirm your password"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      required
                      style={passwordInputStyle}
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowConfirmPassword(
                          !showConfirmPassword
                        )
                      }
                      aria-label={
                        showConfirmPassword
                          ? "Hide password"
                          : "Show password"
                      }
                      title={
                        showConfirmPassword
                          ? "Hide password"
                          : "Show password"
                      }
                      style={eyeButtonStyle}
                    >
                      <EyeIcon
                        visible={showConfirmPassword}
                      />
                    </button>
                  </div>
                </div>

              </div>

              <div className="register-purpose">

                <label>
                  Why do you want to use TRUEQUE?
                </label>

                <select
                  name="purpose"
                  value={formData.purpose}
                  onChange={handleChange}
                  required
                >
                  <option value="">
                    Select your purpose
                  </option>

                  <option value="learn">
                    I want to learn skills
                  </option>

                  <option value="teach">
                    I want to teach skills
                  </option>

                  <option value="both">
                    I want to learn and teach
                  </option>
                </select>

              </div>

              <div className="verification-info">

                <div className="verification-info-icon">
                  ✓
                </div>

                <div>
                  <h3>Next: Skill Verification</h3>

                  <p>
                    After registration, you can choose
                    your skills, take a quiz and complete
                    verification to receive a skill badge.
                  </p>
                </div>

              </div>

              {error && (
                <p className="auth-error">{error}</p>
              )}

              <div className="register-action-row">

                <button
                  type="button"
                  className="register-back-button"
                  onClick={() => setPage(1)}
                >
                  ← Back
                </button>

                <button
                  type="submit"
                  className="register-next-button"
                >
                  Create Account →
                </button>

              </div>

            </form>
          )}

        </div>
      </section>
    </div>
  );
}

export default Register;
