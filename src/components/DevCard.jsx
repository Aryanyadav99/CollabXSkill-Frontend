import { BriefcaseBusiness, Code2, Link2, Sparkles } from "lucide-react";
import AvatarImage from "./AvatarImage";
import { toProperCase } from "../utils/formatDisplayName";

const DevCard = ({ profile }) => {
  if (!profile) return null;

  const displayName = toProperCase(profile.name) || "Anonymous Dev";

  return (
    <div className="w-full rounded-[2rem] border border-[#d6c9ff] bg-[#faf7ff]/80 p-6 shadow-[0_18px_60px_rgba(109,40,217,0.08)] backdrop-blur">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <AvatarImage
            entity={profile}
            name={displayName}
            gender={profile.gender}
            className="h-14 w-14 rounded-full border border-[#e9e5fb] object-cover"
            textClassName="font-bold text-[#6d28d9]"
          />
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-slate-600">Suggested Developer</p>
            <h2 className="text-2xl font-bold text-slate-900">{displayName}</h2>
          </div>
        </div>

        <div className="rounded-full bg-[#efe8ff] px-3 py-1 text-xs font-semibold text-[#6d28d9]">
          {profile.experienceLevel || "UNKNOWN"}
        </div>
      </div>

      <p className="mb-5 text-sm leading-7 text-slate-700">{profile.bio || "No bio added yet."}</p>

      <div className="mb-5 flex items-center gap-2 rounded-2xl border border-[#e5dbff] bg-[#f8f3ff] px-3 py-2 text-sm text-slate-700">
        <BriefcaseBusiness size={16} className="text-[#7c3aed]" />
        <span>{profile.primaryDomain || "UNSPECIFIED"}</span>
        <span className="ml-auto inline-flex items-center gap-1 text-xs text-slate-600">
          <Sparkles size={14} className="text-[#7c3aed]" />
          developer profile
        </span>
      </div>

      <div className="mb-5 flex flex-wrap gap-2">
        {(profile.techStack || []).map((tech) => (
          <span key={tech} className="rounded-full border border-[#d6c9ff] bg-[#f3edff] px-3 py-1 text-xs font-medium text-[#6d28d9]">
            {tech}
          </span>
        ))}
      </div>

      <div className="flex flex-wrap gap-3 text-sm">
        {profile.githubUrl && (
          <a href={profile.githubUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1 rounded-full border border-[#d6c9ff] bg-[#f8f3ff] px-4 py-2 text-slate-700 transition hover:bg-[#f2e8ff]">
            <Link2 size={16} className="text-slate-500" /> GitHub
          </a>
        )}
        {profile.linkedinUrl && (
          <a href={profile.linkedinUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1 rounded-full border border-[#d6c9ff] bg-[#f8f3ff] px-4 py-2 text-slate-700 transition hover:bg-[#f2e8ff]">
            <Link2 size={16} className="text-slate-500" /> LinkedIn
          </a>
        )}
        <span className="ml-auto flex items-center gap-1 text-xs text-slate-600">
          <Code2 size={14} /> Premium match card
        </span>
      </div>
    </div>
  );
};

export default DevCard;
