import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { BadgeCheck, RefreshCcw, UserRound } from "lucide-react";
import { getProfileByUserId } from "../api/userProfile";
import { useAuth } from "../context/AuthContext";
import { getApiErrorMessage } from "../utils/apiError";
import { toProperCase } from "../utils/formatDisplayName";
import AvatarImage from "../components/AvatarImage";

const Profile = () => {
  const { user } = useAuth();
  const userId = user?.id || user?.userId;
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const userDisplayName = toProperCase(profile?.name || user?.name || user?.username) || "—";
  const profileDisplayName = toProperCase(profile?.name || user?.name || user?.username) || "—";

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!userId) {
        if (!cancelled) setLoading(false);
        return;
      }
      const p = await getProfileByUserId(userId);
      if (!cancelled) {
        setProfile(p);
        setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [userId]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 md:px-6 lg:py-10">
      <div className="mb-6 flex items-center justify-between rounded-[2rem] border border-slate-200 bg-white/85 p-6 shadow-[0_18px_60px_rgba(15,23,42,0.08)] backdrop-blur">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-violet-100 bg-violet-50 px-4 py-2 text-xs font-semibold uppercase tracking-[0.28em] text-violet-600">
            <UserRound className="h-4 w-4" />
            Account
          </div>
          <h1 className="mt-4 text-3xl font-black tracking-tight text-slate-900 md:text-4xl">Your profile.</h1>
          <p className="mt-2 text-sm leading-7 text-slate-500">Account and developer profile from your local API.</p>
        </div>
        <div className="hidden rounded-[1.5rem] border border-slate-200 bg-slate-50 px-5 py-4 md:block">
          <p className="text-xs uppercase tracking-[0.25em] text-slate-400">Current user</p>
          <p className="mt-1 text-sm font-semibold text-slate-900">{userDisplayName}</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="rounded-[2rem] border-2 border-[#eadcff] bg-[#fbf8ff]/78 p-6 shadow-[0_30px_120px_rgba(109,40,217,0.12)]">
          <div className="flex items-center gap-4">
            <AvatarImage
              entity={profile || user}
              name={profileDisplayName}
              gender={profile?.gender || user?.gender}
              className="h-28 w-28 rounded-[1.5rem] border border-slate-200 object-cover"
              textClassName="text-2xl font-bold text-violet-600"
            />
            <div className="min-w-0">
              <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Developer identity</p>
              <h2 className="mt-1 text-3xl font-bold text-slate-900">{profileDisplayName}</h2>
              <p className="mt-2 text-sm text-slate-500">{profile?.bio || "No bio added yet."}</p>
            </div>
          </div>

          {loading && <p className="mt-6 text-slate-500">Loading…</p>}
          {error && <p className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}

          {!loading && profile && (
            <div className="mt-6 space-y-3">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <dt className="text-xs uppercase tracking-[0.25em] text-slate-400">Domain / level</dt>
                <dd className="mt-1 text-sm font-semibold text-slate-900">{profile.primaryDomain || "—"} · {profile.experienceLevel || "—"}</dd>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <dt className="text-xs uppercase tracking-[0.25em] text-slate-400">Tech stack</dt>
                <dd className="mt-2 flex flex-wrap gap-2">
                  {(profile.techStack || []).length ? profile.techStack.map((t) => <span key={t} className="rounded-full border border-violet-200 bg-violet-50 px-3 py-1 text-xs font-medium text-violet-700">{t}</span>) : <span className="text-sm text-slate-500">—</span>}
                </dd>
              </div>
            </div>
          )}
        </div>

        <div className="rounded-[2rem] border border-[#e6ddff] bg-[#fbf8ff] p-6 shadow-[0_18px_60px_rgba(109,40,217,0.06)]">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:col-span-2">
              <p className="text-xs uppercase tracking-[0.25em] text-slate-400">Display name</p>
              <p className="mt-2 text-sm font-semibold text-slate-900">{userDisplayName}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-[#fbf8ff] p-4 sm:col-span-2">
              <BadgeCheck className="h-5 w-5 text-violet-500" />
              <p className="mt-3 text-sm font-semibold text-slate-900">Need to update the profile?</p>
              <p className="mt-1 text-sm text-slate-500">Use the setup screen to edit or recreate the profile and save it again.</p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/profile/setup" className="inline-flex items-center justify-center rounded-full bg-[#6d28d9] px-5 py-3 text-sm font-semibold text-white shadow-[0_12px_30px_rgba(109,40,217,0.22)] transition hover:bg-[#5b21b6]">Edit / recreate profile</Link>
            <button type="button" onClick={async () => { setError(""); setLoading(true); try { const p = await getProfileByUserId(userId); setProfile(p); } catch (err) { setError(getApiErrorMessage(err, "Refresh failed.")); } finally { setLoading(false); } }} className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">
              <RefreshCcw className="h-4 w-4" />
              Refresh
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
