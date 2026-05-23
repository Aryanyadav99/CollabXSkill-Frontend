import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../api/axios";
import { userHasProfile } from "../api/userProfile";
import { useAuth } from "../context/AuthContext";
import { getApiErrorMessage } from "../utils/apiError";

const Verify = () => {
  const { verifyOtp } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState(location.state?.email || "");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setInfo("");
    try {
      await verifyOtp({ email, otp });
      const hasProfile = await userHasProfile();
      navigate(hasProfile ? "/discover" : "/profile/setup", { replace: true });
    } catch (err) {
      setError(getApiErrorMessage(err, "OTP verification failed."));
    } finally {
      setLoading(false);
    }
  };

  const resendOtp = async () => {
    if (!email.trim()) {
      setError("Enter your email first.");
      return;
    }
    setResendLoading(true);
    setError("");
    setInfo("");
    try {
      await api.post("/api/users/resend-otp", { email });
      setInfo("OTP resent. Check your inbox.");
    } catch (err) {
      setError(getApiErrorMessage(err, "Could not resend OTP."));
    } finally {
      setResendLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-darkBg px-4">
      <form onSubmit={onSubmit} className="w-full max-w-md rounded-3xl bg-darkCard p-8 shadow-2xl">
        <h1 className="mb-2 text-3xl font-bold text-white">Verify OTP</h1>
        <p className="mb-6 text-sm text-slate-300">Enter OTP sent to your email.</p>
        <input
          className="mb-3 w-full rounded-xl border border-[#2d2d4a] bg-[#121226] px-4 py-3 text-white outline-none focus:border-brand"
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          className="mb-4 w-full rounded-xl border border-[#2d2d4a] bg-[#121226] px-4 py-3 text-white outline-none focus:border-brand"
          type="text"
          placeholder="OTP"
          value={otp}
          onChange={(e) => setOtp(e.target.value)}
          required
        />
        {info && <p className="mb-3 text-sm text-emerald-300">{info}</p>}
        {error && <p className="mb-3 text-sm text-rose-300">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-brand py-3 font-semibold text-white transition hover:brightness-110 disabled:opacity-50"
        >
          {loading ? "Verifying..." : "Verify"}
        </button>
        <button
          type="button"
          disabled={resendLoading}
          onClick={resendOtp}
          className="mt-3 w-full rounded-xl border border-[#3d3d5c] bg-transparent py-3 text-sm font-semibold text-indigo-200 hover:bg-[#22223a] disabled:opacity-50"
        >
          {resendLoading ? "Sending..." : "Resend OTP"}
        </button>
      </form>
    </div>
  );
};

export default Verify;
