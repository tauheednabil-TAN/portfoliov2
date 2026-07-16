import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // A stray lockfile in the user home dir makes Next guess the wrong workspace root
  turbopack: { root: __dirname },
  // Supabase Storage images (post uploads) — hostname filled once the project URL is known
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
};

export default nextConfig;
