/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "*.public.blob.vercel-storage.com" },
      { protocol: "https", hostname: "*.r2.dev" },
    ],
    minimumCacheTTL: 31536000,
    // Uploads are already compressed to WebP (<= 1920px) server-side, and Vercel's Hobby
    // image-optimization quota ran out (402 OPTIMIZED_IMAGE_REQUEST_PAYMENT_REQUIRED),
    // so serve images straight from storage instead of through /_next/image.
    unoptimized: true,
  },
};

export default nextConfig;
