import { useState } from "react";
import type { FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { ApiError } from "../api/http";
import { useAuth } from "../auth/AuthContext";
import { fieldErrorsFrom, signInSchema } from "../lib/schemas";
import type { FieldErrors } from "../lib/schemas";

export function SignInPage() {
  const { user, signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? "/";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to={from} replace />;

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setServerError("");
    const result = signInSchema.safeParse({ email, password });
    if (!result.success) return setErrors(fieldErrorsFrom(result.error));
    setErrors({});

    setSubmitting(true);
    try {
      await signIn(result.data.email, result.data.password);
      navigate(from, { replace: true });
    } catch (error) {
      setServerError(
        error instanceof ApiError ? error.message : "Could not sign in. Try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth">
      <h1>Sign in</h1>
      <form className="form card" onSubmit={handleSubmit} noValidate>
        {serverError && (
          <p className="alert" role="alert">
            {serverError}
          </p>
        )}
        <div className="field">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={!!errors.email}
          />
          <p className="field-error">{errors.email}</p>
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            aria-invalid={!!errors.password}
          />
          <p className="field-error">{errors.password}</p>
        </div>
        <button className="btn btn-primary" type="submit" disabled={submitting}>
          {submitting ? "Signing in…" : "Sign in"}
        </button>
      </form>
      <p className="muted">
        New here? <Link to="/register">Create an account</Link>
      </p>
      <p className="muted hint">
        Demo account after seeding: demo@example.com / password123
      </p>
    </div>
  );
}
