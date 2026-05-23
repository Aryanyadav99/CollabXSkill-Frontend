import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CalendarDays, Camera, Sparkles, Tag } from "lucide-react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { getApiErrorMessage } from "../utils/apiError";

const GENDERS = ["MALE", "FEMALE", "OTHER"];
const DOMAINS = ["BACKEND", "FRONTEND", "FULLSTACK", "MOBILE", "DEVOPS", "DATA"];
const LEVELS = ["JUNIOR", "INTERMEDIATE", "SENIOR", "LEAD"];

const ProfileSetup = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const userId = user?.id || user?.userId;

  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [techInput, setTechInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState({
    name: "",
    dateOfBirth: "",
    bio: "",
    gender: "MALE",
    primaryDomain: "BACKEND",
    experienceLevel: "INTERMEDIATE",
    techStack: ["Spring", "Docker", "MySQL"],
    githubUrl: "",
    linkedinUrl: "",
  });

  useEffect(() => {
    if (!photo) {
      setPhotoPreview(null);
      return undefined;
    }
    const url = URL.createObjectURL(photo);
    setPhotoPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [photo]);

  const canSubmit = useMemo(() => Boolean(userId && form.name.trim() && form.dateOfBirth), [userId, form.name, form.dateOfBirth]);

  const addTech = () => {
    const t = techInput.trim();
    if (!t) return;
    setForm((p) => ({ ...p, techStack: [...new Set([...p.techStack, t])] }));
    setTechInput("");
  };

  const removeTech = (t) => {
    setForm((p) => ({ ...p, techStack: p.techStack.filter((x) => x !== t) }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    // STEP 1: Validate form data (8 checks)
    if (!userId) {
      setError("❌ User ID missing. Please log out and log in again.");
      return;
    }

    if (!form.name.trim()) {
      setError("❌ Name is required.");
      return;
    }

    if (!form.dateOfBirth) {
      setError("❌ Date of birth is required.");
      return;
    }

    if (form.techStack.length === 0) {
      setError("❌ Please add at least one technology to your tech stack.");
      return;
    }

    if (form.githubUrl && !isValidUrl(form.githubUrl)) {
      setError("❌ Invalid GitHub URL format.");
      return;
    }

    if (form.linkedinUrl && !isValidUrl(form.linkedinUrl)) {
      setError("❌ Invalid LinkedIn URL format.");
      return;
    }

    setLoading(true);

    try {
      // STEP 2: Prepare profile data
      const profilePayload = {
        name: form.name.trim(),
        dateOfBirth: form.dateOfBirth,
        bio: form.bio.trim(),
        gender: form.gender,
        primaryDomain: form.primaryDomain,
        experienceLevel: form.experienceLevel,
        techStack: form.techStack,
        githubUrl: form.githubUrl.trim() || null,
        linkedinUrl: form.linkedinUrl.trim() || null,
      };

      // STEP 3: Build FormData with profile JSON + photo
      const body = new FormData();
      body.append("profile", new Blob([JSON.stringify(profilePayload)], { type: "application/json" }));

      // Validate and append photo if selected
      if (photo) {
        if (photo.size > 5 * 1024 * 1024) {
          setError("❌ Photo size must be less than 5MB.");
          setLoading(false);
          return;
        }
        if (!photo.type.startsWith("image/")) {
          setError("❌ Please upload a valid image file.");
          setLoading(false);
          return;
        }
        body.append("photo", photo);
      }

      setSuccess("⏳ Saving your profile...");

      // STEP 4: Send API request to backend
      // POST /api/userProfiles?userId=... with FormData
      await api.post(`/api/userProfiles?userId=${encodeURIComponent(userId)}`, body, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setSuccess("✅ Profile saved successfully! Redirecting...");

      // STEP 5: Delay and redirect to /discover
      // Profile is now in backend DB - will be fetched by Discover page
      setTimeout(() => {
        navigate("/discover", { replace: true });
      }, 1500);
    } catch (err) {
      const errorMessage = getApiErrorMessage(err, "Could not save profile.");
      setError(`❌ ${errorMessage}`);
      console.error("Profile save error:", err);
    } finally {
      setLoading(false);
    }
  };

  const isValidUrl = (string) => {
    try {
      new URL(string);
      return true;
    } catch {
      return false;
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 md:px-6 lg:py-10">
      <div className="mb-8 rounded-[2rem] border border-slate-200 bg-white/85 p-6 shadow-[0_18px_60px_rgba(15,23,42,0.08)] backdrop-blur">
        <div className="inline-flex items-center gap-2 rounded-full border border-violet-100 bg-violet-50 px-4 py-2 text-xs font-semibold uppercase tracking-[0.28em] text-violet-600">
          <Sparkles className="h-4 w-4" />
          Onboarding
        </div>
        <h1 className="mt-4 text-3xl font-black tracking-tight text-slate-900 md:text-4xl">Create your profile.</h1>
        <p className="mt-2 max-w-2xl text-sm leading-7 text-slate-500 md:text-base">
          Add your details, photo, and stack so the matching engine can place you in the right workspace.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-[0_18px_60px_rgba(15,23,42,0.08)]">
          <div className="rounded-[1.75rem] border border-slate-200 bg-gradient-to-br from-violet-50 to-fuchsia-50 p-5">
            <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Your setup</p>
            <h2 className="mt-2 text-2xl font-bold text-slate-900">Make your profile feel complete.</h2>
            <p className="mt-2 text-sm leading-7 text-slate-500">
              This is the main identity card used for explore, matches, and chat.
            </p>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <CalendarDays className="h-5 w-5 text-violet-500" />
              <p className="mt-3 text-sm font-semibold text-slate-900">Clear fields</p>
              <p className="mt-1 text-sm text-slate-500">Smooth, readable inputs with clean spacing.</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <Camera className="h-5 w-5 text-fuchsia-500" />
              <p className="mt-3 text-sm font-semibold text-slate-900">Photo preview</p>
              <p className="mt-1 text-sm text-slate-500">See your image before saving it to the backend.</p>
            </div>
          </div>
        </section>

        <form onSubmit={onSubmit} className="space-y-5 rounded-[2rem] border border-slate-200 bg-white p-6 shadow-[0_18px_60px_rgba(15,23,42,0.08)] md:p-8">
          {!userId && (
            <p className="rounded-2xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-700">
              ⚠️ Session has no user id. Ensure your login or verify-otp response includes id, then refresh.
            </p>
          )}

          {error && <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{error}</div>}
          {success && <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">{success}</div>}

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-600">Name</label>
            <input
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-400"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              placeholder="Aryan"
              required
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-600">Profile photo</label>
            <input
              type="file"
              accept="image/*"
              className="w-full text-sm text-slate-500 file:mr-3 file:rounded-full file:border-0 file:bg-violet-500 file:px-4 file:py-2 file:font-semibold file:text-white"
              onChange={(e) => setPhoto(e.target.files?.[0] || null)}
            />
            {photoPreview && <img src={photoPreview} alt="Preview" className="mt-3 h-40 w-40 rounded-[1.5rem] border border-slate-200 object-cover" />}
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-600">Date of birth</label>
            <input
              type="date"
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-violet-400"
              value={form.dateOfBirth}
              onChange={(e) => setForm((p) => ({ ...p, dateOfBirth: e.target.value }))}
              required
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-600">Bio</label>
            <textarea
              className="min-h-[110px] w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-400"
              value={form.bio}
              onChange={(e) => setForm((p) => ({ ...p, bio: e.target.value }))}
              placeholder="Backend developer"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-600">Gender</label>
              <select
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-violet-400"
                value={form.gender}
                onChange={(e) => setForm((p) => ({ ...p, gender: e.target.value }))}
              >
                {GENDERS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-600">Primary domain</label>
              <select
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-violet-400"
                value={form.primaryDomain}
                onChange={(e) => setForm((p) => ({ ...p, primaryDomain: e.target.value }))}
              >
                {DOMAINS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-600">Experience level</label>
            <select
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-violet-400"
              value={form.experienceLevel}
              onChange={(e) => setForm((p) => ({ ...p, experienceLevel: e.target.value }))}
            >
              {LEVELS.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-600">Tech stack</label>
            <div className="flex gap-2">
              <input
                className="flex-1 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-400"
                value={techInput}
                onChange={(e) => setTechInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addTech();
                  }
                }}
                placeholder="e.g. React — press Enter or Add"
              />
              <button
                type="button"
                onClick={addTech}
                className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Add
              </button>
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              {form.techStack.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => removeTech(t)}
                  className="rounded-full border border-violet-200 bg-violet-50 px-3 py-1 text-xs font-medium text-violet-700"
                  title="Click to remove"
                >
                  {t} ×
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-600">GitHub URL</label>
            <input
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-400"
              type="url"
              value={form.githubUrl}
              onChange={(e) => setForm((p) => ({ ...p, githubUrl: e.target.value }))}
              placeholder="https://github.com/aryan"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-600">LinkedIn URL</label>
            <input
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-400"
              type="url"
              value={form.linkedinUrl}
              onChange={(e) => setForm((p) => ({ ...p, linkedinUrl: e.target.value }))}
              placeholder="https://linkedin.com/in/aryan"
            />
          </div>

          <button
            type="submit"
            disabled={loading || !canSubmit}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-violet-500 via-fuchsia-500 to-sky-400 px-5 py-3.5 font-semibold text-white shadow-[0_12px_30px_rgba(139,92,246,0.22)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? (
              <>
                <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                Saving profile...
              </>
            ) : (
              <>
                <Tag className="h-4 w-4" />
                Save profile & continue
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ProfileSetup;
