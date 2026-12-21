import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "firebasestorage.googleapis.com",
      },
    ],
  },
  // Google sign-in runs on our own address (2026-12-20). Firebase serves its
  // sign-in helper pages under /__/auth/ on goat-db.firebaseapp.com; with
  // those reached through this site instead (authDomain in
  // src/lib/firebase.ts), Google's window says "continue to
  // goatssportsapp.com" and not the firebaseapp address. Google only accepts
  // this because https://www.goatssportsapp.com/__/auth/handler is listed
  // under the Web client's "Authorized redirect URIs" in Google Cloud
  // Console. Remove that entry or this rewrite and Google sign-in breaks.
  async rewrites() {
    return [
      {
        source: "/__/auth/:path*",
        destination: "https://goat-db.firebaseapp.com/__/auth/:path*",
      },
    ];
  },
  // Keep the raw *.vercel.app deployment URL out of Google's index so it
  // can't be crawled as a duplicate of www.goatssportsapp.com. Only the
  // vercel.app host gets noindex; the real domain stays fully indexable.
  async headers() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "goats-web.vercel.app" }],
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
        ],
      },
    ];
  },
};

export default nextConfig;
