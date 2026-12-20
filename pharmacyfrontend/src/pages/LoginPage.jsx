import { useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../api/client";
import { DEMO_ACCOUNTS, isDemoEmail } from "../utils/authSession";
import PharmacyLogo from "../components/common/PharmacyLogo";
import "../styles/login.css";

function RoleIcon({ roleKey }) {
  if (roleKey === "admin") {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <path d="m9 12 2 2 4-4" />
      </svg>
    );
  }
  if (roleKey === "pharmacist") {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z" />
        <path d="m8.5 8.5 7 7" />
      </svg>
    );
  }
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 9h18v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9Z" />
      <path d="m3 9 2.45-4.9A2 2 0 0 1 7.24 3h9.52a2 2 0 0 1 1.8 1.1L21 9" />
      <path d="M12 3v6" />
    </svg>
  );
}

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [selectedDemoKey, setSelectedDemoKey] = useState("");
  const [loading, setLoading] = useState(false);
  const [demoLoadingKey, setDemoLoadingKey] = useState("");
  const [error, setError] = useState("");
  const [infoMessage, setInfoMessage] = useState("");

  const { login, loginDemo, logout, isAuthenticated, isDemoMode, user, roleName } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || "/";

  const handleLogout = () => {
    logout();
    setEmail("");
    setPassword("");
    setSelectedDemoKey("");
    setError("");
    setInfoMessage("You have been logged out.");
  };

  const handleForgotPassword = (e) => {
    e.preventDefault();
    setError("");
    setInfoMessage("Please contact your System Administrator to reset real account credentials, or use a Demo Account below.");
  };

  const handleSelectDemoRole = (account) => {
    setSelectedDemoKey(account.key);
    setEmail(account.email);
    setPassword(account.password);
    setError("");
    setInfoMessage(`${account.label} demo credentials populated. Click "Login" or "Launch Demo" to enter Demo Mode.`);
  };

  const handleDirectDemoLogin = async (e, account) => {
    e.stopPropagation();
    setSelectedDemoKey(account.key);
    setEmail(account.email);
    setPassword(account.password);
    setDemoLoadingKey(account.key);
    setError("");
    setInfoMessage("");

    try {
      await loginDemo(account.email, account.password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(getErrorMessage(err) || "Failed to start Demo Mode.");
    } finally {
      setDemoLoadingKey("");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmedEmail = email.trim();

    if (!trimmedEmail || !password) {
      setError("Please enter both email address and password.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);
    setError("");
    setInfoMessage("");

    try {
      if (isDemoEmail(trimmedEmail)) {
        await loginDemo(trimmedEmail, password);
      } else {
        await login({ email: trimmedEmail, password });
      }
      navigate(from, { replace: true });
    } catch (err) {
      setError(getErrorMessage(err) || "Failed to sign in. Please verify your credentials.");
    } finally {
      setLoading(false);
    }
  };

  const isBusy = loading || Boolean(demoLoadingKey);
  const currentRoleLabel = roleName || (user?.roleId ? `Role ID: ${user.roleId}` : "User");

  return (
    <div className="login-page-wrapper">
      {/* Main Split Content */}
      <div className="login-container">
        {/* Left Column: Brand Identity */}
        <div className="login-brand-col">
          <div className="login-brand-logo-wrapper">
            <PharmacyLogo width={88} height={76} />
          </div>

          <h1 className="login-brand-title">Pharmacy</h1>
          <div className="login-brand-subtitle-row">
            <span className="login-highlight-orange">Stock And Expiry</span>{" "}
            <span className="login-highlight-navy">Monitor</span>
          </div>

          <p className="login-brand-tagline">
            <span>Track Stock</span>
            <span className="login-tagline-dot">•</span>
            <span>Manage Expiry</span>
            <span className="login-tagline-dot">•</span>
            <span>Ensure Better Health</span>
          </p>
        </div>

        {/* Right Column: Floating Login Card */}
        <div className="login-card-col">
          <div className="login-card">
            <div className="login-card-header">
              <div className="login-card-title-row">
                <h2 className="login-welcome-title">Welcome Back</h2>
                {isDemoEmail(email) && (
                  <span className="login-demo-pill">DEMO MODE</span>
                )}
              </div>
              <p className="login-welcome-desc">
                Sign in with your account or explore using a temporary Demo Account
              </p>
            </div>

            {/* Error & Info Alerts */}
            {error && (
              <div className="login-error-alert" role="alert">
                <span>⚠️</span>
                <span>{error}</span>
              </div>
            )}

            {infoMessage && (
              <div className="login-info-alert" role="status">
                {infoMessage}
              </div>
            )}

            {/* Active session info if user is already authenticated */}
            {isAuthenticated && (
              <div className="login-session-card">
                <p style={{ margin: "0 0 10px 0", fontSize: "13px", color: "#475569" }}>
                  Active {isDemoMode ? <strong>DEMO MODE</strong> : "Real"} session as{" "}
                  <strong>{currentRoleLabel}</strong> ({user?.email || "Logged in"})
                </p>
                <div style={{ display: "flex", gap: "8px", justifyContent: "center" }}>
                  <button
                    type="button"
                    onClick={handleLogout}
                    style={{
                      padding: "6px 14px",
                      fontSize: "12px",
                      fontWeight: "600",
                      color: "#ffffff",
                      backgroundColor: "#dc2626",
                      border: "none",
                      borderRadius: "6px",
                      cursor: "pointer"
                    }}
                  >
                    Logout
                  </button>
                  <Link
                    to="/"
                    style={{
                      padding: "6px 14px",
                      fontSize: "12px",
                      fontWeight: "600",
                      color: "#152614",
                      backgroundColor: "#F1F5F9",
                      border: "1px solid #E2E8F0",
                      borderRadius: "6px",
                      textDecoration: "none"
                    }}
                  >
                    Go to Dashboard
                  </Link>
                </div>
              </div>
            )}

            {/* Login Form */}
            <form onSubmit={handleSubmit} className="login-form" noValidate>
              {/* Email Input */}
              <div className="input-with-icon">
                <span className="input-leading-icon" aria-hidden="true">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (!isDemoEmail(e.target.value)) setSelectedDemoKey("");
                  }}
                  placeholder="Email Address"
                  required
                  autoFocus
                  className="login-field"
                  aria-label="Email Address"
                />
              </div>

              {/* Password Input with Visibility Toggle */}
              <div className="input-with-icon">
                <span className="input-leading-icon" aria-hidden="true">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                </span>
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  required
                  className="login-field has-trailing"
                  aria-label="Password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="input-trailing-icon"
                  title={showPassword ? "Hide password" : "Show password"}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </svg>
                  ) : (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>

              {/* Options Row: Remember Me & Forgot Password */}
              <div className="login-options-row">
                <label className="login-remember-label">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="login-checkbox"
                  />
                  <span>Remember me</span>
                </label>

                <a
                  href="#forgot"
                  onClick={handleForgotPassword}
                  className="login-forgot-link"
                >
                  Forgot password?
                </a>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isBusy}
                className="login-submit-btn"
              >
                {loading ? (
                  <>
                    <span className="login-btn-spinner" aria-hidden="true" />
                    <span>{isDemoEmail(email) ? "Entering Demo Mode..." : "Signing in..."}</span>
                  </>
                ) : (
                  <span>{isDemoEmail(email) ? "Login (Demo Mode)" : "Login"}</span>
                )}
              </button>
            </form>

            {/* Demo Account Section */}
            <div className="demo-section">
              <div className="demo-divider">
                <span>Portfolio Demo Access</span>
              </div>

              <div className="demo-section-header">
                <span className="demo-section-title">Select a Temporary Demo Role</span>
                <span className="demo-offline-badge">No Backend Required</span>
              </div>

              <div className="demo-role-grid">
                {DEMO_ACCOUNTS.map((account) => {
                  const isSelected = selectedDemoKey === account.key;
                  const isLaunching = demoLoadingKey === account.key;

                  return (
                    <div
                      key={account.key}
                      role="button"
                      tabIndex={0}
                      className={`demo-role-card ${isSelected ? "selected" : ""}`}
                      onClick={() => handleSelectDemoRole(account)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          handleSelectDemoRole(account);
                        }
                      }}
                    >
                      <div className="demo-role-top">
                        <span className="demo-role-icon" aria-hidden="true">
                          <RoleIcon roleKey={account.key} />
                        </span>
                        <div className="demo-role-meta">
                          <span className="demo-role-name">{account.label}</span>
                          <span className="demo-role-email">{account.email}</span>
                        </div>
                        <button
                          type="button"
                          className="demo-launch-btn"
                          disabled={isBusy}
                          onClick={(e) => handleDirectDemoLogin(e, account)}
                          title={`Sign in directly as Demo ${account.label}`}
                        >
                          {isLaunching ? "Loading..." : "Launch"}
                        </button>
                      </div>
                      <p className="demo-role-summary">{account.summary}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
