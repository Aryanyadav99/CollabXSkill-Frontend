import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Sparkles, Users } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { getApiErrorMessage } from "../utils/apiError";

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await register(form);
      navigate("/verify", { state: { email: form.email } });
    } catch (err) {
      setError(getApiErrorMessage(err, "Registration failed."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden px-4 py-10">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(139,92,246,0.14),_transparent_28%),radial-gradient(circle_at_bottom_left,_rgba(56,189,248,0.1),_transparent_26%)]" />
      <div className="relative mx-auto grid min-h-[calc(100vh-80px)] max-w-6xl items-center gap-8 lg:grid-cols-[0.95fr_1.05fr]">
        <section className="rounded-[2.25rem] border border-slate-200 bg-white/80 p-8 shadow-[0_24px_80px_rgba(15,23,42,0.08)] backdrop-blur-xl lg:p-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-fuchsia-100 bg-fuchsia-50 px-4 py-2 text-xs font-semibold uppercase tracking-[0.28em] text-fuchsia-600">
            <Sparkles className="h-4 w-4" />
            Join the network
          </div>
          <h1 className="mt-5 max-w-md text-4xl font-black tracking-tight text-slate-900 md:text-5xl">
            Create an account and start matching with builders.
          </h1>
          <p className="mt-4 max-w-lg text-sm leading-7 text-slate-500 md:text-base">
            Register once, verify your email, and you’re one step closer to a
            polished collaboration flow.
          </p>

          <div className="mt-8 rounded-[1.75rem] border border-slate-200 bg-slate-50 p-5">
            <Users className="h-5 w-5 text-violet-500" />
            <p className="mt-3 text-sm font-semibold text-slate-900">
              Built for teams, not noise
            </p>
            <p className="mt-1 text-sm text-slate-500">
              A smoother onboarding keeps users focused on creating their profile.
            </p>
          </div>
        </section>

        <form
          onSubmit={onSubmit}
          className="rounded-[2.25rem] border border-[#d6c9ff] bg-[#fbf8ff]/92 p-8 shadow-[0_24px_80px_rgba(109,40,217,0.08)] backdrop-blur-xl lg:p-10"
        >
          <h2 className="text-3xl font-bold text-slate-900">Create account</h2>
          <p className="mt-2 text-sm text-slate-700">
            Join CollabXSkill developers.
          </p>

          <div className="mt-8 space-y-4">
            <input
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-400"
              type="email"
              placeholder="Email"
              value={form.email}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, email: e.target.value }))
              }
              required
            />
            <input
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-400"
              type="password"
              placeholder="Password"
              value={form.password}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, password: e.target.value }))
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
            {loading ? "Registering..." : "Register"}
            {!loading && <ArrowRight className="h-4 w-4" />}
          </button>

          <p className="mt-5 text-center text-sm text-slate-500">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-semibold text-violet-600 hover:text-violet-700"
            >
              Login
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default Register;
