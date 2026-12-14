import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Loader2, MailCheck } from "lucide-react";
import AuthShell from "../components/auth/AuthShell.jsx";
import Field from "../components/auth/Field.jsx";
import { useUI } from "../context/UIContext.jsx";
import {
  resetPassword,
  sendForgotPasswordOTP,
  verifyForgotPasswordOTP,
} from "../Actions/ForgotPasswordAction.js";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ForgotPassword() {
  const { showToast } = useUI();
  const [form, setForm] = useState({ email: "", otp: "", password: "", confirm: "" });
  const [resetToken, setResetToken] = useState("");
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ loading: false, message: "", stage: "email" });

  const set = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));

  const onSubmit = async (event) => {
    event.preventDefault();
    setErrors({});
    setStatus((current) => ({ ...current, loading: true, message: "" }));
    try {
      if (status.stage === "email") {
        if (!EMAIL_RE.test(form.email.trim())) {
          setErrors({ email: "Enter a valid email address." });
          setStatus({ loading: false, message: "", stage: "email" });
          return;
        }
        await sendForgotPasswordOTP(form.email);
        const message = "If an account exists for this email, a reset code has been sent. Check your inbox and spam/junk folder.";
        setStatus({
          loading: false,
          message,
          stage: "otp",
        });
        showToast(message, { title: "Check your email", type: "info" });
        return;
      }

      if (status.stage === "otp") {
        if (!/^\d{6}$/.test(form.otp.trim())) {
          setErrors({ otp: "Enter the six-digit code sent to your email." });
          setStatus({ loading: false, message: "", stage: "otp" });
          return;
        }
        const result = await verifyForgotPasswordOTP(form.email, form.otp);
        setResetToken(result.reset_token);
        setStatus({ loading: false, message: "Code verified. Choose a new password.", stage: "password" });
        return;
      }

      const passwordErrors = {};
      if (form.password.length < 8 || form.password.length > 128) {
        passwordErrors.password = "Use a password between 8 and 128 characters.";
      }
      if (!form.confirm || form.confirm !== form.password) {
        passwordErrors.confirm = "Passwords don't match.";
      }
      if (Object.keys(passwordErrors).length) {
        setErrors(passwordErrors);
        setStatus({ loading: false, message: "", stage: "password" });
        return;
      }
      await resetPassword(resetToken, form.password);
      setStatus({ loading: false, message: "", stage: "done" });
      showToast("Your password has been updated. You can now sign in.", { title: "Password updated" });
    } catch (error) {
      setStatus({ loading: false, message: error.message, stage: status.stage });
    }
  };

  const resendCode = async () => {
    setStatus({ loading: true, message: "", stage: "otp" });
    try {
      await sendForgotPasswordOTP(form.email);
      const message = "If an account exists for this email, a reset code has been sent. Check your inbox and spam/junk folder.";
      setStatus({ loading: false, message, stage: "otp" });
      showToast(message, { title: "Check your email", type: "info" });
    } catch (error) {
      setStatus({ loading: false, message: error.message, stage: "otp" });
    }
  };

  if (status.stage === "done") {
    return (
      <AuthShell mode="login">
        <div className="flex flex-col items-start py-6">
          <span className="grid size-14 place-items-center rounded-2xl bg-mint text-ink">
            <MailCheck className="size-6" aria-hidden="true" />
          </span>
          <h1 className="mt-6 text-3xl font-bold tracking-[-0.03em] text-ink">Password updated.</h1>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-ink/60">Your password has been changed. Sign in with your new password.</p>
          <Link to="/login" className="mt-8 inline-flex h-12 items-center gap-2 rounded-xl bg-ink px-6 font-semibold text-cream hover:bg-emerald">
            Go to sign in <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell mode="login">
      <p className="font-mono text-[11px] tracking-[0.22em] text-ink/45 uppercase">Account recovery</p>
      <h1 className="mt-2 text-3xl font-bold tracking-[-0.03em] text-ink md:text-4xl">Reset your password.</h1>
      <p className="mt-2 text-sm text-ink/55">
        {status.stage === "email" && "We will email you a one-time verification code."}
        {status.stage === "otp" && `Enter the six-digit code sent to ${form.email}.`}
        {status.stage === "password" && "Choose a new password for your account."}
      </p>

      <form onSubmit={onSubmit} noValidate className="mt-8 space-y-5">
        {status.stage === "email" && (
          <Field label="Email" type="email" autoComplete="email" placeholder="you@example.com" value={form.email} onChange={set("email")} error={errors.email} />
        )}
        {status.stage === "otp" && (
          <Field label="Verification code" inputMode="numeric" autoComplete="one-time-code" placeholder="Six-digit code" value={form.otp} onChange={set("otp")} error={errors.otp} />
        )}
        {status.stage === "password" && (
          <>
            <Field label="New password" type="password" autoComplete="new-password" placeholder="At least 8 characters" value={form.password} onChange={set("password")} error={errors.password} />
            <Field label="Confirm new password" type="password" autoComplete="new-password" placeholder="Re-enter your password" value={form.confirm} onChange={set("confirm")} error={errors.confirm} />
          </>
        )}

        {status.message && (
          <p role="status" className="rounded-xl border border-amber/50 bg-amber/10 px-4 py-3 text-sm text-ink/80">
            {status.message}
          </p>
        )}

        <button type="submit" disabled={status.loading} className="group flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-ink font-semibold text-cream transition-colors hover:bg-emerald disabled:opacity-60">
          {status.loading ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : (
            <>
              {status.stage === "email" ? "Send reset code" : status.stage === "otp" ? "Verify code" : "Update password"}
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </>
          )}
        </button>

        {status.stage === "otp" && (
          <button type="button" onClick={resendCode} disabled={status.loading} className="w-full text-center text-sm font-semibold text-ink hover:text-emerald disabled:opacity-60">
            Resend code
          </button>
        )}
        <p className="text-center text-sm text-ink/55">
          Remember your password? <Link to="/login" className="font-semibold text-ink hover:text-emerald">Sign in</Link>
        </p>
      </form>
    </AuthShell>
  );
}
