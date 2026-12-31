
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_URL, saveTokens, clearTokens } from "../api";

function Login() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    clearTokens();

    try {
      const res = await fetch(`${API_URL}/auth/login/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        setError("Invalid username or password.");
        return;
      }

      saveTokens(await res.json());
      navigate("/dashboard");
    } catch {
      setError("Cannot reach the server. Is the backend running?");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FCF8F9] flex flex-col lg:flex-row">

      {/* LEFT HERO SECTION */}
      <section className="relative overflow-hidden flex items-center bg-gradient-to-br from-[#351E28] to-[#6D1835] text-white w-full lg:w-1/2 min-h-[340px] lg:min-h-screen px-8 sm:px-12 lg:px-16 py-16">

        <div className="absolute -top-20 -right-16 w-72 h-72 rounded-full border border-[#C98598]/30" />
        <div className="absolute -bottom-28 -left-20 w-80 h-80 rounded-full border border-[#C98598]/20" />

        <div className="relative z-10 max-w-xl">
          <p className="text-[#E9B9C7] text-xs font-bold tracking-[4px] mb-7">
            TRUEQUE ACCOUNT
          </p>

          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold leading-tight">
            Welcome
            <br />
            <span className="text-[#E9B9C7]">Back.</span>
          </h1>

          <p className="mt-7 text-[#F4E8EC] text-base sm:text-lg leading-8 max-w-md">
            Continue your learning journey, connect with others, and
            exchange valuable skills through TRUEQUE.
          </p>

          <div className="mt-10 w-20 h-1 rounded-full bg-[#C98598]" />
        </div>
      </section>

      {/* RIGHT LOGIN SECTION */}
      <section className="flex flex-1 items-center justify-center px-5 sm:px-10 py-14 lg:py-20">

        <div className="w-full max-w-md bg-white border border-[#E8D5DC] rounded-2xl shadow-xl shadow-[#351E28]/5 p-7 sm:p-10">

          <div className="mb-9">
            <p className="text-[#6D1835] text-xs font-extrabold tracking-[3px] mb-3">
              LOGIN
            </p>

            <h2 className="text-3xl font-extrabold text-[#351E28]">
              Sign in to TRUEQUE
            </h2>

            <p className="text-[#75636A] mt-3 text-sm">
              Enter your details to continue.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">

            {/* USERNAME */}
            <div>
              <label className="block text-sm font-bold text-[#351E28] mb-2">
                Username
              </label>

              <input
                type="text"
                name="username"
                placeholder="Enter your username"
                value={formData.username}
                onChange={handleChange}
                required
                className="w-full h-12 px-4 rounded-lg border border-[#E8D5DC] bg-[#FCF8F9] text-[#351E28] text-sm outline-none transition focus:border-[#6D1835] focus:ring-2 focus:ring-[#6D1835]/10"
              />
            </div>

            {/* PASSWORD */}
            <div>
              <label className="block text-sm font-bold text-[#351E28] mb-2">
                Password
              </label>

              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  className="w-full h-12 px-4 pr-12 rounded-lg border border-[#E8D5DC] bg-[#FCF8F9] text-[#351E28] text-sm outline-none transition focus:border-[#6D1835] focus:ring-2 focus:ring-[#6D1835]/10"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  title={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-[#6D1835] hover:text-[#C98598] transition"
                >
                  {showPassword ? (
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
                      <path d="M9.9 5.2A10.8 10.8 0 0112 5c5 0 9 4 10 7-0.4 1.2-1.3 2.5-2.5 3.5" />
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
                  )}
                </button>
              </div>
            </div>

            {/* ERROR MESSAGE */}
            {error && (
              <p className="p-3 rounded-lg bg-[#FCECEF] border border-[#F1CBD5] text-[#A32643] text-sm">
                {error}
              </p>
            )}

            {/* LOGIN BUTTON */}
            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 rounded-lg bg-[#6D1835] hover:bg-[#351E28] text-white font-bold text-sm shadow-lg shadow-[#6D1835]/15 transition duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? "Signing in..." : "Login →"}
            </button>

            {/* REGISTER LINK */}
            <div className="text-center pt-3 border-t border-[#E8D5DC]">
              <p className="text-[#75636A] text-sm">
                Don't have a TRUEQUE account?
              </p>

              <button
                type="button"
                onClick={() => navigate("/register")}
                className="mt-3 text-[#6D1835] font-extrabold text-sm hover:text-[#C98598] transition"
              >
                Create an account →
              </button>
            </div>

          </form>
        </div>
      </section>
    </div>
  );
}

export default Login;
