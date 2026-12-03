import type { SessionUser } from "../types";
import { API_URL, ApiError, request } from "./http";

// Auth.js has no browser client for Express, so we talk to its REST endpoints:
//   GET  /auth/session                        -> current session (or {})
//   GET  /auth/csrf                           -> CSRF token (double-submit cookie)
//   POST /auth/callback/credentials           -> sign in
//   POST /auth/signout                        -> sign out

async function getCsrfToken(): Promise<string> {
  const response = await fetch(`${API_URL}/auth/csrf`, { credentials: "include" });
  const { csrfToken } = await response.json();
  return csrfToken;
}

async function postForm(path: string, fields: Record<string, string>) {
  const csrfToken = await getCsrfToken();
  return fetch(`${API_URL}${path}`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      // Ask Auth.js to answer with JSON ({ url }) instead of an HTTP redirect.
      "X-Auth-Return-Redirect": "1",
    },
    body: new URLSearchParams({ ...fields, csrfToken }),
  });
}

export async function fetchSession(): Promise<SessionUser | null> {
  const response = await fetch(`${API_URL}/auth/session`, { credentials: "include" });
  if (!response.ok) return null;
  const session = await response.json();
  return session?.user?.id ? (session.user as SessionUser) : null;
}

export async function signIn(email: string, password: string): Promise<void> {
  const response = await postForm("/auth/callback/credentials", { email, password });
  const { url } = await response.json().catch(() => ({ url: "" }));
  if (!response.ok || new URL(url, API_URL).searchParams.has("error")) {
    throw new ApiError(401, "Invalid email or password");
  }
}

export async function signOut(): Promise<void> {
  await postForm("/auth/signout", {});
}

export function register(input: { email: string; password: string; name?: string }) {
  return request<SessionUser>("/api/register", { method: "POST", body: input });
}
