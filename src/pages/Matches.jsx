import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Users } from "lucide-react";
import api from "../api/axios";
import { getChatIdentity } from "../utils/ids";
import { getApiErrorMessage } from "../utils/apiError";
import { normalizeToArray } from "../utils/normalizeList";
import { toProperCase } from "../utils/formatDisplayName";

const Matches = () => {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const loadMatches = async () => {
      try {
        const response = await api.get("/api/user-actions/matches");
        setMatches(normalizeToArray(response.data));
      } catch (err) {
        setError(getApiErrorMessage(err, "Could not load matches."));
      } finally {
        setLoading(false);
      }
    };

    loadMatches();
  }, []);

  const openChat = (match) => {
    const { peerUserId, peerProfileId } = getChatIdentity(match);
    if (!peerUserId) return;

    navigate(`/chat/${peerUserId}`, {
      state: {
        peerUserId,
        peerProfileId,
        peerName: toProperCase(match?.name) || "Developer",
        peerProfile: match?.profile || null,
      },
    });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 md:px-6 lg:py-10">
      <div className="mb-8 rounded-[2rem] border border-slate-200 bg-white/85 p-6 shadow-[0_18px_60px_rgba(15,23,42,0.08)] backdrop-blur">
        <div className="inline-flex items-center gap-2 rounded-full border border-violet-100 bg-violet-50 px-4 py-2 text-xs font-semibold uppercase tracking-[0.28em] text-violet-600">
          <Users className="h-4 w-4" />
          Matches
        </div>
        <h1 className="mt-4 text-3xl font-black tracking-tight text-slate-900 md:text-4xl">Your matches.</h1>
        <p className="mt-2 max-w-2xl text-sm leading-7 text-slate-500 md:text-base">
          People who matched with your vibe. Start a chat or continue exploring.
        </p>
      </div>

      {loading && <p className="text-slate-500">Loading matches...</p>}
      {error && <p className="mb-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {(Array.isArray(matches) ? matches : []).map((match, index) => {
          const { peerUserId } = getChatIdentity(match);
          const matchDisplayName = toProperCase(match.name) || "Developer";
          return (
            <div key={peerUserId || `match-${index}`} className="rounded-[2rem] border border-[#e6ddff] bg-[#fbf8ff] p-5 shadow-[0_20px_80px_rgba(109,40,217,0.06)]">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs uppercase tracking-[0.25em] text-slate-400">Match</p>
                  <h3 className="mt-1 text-xl font-bold text-slate-900">{matchDisplayName}</h3>
                </div>
                <div className="rounded-full bg-[#efe8ff] px-3 py-1 text-xs font-semibold text-[#6d28d9]">
                  {match.experienceLevel || "UNKNOWN"}
                </div>
              </div>
              <p className="mt-2 text-sm text-slate-500">{match.primaryDomain || "UNSPECIFIED"}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {(match.techStack || []).map((tech) => (
                  <span key={tech} className="rounded-full border border-violet-200 bg-violet-50 px-3 py-1 text-xs font-medium text-violet-700">
                    {tech}
                  </span>
                ))}
              </div>
              <button
                type="button"
                disabled={!peerUserId}
                onClick={() => openChat(match)}
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#6d28d9] px-4 py-3 text-sm font-semibold text-white shadow-[0_12px_30px_rgba(109,40,217,0.22)] transition hover:bg-[#5b21b6] disabled:opacity-40"
              >
                Start Chat
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </div>

      {!loading && !matches.length && !error && (
        <div className="mt-6 rounded-[2rem] border border-slate-200 bg-white p-8 text-center text-slate-500 shadow-[0_18px_60px_rgba(15,23,42,0.08)]">
          No matches yet. Keep exploring and sending collabs.
        </div>
      )}
    </div>
  );
};

export default Matches;
