import { useEffect, useMemo, useState } from "react";
import { getAvatarSource, getFallbackAvatarByGender } from "../utils/avatar";
import { toProperCase } from "../utils/formatDisplayName";

const getInitials = (name) => {
  const source = toProperCase(name || "").trim();
  if (!source) return "?";
  const parts = source.split(/\s+/).filter(Boolean);
  const first = parts[0]?.[0] || source[0] || "?";
  const second = parts[1]?.[0] || source[1] || "";
  return `${first}${second}`.toUpperCase();
};

const AvatarImage = ({ entity, src, name, gender, alt, className = "", textClassName = "text-sm font-bold text-slate-700" }) => {
  const resolvedSrc = useMemo(() => getAvatarSource(entity) || getAvatarSource({ profilePictureUrl: src }) || null, [entity, src]);
  const fallbackSrc = useMemo(() => getFallbackAvatarByGender(gender || entity?.gender), [gender, entity?.gender]);
  const [currentSrc, setCurrentSrc] = useState(resolvedSrc || fallbackSrc);
  const [showInitials, setShowInitials] = useState(false);
  const baseClassName = `grid place-items-center overflow-hidden bg-slate-100 ${className}`.trim();

  useEffect(() => {
    setCurrentSrc(resolvedSrc || fallbackSrc);
    setShowInitials(false);
  }, [resolvedSrc, fallbackSrc]);

  if (showInitials) {
    return (
      <div className={baseClassName}>
        <span className={textClassName}>{getInitials(name || entity?.name || entity?.username)}</span>
      </div>
    );
  }

  return (
    <img
      src={currentSrc}
      alt={alt || name || entity?.name || entity?.username || "Avatar"}
      className={className}
      onError={() => {
        if (currentSrc !== fallbackSrc) {
          setCurrentSrc(fallbackSrc);
          return;
        }
        setShowInitials(true);
      }}
    />
  );
};

export default AvatarImage;
