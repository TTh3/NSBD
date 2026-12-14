import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { signInAdmin, getAdminSession } from "../../lib/supabaseClient";
import {
  Lock,
  Mail,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
  Loader2,
  Home,
  Eye,
  EyeOff,
} from "../Icons";
import "../../shadcn.css";

const Login = ({ onLoginSuccess, setdisplayNavNFooter }) => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [currentSession, setCurrentSession] = useState(null);

  useEffect(() => {
    if (setdisplayNavNFooter) {
      setdisplayNavNFooter("none");
    }

    getAdminSession().then(({ data }) => {
      if (data?.session) {
        setCurrentSession(data.session);
      }
    });
  }, [setdisplayNavNFooter]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setErrorMessage("Please enter both email and password.");
      return;
    }

    setIsLoading(true);
    try {
      const { data, error } = await signInAdmin(trimmedEmail, password);
      if (error) {
        setErrorMessage(error.message || "Invalid email or password.");
      } else if (data?.session) {
        if (onLoginSuccess) {
          onLoginSuccess(data.session);
        }
        navigate("/NSDB-admin-grulla");
      }
    } catch (err) {
      console.error("Login unexpected error:", err);
      setErrorMessage("An unexpected error occurred during sign in.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="shadcn-login-wrapper">
      <div className="shadcn-login-card">
        <div
          className="shadcn-card-header text-center"
          style={{ borderBottom: "1px solid #f4f4f5" }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              marginBottom: "0.5rem",
            }}
          >
            <div
              aria-hidden="true"
              style={{
                width: "48px",
                height: "48px",
                borderRadius: "50%",
                backgroundColor: "#fff1f2",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "var(--color-design1, #f08d8b)",
              }}
            >
              <ShieldCheck size={28} />
            </div>
          </div>
          <h1 className="shadcn-card-title">NSDB Admin Portal</h1>
          <p className="shadcn-card-description">
            Sign in with your admin credentials to manage bakery cakes.
          </p>
        </div>

        <div className="shadcn-card-content">
          {currentSession ? (
            <div style={{ textAlign: "center", padding: "1rem 0" }}>
              <div
                className="shadcn-alert-success"
                role="status"
                style={{ marginBottom: "1.25rem", textAlign: "left" }}
              >
                <div>
                  <strong>Active Session:</strong> Logged in as{" "}
                  <span style={{ textDecoration: "underline" }}>
                    {currentSession.user?.email}
                  </span>
                </div>
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.75rem",
                }}
              >
                <button
                  type="button"
                  className="shadcn-btn shadcn-btn-primary"
                  onClick={() => navigate("/NSDB-admin-grulla")}
                >
                  Enter Admin Dashboard <ArrowRight size={16} />
                </button>
                <Link to="/" className="shadcn-btn shadcn-btn-outline">
                  <Home size={16} /> Return to Storefront
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              {errorMessage && (
                <div
                  id="login-error"
                  role="alert"
                  className="shadcn-alert-error"
                  style={{ marginBottom: "1rem" }}
                >
                  <AlertCircle
                    size={18}
                    style={{ flexShrink: 0, marginTop: "2px" }}
                  />
                  <div>{errorMessage}</div>
                </div>
              )}

              <div className="shadcn-form-group">
                <label className="shadcn-label" htmlFor="admin-email">
                  <Mail size={13} /> Admin Email
                </label>
                <input
                  id="admin-email"
                  name="email"
                  type="email"
                  className="shadcn-input"
                  placeholder="admin@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="username"
                  spellCheck={false}
                  enterKeyHint="next"
                  aria-invalid={errorMessage ? "true" : "false"}
                  aria-describedby={errorMessage ? "login-error" : undefined}
                  required
                />
              </div>

              <div className="shadcn-form-group">
                <label className="shadcn-label" htmlFor="admin-password">
                  <Lock size={13} /> Password
                </label>
                <div style={{ position: "relative" }}>
                  <input
                    id="admin-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    className="shadcn-input"
                    style={{ paddingRight: "2.5rem" }}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    enterKeyHint="done"
                    aria-invalid={errorMessage ? "true" : "false"}
                    aria-describedby={errorMessage ? "login-error" : undefined}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-pressed={showPassword}
                    style={{
                      position: "absolute",
                      right: "0.5rem",
                      top: "50%",
                      transform: "translateY(-50%)",
                      background: "none",
                      border: "none",
                      color: "#71717a",
                      cursor: "pointer",
                      padding: "0.25rem",
                      display: "flex",
                      alignItems: "center",
                    }}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div
                style={{
                  marginTop: "1.5rem",
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.75rem",
                }}
              >
                <button
                  type="submit"
                  className="shadcn-btn shadcn-btn-primary"
                  disabled={isLoading}
                  style={{ width: "100%" }}
                >
                  {isLoading ? (
                    <>
                      <Loader2
                        size={16}
                        className="spinner-border spinner-border-sm"
                      />
                      Signing In...
                    </>
                  ) : (
                    <>
                      Sign In <ArrowRight size={16} />
                    </>
                  )}
                </button>

                <Link
                  to="/"
                  className="shadcn-btn shadcn-btn-outline"
                  style={{ width: "100%", textAlign: "center" }}
                >
                  <Home size={16} /> Back to Website
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </main>
  );
};

export default Login;
