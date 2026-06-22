const DEFAULT_API_URL = "http://localhost:3001";

export function apiUrl(path: string) {
  const baseUrl = process.env.API_URL ?? DEFAULT_API_URL;
  return new URL(path, baseUrl).toString();
}

export function apiFetch(path: string, init?: RequestInit) {
  return fetch(apiUrl(path), init);
}
