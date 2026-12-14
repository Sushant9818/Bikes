/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    unoptimized: true,
  },
  webpack: (config, { isServer }) => {
    if (isServer) {
      config.externals.push('pg', 'pg-native');
    }
    return config;
  },
  experimental: {
    serverActions: {
      allowedOrigins: ['*.pages.dev', '*.suzuki-bike.dev'],
    },
  },
};

module.exports = nextConfig;
