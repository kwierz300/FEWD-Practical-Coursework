// Handles account registration, input validation and automatic login.

import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { loginUser, registerUser } from "../services/api";
import AuthCard from "../components/common/AuthCard";
import FormField from "../components/common/FormField";
import { usePageTitle } from "../hooks/usePageTitle";

// Same rules as the server, checked here first for instant feedback.
const validate = ({ username, password, confirm }) => {
  const errors = {};
  const name = username.trim();
  if (name.length < 3 || name.length > 30) errors.username = "Username must be 3–30 characters.";
  else if (!/^[a-zA-Z0-9_.-]+$/.test(name))
    errors.username = "Use only letters, numbers, dots, dashes and underscores.";
  if (password.length < 6) errors.password = "Password must be at least 6 characters.";
  else if (new TextEncoder().encode(password).length > 72)
    errors.password = "Password is too long (maximum 72 bytes, about 72 simple characters).";
  if (confirm !== password) errors.confirm = "Passwords do not match.";
  return errors;
};

const Register = () => {
  usePageTitle("Create an account");
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({ username: "", password: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const update = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length) return;

    setBusy(true);
    try {
      const credentials = { username: form.username.trim(), password: form.password };
      await registerUser(credentials);
      // Log the new user in straight away.
      login(await loginUser(credentials));
      showToast(`Welcome, ${credentials.username}! Your account is ready.`);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setErrors(err.details ?? {});
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <AuthCard
      title="Create an account"
      subtitle="Start organising your study tasks"
      footer={
        <>
          Already registered? <Link to="/login">Log in</Link>
        </>
      }
    >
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
          error={errors.username}
          hint="3–30 characters: letters, numbers, . - _"
          required
        />
        <FormField
          id="password"
          label="Password"
          type="password"
          autoComplete="new-password"
          value={form.password}
          onChange={update}
          error={errors.password}
          hint="6–72 characters"
          required
        />
        <FormField
          id="confirm"
          label="Confirm password"
          type="password"
          autoComplete="new-password"
          value={form.confirm}
          onChange={update}
          error={errors.confirm}
          required
        />
        <button type="submit" className="btn btn-primary w-100" disabled={busy}>
          {busy ? "Creating account..." : "Create account"}
        </button>
      </form>
    </AuthCard>
  );
};

export default Register;
