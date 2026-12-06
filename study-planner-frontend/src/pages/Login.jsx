// Displays the login form and signs the user into the application.

import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { loginUser } from "../services/api";
import AuthCard from "../components/common/AuthCard";
import FormField from "../components/common/FormField";
import { usePageTitle } from "../hooks/usePageTitle";

const Login = () => {
  usePageTitle("Log in");
  const { login, sessionMessage } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const update = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      // Authenticate through the API before saving the session and returning to the requested page.
      const data = await loginUser(form);
      login(data);
      navigate(location.state?.from || "/dashboard", { replace: true });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <AuthCard
      title="Welcome back"
      subtitle="Log in to plan your study tasks"
      footer={
        <>
          No account yet? <Link to="/register">Create one</Link>
        </>
      }
    >
      {sessionMessage && !error && (
        <div className="alert alert-warning" role="status">
          {sessionMessage}
        </div>
      )}
      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <FormField
          id="username"
          label="Username"
          autoComplete="username"
          value={form.username}
          onChange={update}
          required
        />
        <FormField
          id="password"
          label="Password"
          type="password"
          autoComplete="current-password"
          value={form.password}
          onChange={update}
          required
        />
        <button type="submit" className="btn btn-primary w-100" disabled={busy}>
          {busy ? "Logging in..." : "Log in"}
        </button>
      </form>

      <p className="small text-muted text-center mt-3 mb-0">
        Demo account: <code>testuser</code> / <code>password123</code>
      </p>
    </AuthCard>
  );
};

export default Login;
