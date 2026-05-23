/**
 * Spring Page, custom wrappers, or plain arrays → always a real Array.
 */
export function normalizeToArray(payload) {
  if (payload == null) return [];
  if (Array.isArray(payload)) return payload;
  if (typeof payload !== "object") return [];

  const keys = ["content", "data", "matches", "items", "results", "records", "profiles", "users"];
  for (const k of keys) {
    if (Array.isArray(payload[k])) return payload[k];
  }

  const arrays = Object.values(payload).filter((v) => Array.isArray(v));
  if (arrays.length === 1) return arrays[0];

  return [];
}
