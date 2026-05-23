/**
 * Normalize Spring / generic API error bodies into a user-visible string.
 */
export function getApiErrorMessage(error, fallback = "Something went wrong.") {
  const data = error?.response?.data;
  if (!data) return error?.message || fallback;
  if (typeof data === "string") return data;
  if (typeof data.message === "string") return data.message;
  if (Array.isArray(data.message)) return data.message.join(", ");
  if (typeof data.error === "string") return data.error;
  if (typeof data.detail === "string") return data.detail;
  if (Array.isArray(data.errors)) {
    return data.errors.map((e) => e?.defaultMessage || e?.message || String(e)).join(", ");
  }
  if (typeof data === "object") {
    const first = Object.values(data).find(
      (v) => typeof v === "string" || (Array.isArray(v) && v.length)
    );
    if (typeof first === "string") return first;
    if (Array.isArray(first)) return first.join(", ");
  }
  return fallback;
}
