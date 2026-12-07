import { fetchAuthSession } from "aws-amplify/auth";

// For demo and admin accounts only: which view to open, and which patient or food partner to view as.
// The server ignores these headers for everyone else.
export const demoView = { role: "", patientId: "", partnerId: "" };

// Calls the backend: POST when you pass a body, GET otherwise. `as` overrides the view for one call, e.g.
// { role: "food-partner", partnerId } for the phone frame on the Food partner tab.
// The signed-in user's token goes in the Authorization header; without it, API Gateway refuses the request.
export async function api(path, body, as) {
  const { tokens } = await fetchAuthSession(); // refreshes the token automatically when it expires
  const headers = { Authorization: `Bearer ${tokens.idToken}`, "Content-Type": "application/json" };
  const view = { ...demoView, ...as };
  if (view.role) headers["X-View-As"] = view.role;
  if (view.patientId) headers["X-Patient-Id"] = view.patientId;
  if (view.partnerId) headers["X-Partner-Id"] = view.partnerId;
  const res = await fetch(import.meta.env.VITE_API_URL + path, {
    method: body ? "POST" : "GET",
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? data.message ?? "Request failed.");
  return data;
}

// Gets a fresh sign-in token, e.g. right after an admin approves new access, so the new account type takes effect.
export const refreshSignIn = () => fetchAuthSession({ forceRefresh: true });
