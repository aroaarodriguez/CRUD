import { useState } from "react";
import type { FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { ApiError } from "../api/http";
import { useAuth } from "../auth/AuthContext";
import { fieldErrorsFrom, registerSchema } from "../lib/schemas";
import type { FieldErrors } from "../lib/schemas";

export function RegisterPage() {
  const { user, register } = useAuth();
  const navigate = useNavigate();

  const [values, setValues] = useState({ name: "", email: "", password: "" });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const set = (key: keyof typeof values, value: string) =>
    setValues((current) => ({ ...current, [key]: value }));

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setServerError("");
    const result = registerSchema.safeParse(values);
    if (!result.success) return setErrors(fieldErrorsFrom(result.error));
    setErrors({});

    setSubmitting(true);
    try {
      const { name, email, password } = result.data;
      await register({ name: name || undefined, email, password });
      navigate("/", { replace: true });
    } catch (error) {
      setServerError(
        error instanceof ApiError ? error.message : "Could not create the account.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth">
      <h1>Create account</h1>
      <form className="form card" onSubmit={handleSubmit} noValidate>
        {serverError && (
          <p className="alert" role="alert">
            {serverError}
          </p>
        )}
        <div className="field">
          <label htmlFor="name">Name (optional)</label>
          <input
            id="name"
            autoComplete="name"
            value={values.name}
            onChange={(e) => set("name", e.target.value)}
            aria-invalid={!!errors.name}
          />
          <p className="field-error">{errors.name}</p>
        </div>
        <div className="field">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            value={values.email}
            onChange={(e) => set("email", e.target.value)}
            aria-invalid={!!errors.email}
          />
          <p className="field-error">{errors.email}</p>
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            autoComplete="new-password"
            value={values.password}
            onChange={(e) => set("password", e.target.value)}
            aria-invalid={!!errors.password}
          />
          <p className="field-error">{errors.password}</p>
        </div>
        <button className="btn btn-primary" type="submit" disabled={submitting}>
          {submitting ? "Creating account…" : "Create account"}
        </button>
      </form>
      <p className="muted">
        Already have an account? <Link to="/signin">Sign in</Link>
      </p>
    </div>
  );
}
