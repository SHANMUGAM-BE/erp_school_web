import { Link } from "react-router";
import { ArrowLeft, KeyRound } from "lucide-react";
import { ROUTES } from "../shared/constants";
import "./auth.css";

export function ForgotPasswordPage() {
  return (
    <main className="auth-page recovery-page">
      <section className="auth-art">
        <div className="auth-art-top">
          <span className="brand-mark">
            <KeyRound size={18} />
          </span>
          <span>Northstar / ERP</span>
        </div>
        <div className="auth-art-copy">
          <p className="eyebrow">Account access</p>
          <h1>
            Carefully
            <br />
            managed.
          </h1>
          <p>
            Password access is provisioned and reset by your school's authorized
            administrator.
          </p>
        </div>
        <div className="auth-art-footer">
          <span>ACCOUNT SUPPORT</span>
          <span>02 - 06</span>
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
          <p className="eyebrow">Need a reset?</p>
          <h2>Contact your administrator</h2>
          <p className="auth-subtitle">
            To protect school accounts, password resets are handled by your
            school's authorized administrator. They can verify your identity and
            restore access.
          </p>
          <Link
            className="button button-primary button-wide back-button"
            to={ROUTES.login}
          >
            <ArrowLeft size={17} /> Return to sign in
          </Link>
        </div>
        <div className="auth-panel-footer">
          <span>(c) 2026 Northstar Systems</span>
          <span>Privacy / Security</span>
        </div>
      </section>
    </main>
  );
}
