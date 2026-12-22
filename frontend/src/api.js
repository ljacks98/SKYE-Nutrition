import { fetchAuthSession } from "aws-amplify/auth";

// Calls the backend for accounts and access requests: POST when you pass a body, GET otherwise.
// The signed-in user's token goes in the Authorization header; without it, API Gateway refuses the request.
export async function api(path, body) {
  const { tokens } = await fetchAuthSession(); // refreshes the token automatically when it expires
  if (!tokens?.idToken) throw new Error("Your sign-in has ended. Sign out, then sign in again.");
  const res = await fetch(import.meta.env.VITE_API_URL + path, {
    method: body ? "POST" : "GET",
    headers: { Authorization: `Bearer ${tokens.idToken}`, "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  if (!res.ok) throw Object.assign(new Error(data.error ?? data.message ?? "Request failed."), { status: res.status });
  return data;
}

// Gets a fresh sign-in token, e.g. right after an admin approves new access, so the new account type takes effect.
export const refreshSignIn = () => fetchAuthSession({ forceRefresh: true });
