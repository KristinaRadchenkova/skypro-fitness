import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Картинки макета лежат локально в public/images — оптимизатор Next работает по умолчанию.
  images: {
    formats: ["image/avif", "image/webp"],
  },
};

export default nextConfig;
