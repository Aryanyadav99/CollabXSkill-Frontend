import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowRight, CircleUserRound, Sparkles } from "lucide-react";
import { getProfileByUserId } from "../api/userProfile";
import { useAuth } from "../context/AuthContext";
import { getApiErrorMessage } from "../utils/apiError";

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  useEffect(() => {
    if (location.state?.resetOk) {
      setInfo("Password updated. You can log in now.");
    }
  }, [location.state]);

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setInfo("");
    try {
      const userData = await login(form);
      const userId = userData?.id || userData?.userId;

      if (!userId) {
        setError("Failed to get user ID. Please try again.");
        setLoading(false);
        return;
      }

      const profile = await getProfileByUserId(userId);
      navigate(profile ? "/discover" : "/profile/setup", { replace: true });
    } catch (err) {
      setError(getApiErrorMessage(err, "Invalid credentials."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden px-4 py-10">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(139,92,246,0.14),_transparent_28%),radial-gradient(circle_at_bottom_right,_rgba(236,72,153,0.1),_transparent_24%)]" />
      <div className="relative mx-auto grid min-h-[calc(100vh-80px)] max-w-6xl items-center gap-8 lg:grid-cols-[0.95fr_1.05fr]">
        <section className="rounded-[2.25rem] border border-slate-200 bg-white/80 p-8 shadow-[0_24px_80px_rgba(15,23,42,0.08)] backdrop-blur-xl lg:p-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-violet-100 bg-violet-50 px-4 py-2 text-xs font-semibold uppercase tracking-[0.28em] text-violet-600">
            <Sparkles className="h-4 w-4" />
            Welcome back
          </div>
          <h1 className="mt-5 max-w-md text-4xl font-black tracking-tight text-slate-900 md:text-5xl">
            Login and jump straight into your matching workspace.
          </h1>
          <p className="mt-4 max-w-lg text-sm leading-7 text-slate-500 md:text-base">
            A smooth, premium flow for returning users. We’ll check your profile and route you directly to the right place.
          </p>

          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
              <CircleUserRound className="h-5 w-5 text-violet-500" />
              <p className="mt-3 text-sm font-semibold text-slate-900">Profile-aware routing</p>
              <p className="mt-1 text-sm text-slate-500">Direct to discover when profile exists.</p>
            </div>
            <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
              <Sparkles className="h-5 w-5 text-fuchsia-500" />
              <p className="mt-3 text-sm font-semibold text-slate-900">Polished onboarding</p>
              <p className="mt-1 text-sm text-slate-500">Create your profile once, then keep moving.</p>
            </div>
          </div>
        </section>

        <form onSubmit={onSubmit} className="rounded-[2.25rem] border border-[#d6c9ff] bg-[#fbf8ff]/92 p-8 shadow-[0_24px_80px_rgba(109,40,217,0.08)] backdrop-blur-xl lg:p-10">
          <h2 className="text-3xl font-bold text-slate-900">Welcome back</h2>
          <p className="mt-2 text-sm text-slate-500">Login to continue collaborating.</p>

          <div className="mt-8 space-y-4">
            <input
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-400"
              type="email"
              placeholder="Email"
              value={form.email}
              onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
              required
            />
            <input
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-400"
              type="password"
              placeholder="Password"
              value={form.password}
              onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))}
              required
            />
          </div>

          <div className="mt-4 text-right">
            <Link to="/forgot-password" className="text-sm font-semibold text-violet-600 hover:text-violet-700">
              Forgot password?
            </Link>
          </div>

          {info && <p className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{info}</p>}
          {error && <p className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#6d28d9] px-5 py-3.5 font-semibold text-white shadow-[0_12px_28px_rgba(109,40,217,0.2)] transition hover:bg-[#5b21b6] disabled:opacity-50"
          >
            {loading ? "Logging in..." : "Login"}
            {!loading && <ArrowRight className="h-4 w-4" />}
          </button>

          <p className="mt-5 text-center text-sm text-slate-500">
            New here?{" "}
            <Link to="/register" className="font-semibold text-violet-600 hover:text-violet-700">
              Create account
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default Login;
