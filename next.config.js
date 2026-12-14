/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    unoptimized: true,
  },
  turbopack: {},
  experimental: {
    serverActions: {
      allowedOrigins: ['*.pages.dev', '*.suzuki-bike.dev'],
    },
  },
};

module.exports = nextConfig;
