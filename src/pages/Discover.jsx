import { useEffect, useState } from "react";
import { Heart, SkipForward, Sparkles } from "lucide-react";
import api from "../api/axios";
import DevCard from "../components/DevCard";
import SuperCollabModal from "../components/SuperCollabModal";
import { getEntityUserId } from "../utils/ids";
import { getApiErrorMessage } from "../utils/apiError";
import { normalizeToArray } from "../utils/normalizeList";

const Discover = () => {
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [superOpen, setSuperOpen] = useState(false);
  const [superLoading, setSuperLoading] = useState(false);
  const [sentActions, setSentActions] = useState([]);
  const [statsLoading, setStatsLoading] = useState(true);

  const activeProfile = profiles[0];
  const targetId = getEntityUserId(activeProfile);

  const fetchRecommendations = async () => {
    try {
      setError("");
      setLoading(true);
      const response = await api.get("/api/userProfiles/explore");
      setProfiles(normalizeToArray(response.data));
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to fetch recommendations."));
    } finally {
      setLoading(false);
    }
  };

  const fetchSentActions = async () => {
    try {
      setStatsLoading(true);
      const response = await api.get("/api/user-actions/sent");
      setSentActions(normalizeToArray(response.data));
    } catch {
      setSentActions([]);
    } finally {
      setStatsLoading(false);
    }
  };

  useEffect(() => {
    fetchRecommendations();
    fetchSentActions();
  }, []);

  const sendAction = async (actionType, message) => {
    if (!targetId) {
      setError("This card has no user id (userId/id). Check API payload.");
      return false;
    }
    try {
      await api.post(`/api/user-actions/${encodeURIComponent(targetId)}`, null, {
        params: {
          actionType,
          ...(message?.trim() ? { message: message.trim() } : {}),
        },
      });
      setProfiles((prev) => prev.slice(1));
      void fetchSentActions();
      setError("");
      return true;
    } catch (err) {
      setError(getApiErrorMessage(err, "Action failed."));
      return false;
    }
  };

  const countActionType = (actionType) =>
    sentActions.filter((item) => String(item?.actionType || item?.type || item?.action || "").toUpperCase() === actionType).length;

  const sentCount = sentActions.length;
  const superSentCount = countActionType("SUPER_COLLAB");
  const collabSentCount = countActionType("COLLAB");
  const formatCount = (value) => (statsLoading ? "…" : value);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 md:px-6 lg:py-10">
      <div className="mb-8 flex flex-col gap-6 rounded-[2rem] border border-transparent bg-[#f6f0ff] p-6 shadow-[0_28px_90px_rgba(109,40,217,0.06)] backdrop-blur md:flex-row md:items-center md:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-violet-100 bg-violet-50 px-4 py-2 text-xs font-semibold uppercase tracking-[0.28em] text-violet-600">
            <Sparkles className="h-4 w-4" />
            Discover
          </div>
          <h1 className="mt-4 text-3xl font-black tracking-tight text-slate-900 md:text-4xl">Workspaces around you.</h1>
          <p className="mt-2 max-w-2xl text-sm leading-7 text-slate-500 md:text-base">
            Browse beautiful developer cards, then send a collab or a super collab.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-3 md:min-w-[420px]">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
            <p className="text-xs uppercase tracking-[0.25em] text-slate-400">Recommended</p>
            <p className="mt-1 text-xl font-bold text-slate-900">{formatCount(profiles.length)}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
            <p className="text-xs uppercase tracking-[0.25em] text-slate-400">Sent</p>
            <p className="mt-1 text-xl font-bold text-slate-900">{formatCount(sentCount)}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
            <p className="text-xs uppercase tracking-[0.25em] text-slate-400">Super sent</p>
            <p className="mt-1 text-xl font-bold text-slate-900">{formatCount(superSentCount)}</p>
          </div>
        </div>
      </div>

      {loading && <p className="text-slate-500">Loading recommendations...</p>}
      {error && <p className="mb-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}

      {!loading && activeProfile && !targetId && (
        <p className="mb-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">
          Recommendation payload is missing userId/id — fix backend JSON or mapping.
        </p>
      )}

      {!loading && activeProfile && (
        <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="">
            <div className="rounded-[2rem] border-2 border-[#eadcff] bg-[#fbf8ff]/78 p-6 shadow-[0_30px_120px_rgba(109,40,217,0.12)] backdrop-blur">
              <DevCard profile={activeProfile} />
            </div>
          </div>
          <div className="space-y-4">
            <div className="rounded-[2rem] border border-[#e6ddff] bg-[#fbf8ff] p-6 shadow-[0_18px_60px_rgba(109,40,217,0.06)] backdrop-blur">
              <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Quick actions</p>
              <h3 className="mt-2 text-2xl font-bold text-slate-900">Decide fast.</h3>
              <p className="mt-2 text-sm leading-7 text-slate-500">Keep the flow clean and move to the next card with one tap.</p>
            </div>

            <div className="grid gap-3">
              <button
                type="button"
                disabled={!targetId}
                onClick={() => sendAction("SKIP")}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-3.5 font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-40"
              >
                <SkipForward className="h-4 w-4" />
                Skip
              </button>
              <button
                type="button"
                disabled={!targetId}
                onClick={() => sendAction("COLLAB")}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#6d28d9] px-5 py-3.5 font-semibold text-white shadow-[0_12px_30px_rgba(109,40,217,0.22)] transition hover:bg-[#5b21b6] disabled:opacity-40"
              >
                <Heart className="h-4 w-4" />
                Collab
              </button>
              <button
                type="button"
                disabled={!targetId}
                onClick={() => setSuperOpen(true)}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-violet-200 bg-violet-50 px-5 py-3.5 font-semibold text-violet-700 transition hover:bg-violet-100 disabled:opacity-50"
              >
                <Sparkles className="h-4 w-4" />
                Super collab
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-[1.5rem] border border-slate-200 bg-white p-4">
                <p className="text-xs uppercase tracking-[0.25em] text-slate-400">Collabs sent</p>
                <p className="mt-1 text-2xl font-bold text-slate-900">{formatCount(collabSentCount)}</p>
              </div>
              <div className="rounded-[1.5rem] border border-slate-200 bg-white p-4">
                <p className="text-xs uppercase tracking-[0.25em] text-slate-400">Super sent</p>
                <p className="mt-1 text-2xl font-bold text-slate-900">{formatCount(superSentCount)}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {!loading && !activeProfile && (
        <div className="rounded-[2rem] border border-slate-200 bg-white p-8 text-center text-slate-500 shadow-[0_18px_60px_rgba(15,23,42,0.08)]">
          No more profiles right now.
        </div>
      )}

      <SuperCollabModal
        isOpen={superOpen}
        onClose={() => setSuperOpen(false)}
        remaining={superSentCount}
        isSubmitting={superLoading}
        onSubmit={async (message) => {
          setSuperLoading(true);
          const ok = await sendAction("SUPER_COLLAB", message);
          setSuperLoading(false);
          if (ok) setSuperOpen(false);
          return ok;
        }}
      />
    </div>
  );
};

export default Discover;
