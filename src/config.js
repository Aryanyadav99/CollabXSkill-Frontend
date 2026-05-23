/** Frontend runtime config for Vite/Vercel deployments. */
export const API_BASE_URL =
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_API_BASE_URL) ||
  "http://localhost:8081";

/** SockJS entrypoint (HTTP), not raw WebSocket URL. Derived from API_BASE_URL. */
export const STOMP_SOCKJS_URL = `${API_BASE_URL}/ws-chat`;
