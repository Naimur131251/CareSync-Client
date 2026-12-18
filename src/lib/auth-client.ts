"use client";
import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";
import { API_BASE } from "./api";

// BetterAuth client — talks to the Express server's /api/auth/* handler.
// Used for Google social sign-in, sign-out and session/JWT fetching.
// Email/password login + register go through the server wrapper routes
// (/api/auth/login, /api/auth/register) which use BetterAuth server-side
// and return the JWT-plugin token the API middleware verifies.
export const authClient = createAuthClient({
  baseURL: API_BASE,
  plugins: [jwtClient()],
});
