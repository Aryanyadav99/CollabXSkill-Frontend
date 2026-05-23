import { API_BASE_URL } from "../config";

export const DEFAULT_BOY_AVATAR = "/default-boy-avatar.jpg";
export const DEFAULT_GIRL_AVATAR = "/default-girl-avatar.jpg";

export const normalizeGender = (gender) => String(gender || "").trim().toUpperCase();

export const getFallbackAvatarByGender = (gender) =>
  normalizeGender(gender) === "FEMALE" ? DEFAULT_GIRL_AVATAR : DEFAULT_BOY_AVATAR;

export const resolveAvatarUrl = (value) => {
  if (value == null) return null;
  const photo = String(value).trim();
  if (!photo || photo === "null" || photo === "undefined") return null;
  if (photo.startsWith("data:") || photo.startsWith("blob:")) return photo;
  if (photo.startsWith("http://") || photo.startsWith("https://")) return photo;
  if (photo.startsWith("/")) return `${API_BASE_URL}${photo}`;
  return `${API_BASE_URL}/${photo}`;
};

export const getAvatarSource = (entity) =>
  resolveAvatarUrl(entity?.profilePictureUrl || entity?.photoUrl || entity?.avatarUrl || entity?.imageUrl);

