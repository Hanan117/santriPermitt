import type { NextConfig } from "next";

const PROD_API_URL = "https://santri-permitt-lmrr.vercel.app";
const LOCAL_API_URL = "http://localhost:3001";
const configured = process.env.API_URL?.trim();
const isLocal =
  configured !== undefined &&
  /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(configured);
const apiUrl =
  configured && (process.env.NODE_ENV !== "production" || !isLocal)
    ? configured
    : process.env.NODE_ENV === "production"
      ? PROD_API_URL
      : LOCAL_API_URL;

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: "/uploads/:path*",
        destination: `${apiUrl}/uploads/:path*`,
      },
      {
        source: "/api/:path*",
        destination: `${apiUrl}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
