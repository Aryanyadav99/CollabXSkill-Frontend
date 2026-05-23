import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Inbox, X } from "lucide-react";
import api from "../api/axios";
import AvatarImage from "../components/AvatarImage";
import { getApiErrorMessage } from "../utils/apiError";
import { normalizeToArray } from "../utils/normalizeList";
import { toProperCase } from "../utils/formatDisplayName";
import { getChatIdentity, getRequestActionUserId } from "../utils/ids";

const TABS = [
  { key: "received", label: "Received" },
  { key: "sent", label: "Sent" },
  { key: "matches", label: "Matches" },
];

const pickFirstValue = (item, keys) => {
  if (!item || typeof item !== "object") return "";
  for (const key of keys) {
    const value = key.split(".").reduce((acc, part) => acc?.[part], item);
    if (value != null && String(value).trim()) return String(value);
  }
  return "";
};

const pickFirstId = (item, keys) => {
  const value = pickFirstValue(item, keys);
  return value ? String(value) : "";
};

const getActionType = (item) => String(pickFirstValue(item, ["actionType", "type", "kind"]) || "COLLAB").toUpperCase();
const getActionLabel = (item) => getActionType(item).replace(/_/g, " ");
const getMessage = (item) => pickFirstValue(item, ["message", "note", "text"]);
const isMeaningfulText = (value) => Boolean(value && String(value).trim());

const getProfile = (item) => item?.profile || item?.fromUser || item?.toUser || item?.user || null;
const getProfileName = (item) => {
  const profile = getProfile(item);
  return (
    toProperCase(
      profile?.name || profile?.fullName || profile?.displayName || profile?.username ||
        pickFirstValue(item, ["fromUserName", "toUserName", "displayName", "fullName", "name", "username"])
    ) || "—"
  );
};
const getProfileId = (item, kind) => {
  const fallbackKeys = {
    received: ["fromUser.userId", "fromUserId", "senderId", "userId", "userid"],
    sent: ["toUser.userId", "toUserId", "receiverId", "userId", "userid"],
    matches: ["userId", "userid", "matchUserId", "otherUserId", "matchedUserId", "toUserId", "fromUserId"],
  };
  return pickFirstId(item, fallbackKeys[kind] || []);
};
const getActionUserId = (item, kind) => getRequestActionUserId(item, kind);

