// Central API fetch helper — injects Bearer token and handles 401 logout

let _logoutFn = null;
export function registerLogout(fn) { _logoutFn = fn; }

export async function apiFetch(url, options = {}) {
  const token = localStorage.getItem("orbitus_token");
  const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(url, { ...options, headers });

  if (res.status === 401 || res.status === 403) {
    if (_logoutFn) _logoutFn();
    throw new Error("Session expired. Please sign in again.");
  }

  let data;
  try { data = await res.json(); } catch { data = {}; }

  if (!res.ok) throw new Error(data.error || "Request failed");
  return data;
}
