import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Las imágenes se sirven tal cual, sin pasar por la optimización de Vercel
    // (evita el cobro de Image Transformations).
    unoptimized: true,
    remotePatterns: [
      { protocol: "https", hostname: "cdn-3.expansion.mx" },
      { protocol: "https", hostname: "res.cloudinary.com" },
    ],
  },
};

export default nextConfig;
