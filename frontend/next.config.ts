import type { NextConfig } from "next";

type RemotePatterns = NonNullable<NonNullable<NextConfig["images"]>["remotePatterns"]>;

/** Media uploaded in the admin is served by the API at `<origin>/files/public/...`. */
function apiMediaPattern(): RemotePatterns {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!apiUrl) return [];
  return [new URL("/files/public/**", apiUrl)];
}

/** Matches lib/env.ts, which can't be loaded here. */
function adminOrigin(): string | null {
  const isDevelopment = (process.env.NEXT_PUBLIC_APP_ENV ?? "development") === "development";
  const value = process.env.ADMIN_URL?.trim() || (isDevelopment ? "http://localhost:5173" : "");
  return value ? new URL(value).origin : null;
}

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Only this site and the admin, which previews drafts, may show it in a frame.
  { key: "Content-Security-Policy", value: ["frame-ancestors 'self'", adminOrigin()].filter(Boolean).join(" ") },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    // The second is YouTube's cover pictures for video testimonials.
    remotePatterns: [...apiMediaPattern(), new URL("https://i.ytimg.com/vi/**")],
    formats: ["image/avif", "image/webp"],
    // The image optimizer refuses private IPs. Only local development needs to reach localhost.
    dangerouslyAllowLocalIP: (process.env.NEXT_PUBLIC_APP_ENV ?? "development") === "development",
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
