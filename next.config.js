/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return [
      {
        source: '/directus/:path*',
        destination: 'https://tracker.aitomaton.online/:path*',
      },
    ];
  },
};

export default nextConfig;