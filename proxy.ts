/**
 * Proxy (Next.js 16 — `middleware.ts` was renamed to `proxy.ts`).
 *
 * Guards routes that require an authenticated session by re-exporting
 * NextAuth's `withAuth` middleware. The `authorized` callback gates access on
 * the presence of a valid JWT; failures redirect to `pages.signIn` from the
 * NextAuth options (so the user lands on /signin and gets sent back after).
 *
 * `matcher` is kept narrow — only the routes that genuinely need a session
 * (the dashboard) run through the proxy. Auth pages themselves stay public.
 */

import { withAuth } from "next-auth/middleware";

export default withAuth({
  pages: {
    signIn: "/signin",
  },
  callbacks: {
    authorized: ({ token }) => Boolean(token),
  },
});

export const config = {
  matcher: [
    "/me/:path*",
    /* Add additional gated areas here, e.g. "/settings/:path*". */
  ],
};
