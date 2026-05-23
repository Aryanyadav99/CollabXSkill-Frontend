import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, MailQuestion, Sparkles } from "lucide-react";
import api from "../api/axios";
import { getApiErrorMessage } from "../utils/apiError";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");
    try {
      await api.post("/api/users/forgot-password", { email });
      setMessage("If this email is registered, you will receive an OTP. Use it on the reset page.");
    } catch (err) {
      setError(getApiErrorMessage(err, "Could not send reset email."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden px-4 py-10">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(139,92,246,0.12),_transparent_28%),radial-gradient(circle_at_bottom_right,_rgba(236,72,153,0.08),_transparent_24%)]" />
      <div className="relative mx-auto grid min-h-[calc(100vh-80px)] max-w-6xl items-center gap-8 lg:grid-cols-[0.95fr_1.05fr]">
        <section className="rounded-[2.25rem] border border-slate-200 bg-white/80 p-8 shadow-[0_24px_80px_rgba(15,23,42,0.08)] backdrop-blur-xl lg:p-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-violet-100 bg-violet-50 px-4 py-2 text-xs font-semibold uppercase tracking-[0.28em] text-violet-600">
            <MailQuestion className="h-4 w-4" />
            Recovery flow
          </div>
          <h1 className="mt-5 max-w-md text-4xl font-black tracking-tight text-slate-900 md:text-5xl">
            Reset access without breaking your flow.
          </h1>
          <p className="mt-4 max-w-lg text-sm leading-7 text-slate-500 md:text-base">
            We’ll send an OTP to your email so you can reset your password securely.
          </p>

          <div className="mt-8 rounded-[1.75rem] border border-slate-200 bg-slate-50 p-5">
            <Sparkles className="h-5 w-5 text-fuchsia-500" />
            <p className="mt-3 text-sm font-semibold text-slate-900">Quick recovery</p>
            <p className="mt-1 text-sm text-slate-500">No extra distractions — just get back in quickly.</p>
          </div>
        </section>

        <form onSubmit={onSubmit} className="rounded-[2.25rem] border border-[#d6c9ff] bg-[#fbf8ff]/92 p-8 shadow-[0_24px_80px_rgba(109,40,217,0.08)] backdrop-blur-xl lg:p-10">
          <h2 className="text-3xl font-bold text-slate-900">Forgot password</h2>
          <p className="mt-2 text-sm text-slate-500">We will send an OTP to your email (check spam too).</p>

          <div className="mt-8 space-y-4">
            <input
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-400"
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          {error && <p className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}
          {message && <p className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{message}</p>}

          <button
            type="submit"
            disabled={loading}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#6d28d9] px-5 py-3.5 font-semibold text-white shadow-[0_12px_28px_rgba(109,40,217,0.2)] transition hover:bg-[#5b21b6] disabled:opacity-50"
          >
            {loading ? "Sending..." : "Send OTP"}
            {!loading && <ArrowRight className="h-4 w-4" />}
          </button>

          <p className="mt-5 text-center text-sm text-slate-500">
            <Link to="/login" className="font-semibold text-violet-600 hover:text-violet-700">
              Back to login
            </Link>
            {" · "}
            <Link to="/reset-password" className="font-semibold text-violet-600 hover:text-violet-700">
              Reset with OTP
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default ForgotPassword;
