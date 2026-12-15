import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { ArrowRight, Eye, EyeOff, KeyRound, LockKeyhole } from "lucide-react";
import { loginSchema, type LoginForm } from "../schemas/auth.schema";
import { authService } from "../services/auth.service";
import { ROUTES } from "../shared/constants";
import "./auth.css";

export function LoginPage() {
  const [visible, setVisible] = useState(false);
  const location = useLocation();
  const [serverError, setServerError] = useState(() => {
    const state: unknown = location.state;
    if (
      typeof state === "object" &&
      state !== null &&
      "authMessage" in state &&
      typeof state.authMessage === "string"
    ) {
      return state.authMessage;
    }
    return "";
  });
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: "", password: "" },
  });
  const submit = handleSubmit(async (values) => {
    setServerError("");
    try {
      await authService.login(values.username, values.password);
      navigate(ROUTES.dashboard);
    } catch {
      setServerError(
        "Sign-in details could not be verified. Check them and try again.",
      );
    }
  });

  return (
    <main className="auth-page">
      <section className="auth-art">
        <div className="auth-art-top">
          <span className="brand-mark">
            <KeyRound size={18} />
          </span>
          <span>Northstar / ERP</span>
        </div>
        <div className="auth-art-copy">
          <p className="eyebrow">A clearer school day</p>
          <h1>
            Every detail,
            <br />
            in good order.
          </h1>
          <p>
            One place for the people, permissions, and decisions that keep your
            school moving.
          </p>
        </div>
        <div className="auth-art-footer">
          <span>CORE FOUNDATION</span>
          <span>01 - 06</span>
        </div>
      </section>
      <section className="auth-panel">
        <div className="auth-form-wrap">
          <div className="mobile-auth-mark">
            <span className="brand-mark">
              <KeyRound size={18} />
            </span>
            <span>Northstar / ERP</span>
          </div>
          <p className="eyebrow">Welcome back</p>
          <h2>Sign in to your workspace</h2>
          <p className="auth-subtitle">Use your school account to continue.</p>
          <form className="form-stack" onSubmit={submit} noValidate>
            <label className="field">
              <span>Username</span>
              <input
                autoComplete="username"
                placeholder="name@school"
                {...register("username")}
              />
              {errors.username && (
                <small className="field-error">{errors.username.message}</small>
              )}
            </label>
            <label className="field">
              <span>Password</span>
              <div className="password-control">
                <LockKeyhole size={16} />
                <input
                  type={visible ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  {...register("password")}
                />
                <button
                  className="password-toggle"
                  type="button"
                  onClick={() => setVisible((current) => !current)}
                  aria-label={visible ? "Hide password" : "Show password"}
                >
                  {visible ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              {errors.password && (
                <small className="field-error">{errors.password.message}</small>
              )}
            </label>
            <div className="form-meta">
              <span className="secure-label">
                <span /> Secured sign-in
              </span>
              <Link to={ROUTES.forgotPassword}>Forgot password?</Link>
            </div>
            {serverError && (
              <p className="inline-error" role="alert">
                {serverError}
              </p>
            )}
            <button
              className="button button-primary button-wide"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                "Signing in..."
              ) : (
                <>
                  Continue <ArrowRight size={17} />
                </>
              )}
            </button>
          </form>
          <p className="auth-footnote">
            Access is managed by your school administrator.
          </p>
        </div>
        <div className="auth-panel-footer">
          <span>(c) 2026 Northstar Systems</span>
          <span>Privacy / Security</span>
        </div>
      </section>
    </main>
  );
}
