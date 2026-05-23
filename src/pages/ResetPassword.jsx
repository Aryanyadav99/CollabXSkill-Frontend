import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, ShieldCheck, Sparkles } from "lucide-react";
import api from "../api/axios";
import { getApiErrorMessage } from "../utils/apiError";

const ResetPassword = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    email: "",
    otp: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const onSubmit = async (e) => {
    e.preventDefault();
    if (form.newPassword !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      await api.post("/api/users/reset-password", {
        email: form.email,
        otp: form.otp,
        newPassword: form.newPassword,
      });
      navigate("/login", { replace: true, state: { resetOk: true } });
    } catch (err) {
      setError(getApiErrorMessage(err, "Reset failed."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden px-4 py-10">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(139,92,246,0.12),_transparent_28%),radial-gradient(circle_at_bottom_left,_rgba(56,189,248,0.08),_transparent_24%)]" />
      <div className="relative mx-auto grid min-h-[calc(100vh-80px)] max-w-6xl items-center gap-8 lg:grid-cols-[0.95fr_1.05fr]">
        <section className="rounded-[2.25rem] border border-slate-200 bg-white/80 p-8 shadow-[0_24px_80px_rgba(15,23,42,0.08)] backdrop-blur-xl lg:p-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-sky-100 bg-sky-50 px-4 py-2 text-xs font-semibold uppercase tracking-[0.28em] text-sky-600">
            <ShieldCheck className="h-4 w-4" />
            Secure reset
          </div>
          <h1 className="mt-5 max-w-md text-4xl font-black tracking-tight text-slate-900 md:text-5xl">
            Set a new password and continue with confidence.
          </h1>
          <p className="mt-4 max-w-lg text-sm leading-7 text-slate-500 md:text-base">
            Use the OTP from your email to update your password and return to the
            app instantly.
          </p>

          <div className="mt-8 rounded-[1.75rem] border border-slate-200 bg-slate-50 p-5">
            <Sparkles className="h-5 w-5 text-violet-500" />
            <p className="mt-3 text-sm font-semibold text-slate-900">
              Smooth recovery
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Keep the flow clean and secure with the new light theme.
            </p>
          </div>
        </section>

        <form
          onSubmit={onSubmit}
          className="rounded-[2.25rem] border border-[#d6c9ff] bg-[#fbf8ff]/92 p-8 shadow-[0_24px_80px_rgba(109,40,217,0.08)] backdrop-blur-xl lg:p-10"
        >
          <h2 className="text-3xl font-bold text-slate-900">Reset password</h2>
          <p className="mt-2 text-sm text-slate-500">
            Enter the OTP from your email and choose a new password.
          </p>

          <div className="mt-8 space-y-4">
            <input
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-400"
              type="email"
              placeholder="Email"
              value={form.email}
              onChange={(e) =>
                setForm((p) => ({ ...p, email: e.target.value }))
              }
              required
            />
            <input
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-400"
              type="text"
              placeholder="OTP"
              value={form.otp}
              onChange={(e) => setForm((p) => ({ ...p, otp: e.target.value }))}
              required
            />
            <input
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-400"
              type="password"
              placeholder="New password"
              value={form.newPassword}
              onChange={(e) =>
                setForm((p) => ({ ...p, newPassword: e.target.value }))
              }
              required
            />
            <input
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-400"
              type="password"
              placeholder="Confirm new password"
              value={form.confirmPassword}
              onChange={(e) =>
                setForm((p) => ({ ...p, confirmPassword: e.target.value }))
              }
              required
            />
          </div>

          {error && (
            <p className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#6d28d9] px-5 py-3.5 font-semibold text-white shadow-[0_12px_28px_rgba(109,40,217,0.2)] transition hover:bg-[#5b21b6] disabled:opacity-50"
          >
            {loading ? "Updating..." : "Update password"}
            {!loading && <ArrowRight className="h-4 w-4" />}
          </button>

          <p className="mt-5 text-center text-sm text-slate-500">
            <Link
              to="/login"
              className="font-semibold text-violet-600 hover:text-violet-700"
            >
              Login
            </Link>
            {" · "}
            <Link
              to="/forgot-password"
              className="font-semibold text-violet-600 hover:text-violet-700"
            >
              Resend OTP
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default ResetPassword;