const Requests = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [received, setReceived] = useState([]);
  const [sent, setSent] = useState([]);
  const [matches, setMatches] = useState([]);
  const [actionLoadingId, setActionLoadingId] = useState("");
  const [activeTab, setActiveTab] = useState("received");
  const [selectedProfile, setSelectedProfile] = useState(null);

  const loadData = async () => {
    try {
      setError("");
      setLoading(true);
      const [receivedRes, sentRes, matchesRes] = await Promise.all([
        api.get("/api/user-actions/received"),
        api.get("/api/user-actions/sent"),
        api.get("/api/user-actions/matches"),
      ]);
      setReceived(normalizeToArray(receivedRes.data));
      setSent(normalizeToArray(sentRes.data));
      setMatches(normalizeToArray(matchesRes.data));
    } catch (err) {
      setError(getApiErrorMessage(err, "Could not load request overview."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const receivedCount = received.length;
  const sentCollabs = useMemo(() => sent.filter((item) => getActionType(item) === "COLLAB"), [sent]);
  const sentSuper = useMemo(() => sent.filter((item) => getActionType(item) === "SUPER_COLLAB"), [sent]);

  const acceptRequest = async (fromUserId) => {
    if (!fromUserId) return;
    setActionLoadingId(fromUserId);
    try {
      await api.post(`/api/user-actions/${encodeURIComponent(fromUserId)}/accept`);
      await loadData();
    } catch (err) {
      setError(getApiErrorMessage(err, "Could not accept request."));
    } finally {
      setActionLoadingId("");
    }
  };

  const rejectRequest = async (fromUserId) => {
    if (!fromUserId) return;
    setActionLoadingId(fromUserId);
    try {
      await api.post(`/api/user-actions/${encodeURIComponent(fromUserId)}/reject`);
      await loadData();
    } catch (err) {
      setError(getApiErrorMessage(err, "Could not reject request."));
    } finally {
      setActionLoadingId("");
    }
  };

  const tabCounts = {
    received: receivedCount,
    sent: sent.length,
    matches: matches.length,
  };

  const renderReceived = () => (
    <div className="grid gap-4">
      {received.length ? (
        received.map((item, index) => {
          const fromUserId = getActionUserId(item, "received");
          const busy = Boolean(actionLoadingId && actionLoadingId === fromUserId);
          const message = getMessage(item);
          const profile = getProfile(item);
          return (
            <div key={fromUserId || `received-${index}`} className="rounded-[1.5rem] border border-slate-200 bg-white p-4 shadow-[0_10px_30px_rgba(15,23,42,0.04)] cursor-pointer transition hover:shadow-[0_15px_40px_rgba(15,23,42,0.08)]">
              <div className="flex items-start justify-between gap-3 cursor-pointer" onClick={() => setSelectedProfile(profile)}>
                <div className="flex min-w-0 gap-3">
                  <AvatarImage entity={profile} name={getProfileName(item)} className="h-14 w-14 flex-shrink-0 rounded-[0.75rem] border border-slate-200 object-cover" />
                  <div className="min-w-0">
                    <p className="text-xs uppercase tracking-[0.25em] text-slate-400">{getActionLabel(item)}</p>
                    <h3 className="mt-1 truncate text-lg font-semibold text-slate-900">{getProfileName(item)}</h3>
                    <p className="mt-1 text-xs text-slate-400">Click to view profile</p>
                  </div>
                </div>
                <span className="flex-shrink-0 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">New</span>
              </div>

              {isMeaningfulText(message) && <p className="mt-3 text-sm leading-6 text-slate-500">{message}</p>}

              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={!fromUserId || busy}
                  onClick={(e) => { e.stopPropagation(); acceptRequest(fromUserId); }}
                  className="inline-flex items-center justify-center rounded-full bg-[#6d28d9] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#5b21b6] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Accept
                </button>
                <button
                  type="button"
                  disabled={!fromUserId || busy}
                  onClick={(e) => { e.stopPropagation(); rejectRequest(fromUserId); }}
                  className="inline-flex items-center justify-center rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Reject
                </button>
                {!fromUserId && (
                  <span className="self-center text-xs text-amber-600">Sender id missing in response.</span>
                )}
              </div>
            </div>
          );
        })
      ) : (
        <EmptyState text="No incoming requests right now." />
      )}
    </div>
  );

  const renderSent = () => (
    <div className="grid gap-4">
      {sent.length ? (
        sent.map((item, index) => {
          const actionType = getActionType(item);
          const id = getProfileId(item, "sent");
          const isSuper = actionType === "SUPER_COLLAB";
          const message = getMessage(item);
          const profile = getProfile(item);
          return (
            <div
              key={id || `sent-${index}`}
              className={`rounded-[1.5rem] border p-4 shadow-[0_10px_30px_rgba(15,23,42,0.04)] cursor-pointer transition hover:shadow-[0_15px_40px_rgba(15,23,42,0.08)] ${
                isSuper
                  ? "border-emerald-200 bg-gradient-to-br from-emerald-50 via-cyan-50 to-white"
                  : "border-slate-200 bg-white"
              }`}
              onClick={() => setSelectedProfile(profile)}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 gap-3">
                  <AvatarImage entity={profile} name={getProfileName(item)} className="h-14 w-14 flex-shrink-0 rounded-[0.75rem] border border-slate-200 object-cover" />
                  <div className="min-w-0">
                    <p className="text-xs uppercase tracking-[0.25em] text-slate-400">{getActionLabel(item)}</p>
                    <h3 className="mt-1 truncate text-lg font-semibold text-slate-900">{getProfileName(item)}</h3>
                  </div>
                </div>
                <span className={`flex-shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${isSuper ? "bg-emerald-100 text-emerald-700" : "bg-[#efe8ff] text-[#6d28d9]"}`}>
                  {isSuper ? "Super sent" : "Sent"}
                </span>
              </div>
              {isSuper ? (
                isMeaningfulText(message) && <p className="mt-3 text-sm leading-6 text-slate-600">{message}</p>
              ) : (
                <p className="mt-3 text-sm text-slate-500">Collab request sent.</p>
              )}
            </div>
          );
        })
      ) : (
        <EmptyState text="You have not sent any requests yet." />
      )}
    </div>
  );

  const renderMatches = () => (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {matches.length ? (
        matches.map((match, index) => {
          const { peerUserId, peerProfileId } = getChatIdentity(match);
          const profile = getProfile(match);
          return (
            <div
              key={peerUserId || `match-${index}`}
              className="rounded-[1.5rem] border border-slate-200 bg-white p-4 shadow-[0_10px_30px_rgba(15,23,42,0.04)] transition hover:shadow-[0_15px_40px_rgba(15,23,42,0.08)] cursor-pointer"
              onClick={() => setSelectedProfile(profile)}
            >
              <div className="flex flex-col items-center text-center">
                <AvatarImage entity={profile} name={getProfileName(match)} className="h-16 w-16 rounded-[1rem] border-2 border-[#6d28d9] object-cover shadow-md" />
                <p className="mt-3 text-xs uppercase tracking-[0.25em] text-slate-400">Matched developer</p>
                <h3 className="mt-1 text-lg font-semibold text-slate-900">{getProfileName(match)}</h3>
                <p className="mt-1.5 text-sm font-medium text-[#6d28d9]">{match?.profile?.primaryDomain || match?.primaryDomain || "Developer"}</p>
              </div>
              <button
                type="button"
                disabled={!peerUserId}
                onClick={(e) => { e.stopPropagation(); if (peerUserId) { navigate(`/chat/${peerUserId}`, { state: { peerUserId, peerProfileId, peerName: getProfileName(match), peerProfile: profile } }); } }}
                className="mt-4 w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#6d28d9] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#5b21b6] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Chat now
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          );
        })
      ) : (
        <div className="rounded-[1.5rem] border border-dashed border-slate-200 bg-white p-5 text-sm text-slate-500 sm:col-span-2 xl:col-span-3">
          No matches yet. Keep sending collabs.
        </div>
      )}
    </div>
  );

  const ProfileModal = ({ profile, onClose }) => {
    if (!profile) return null;
    const profileName = toProperCase(profile?.name);
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 px-4 backdrop-blur-md transition-opacity duration-200">
        <div className="w-full max-w-lg rounded-[2.5rem] border border-slate-200 bg-gradient-to-br from-white via-slate-50 to-white p-0 shadow-[0_50px_150px_rgba(15,23,42,0.2)] overflow-hidden animate-in fade-in zoom-in-95 duration-300">
          {/* Header with gradient background */}
          <div className="relative h-32 bg-gradient-to-r from-[#6d28d9] via-[#7c3aed] to-[#a855f7] p-6">
            <button
              type="button"
              onClick={onClose}
              className="absolute top-4 right-4 grid h-10 w-10 place-items-center rounded-full bg-white/20 text-white transition hover:bg-white/30 backdrop-blur-sm"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="flex items-end gap-4 h-full">
              <div className="flex-shrink-0">
                <AvatarImage entity={profile} name={profileName} className="h-24 w-24 rounded-[1.5rem] border-4 border-white object-cover shadow-lg" textClassName="text-2xl font-bold text-white" />
              </div>
              <div className="flex-1 min-w-0 pb-2">
                <h2 className="text-2xl font-black text-white truncate">{profileName}</h2>
                <p className="mt-1 text-sm text-white/80 truncate">{profile?.primaryDomain || "Developer"}</p>
              </div>
            </div>
          </div>

          {/* Content section */}
          <div className="p-6 space-y-5">
            {/* Bio */}
            {profile?.bio && (
              <div className="rounded-[1.25rem] bg-slate-50 border border-slate-100 p-4">
                <p className="text-xs uppercase tracking-[0.25em] font-semibold text-slate-500">About</p>
                <p className="mt-2 text-sm leading-6 text-slate-700">{profile.bio}</p>
              </div>
            )}

            {/* Domain & Level */}
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-[1.25rem] bg-emerald-50 border border-emerald-100 p-3">
                <p className="text-xs uppercase tracking-[0.2em] font-semibold text-emerald-700">Domain</p>
                <p className="mt-1 text-sm font-semibold text-emerald-900">{profile?.primaryDomain || "—"}</p>
              </div>
              <div className="rounded-[1.25rem] bg-blue-50 border border-blue-100 p-3">
                <p className="text-xs uppercase tracking-[0.2em] font-semibold text-blue-700">Level</p>
                <p className="mt-1 text-sm font-semibold text-blue-900">{profile?.experienceLevel || "—"}</p>
              </div>
            </div>

            {/* Tech Stack */}
            {profile?.techStack && profile.techStack.length > 0 && (
              <div>
                <p className="text-xs uppercase tracking-[0.25em] font-semibold text-slate-500 mb-2">Tech Stack</p>
                <div className="flex flex-wrap gap-2">
                  {profile.techStack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full border border-violet-300 bg-gradient-to-r from-violet-50 to-purple-50 px-3 py-1.5 text-xs font-semibold text-violet-700 shadow-sm hover:shadow-md transition"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Social Links */}
            <div className="space-y-2">
              {profile?.githubUrl && (
                <a
                  href={profile.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="block rounded-[1.25rem] bg-slate-900/5 border border-slate-200 p-3 text-sm font-medium text-slate-700 transition hover:bg-slate-900/10 hover:border-slate-300"
                >
                  🔗 GitHub Profile
                </a>
              )}
              {profile?.linkedinUrl && (
                <a
                  href={profile.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="block rounded-[1.25rem] bg-blue-50 border border-blue-200 p-3 text-sm font-medium text-blue-700 transition hover:bg-blue-100 hover:border-blue-300"
                >
                  💼 LinkedIn Profile
                </a>
              )}
            </div>
          </div>

          {/* Close button */}
          <div className="border-t border-slate-100 px-6 py-4 bg-slate-50">
            <button
              type="button"
              onClick={onClose}
              className="w-full rounded-full bg-gradient-to-r from-[#6d28d9] to-[#7c3aed] py-3 text-sm font-bold text-white transition hover:shadow-lg hover:from-[#5b21b6] hover:to-[#6d28d9] active:scale-95"
            >
              Close Profile
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 md:px-6 lg:py-10">
      <div className="mb-8 rounded-[2rem] border border-slate-200 bg-white/85 p-6 shadow-[0_18px_60px_rgba(15,23,42,0.08)] backdrop-blur">
        <div className="inline-flex items-center gap-2 rounded-full border border-violet-100 bg-violet-50 px-4 py-2 text-xs font-semibold uppercase tracking-[0.28em] text-violet-600">
          <Inbox className="h-4 w-4" />
          Requests
        </div>
        <div className="mt-4 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-3xl font-black tracking-tight text-slate-900 md:text-4xl">Request match board.</h1>
            <p className="mt-2 max-w-2xl text-sm leading-7 text-slate-500 md:text-base">
              Check sent collabs, super collabs, incoming requests, and your matches in one place.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-2 sm:min-w-[360px]">
            <StatCard label="Received" value={receivedCount} tone="emerald" />
            <StatCard label="Collabs" value={sentCollabs.length} tone="violet" />
            <StatCard label="Super" value={sentSuper.length} tone="slate" />
          </div>
        </div>
      </div>

      {loading && <p className="text-slate-500">Loading request board...</p>}
      {error && <p className="mb-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}

      <div className="rounded-[2rem] border border-[#e6ddff] bg-[#fbf8ff] p-3 shadow-[0_18px_60px_rgba(109,40,217,0.06)]">
        <div className="grid gap-2 sm:grid-cols-3">
          {TABS.map((tab) => {
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`rounded-[1.25rem] px-4 py-3 text-left transition ${
                  active ? "bg-[#6d28d9] text-white shadow-[0_10px_25px_rgba(109,40,217,0.18)]" : "bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-semibold">{tab.label}</span>
                  <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${active ? "bg-white/15 text-white" : "bg-slate-100 text-slate-600"}`}>
                    {tabCounts[tab.key]}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-5 p-2">
          {activeTab === "received" && renderReceived()}
          {activeTab === "sent" && renderSent()}
          {activeTab === "matches" && renderMatches()}
        </div>
      </div>

      <ProfileModal profile={selectedProfile} onClose={() => setSelectedProfile(null)} />
    </div>
  );
};

const StatCard = ({ label, value, tone }) => {
  const tones = {
    emerald: "border-emerald-200 bg-emerald-50 text-emerald-700",
    violet: "border-violet-200 bg-violet-50 text-violet-700",
    slate: "border-slate-200 bg-slate-50 text-slate-700",
  };

  return (
    <div className={`rounded-[1.35rem] border p-3 ${tones[tone]}`}>
      <p className="text-[0.65rem] uppercase tracking-[0.24em] opacity-80">{label}</p>
      <p className="mt-1 text-2xl font-black text-slate-900">{value}</p>
    </div>
  );
};

const EmptyState = ({ text }) => (
  <div className="rounded-[1.5rem] border border-dashed border-slate-200 bg-white p-5 text-sm text-slate-500">{text}</div>
);

export default Requests;

