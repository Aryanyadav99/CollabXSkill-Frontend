import api from "./axios";

/**
 * Fetch profile by userId using GET /api/userProfiles/{userId}
 */
export async function getProfileByUserId(userId) {
  if (!userId) return null;
  try {
    const { data } = await api.get(`/api/userProfiles/${userId}`);
    return data || null;
  } catch {
    return null;
  }
}

/**
 * Boolean helper for onboarding checks.
 */
export async function userHasProfile(userId) {
  const profile = await getProfileByUserId(userId);
  return Boolean(profile);
}

/**
 * Backward-compatible alias.
 */
export async function fetchMyProfile(userId) {
  return getProfileByUserId(userId);
}
