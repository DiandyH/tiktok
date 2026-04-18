import { API_BASE_URL } from "../config/api";

let token = "";

export function setToken(nextToken) {
  token = nextToken;
}

export async function apiRequest(path, options = {}) {
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {})
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers
  });

  const json = await res.json();
  if (!res.ok || json.success === false) {
    const message = json?.error?.message || "Request failed";
    throw new Error(message);
  }

  return json.data;
}
