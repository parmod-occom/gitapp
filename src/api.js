// All API requests go to VITE_API_URL (see .env), e.g. http://10.10.12.165:3001
export const API_URL = (import.meta.env.VITE_API_URL || "http://10.10.12.165:3001").replace(/\/+$/, "");

async function request(method, path, body) {
  const res = await fetch(`${API_URL}/api${path}`, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.error || `Request failed (${res.status})`);
  return data;
}

export const api = {
  health: () => request("GET", "/health"),
  list: () => request("GET", "/tasks"),
  add: (title) => request("POST", "/tasks", { title }),
  toggle: (id, done) => request("PATCH", `/tasks/${id}`, { done }),
  remove: (id) => request("DELETE", `/tasks/${id}`),
};
