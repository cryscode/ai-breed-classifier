/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  reactStrictMode: true,
  // ESLint isn't wired up in this prototype; TypeScript type-checking still runs
  // on build. Add eslint-config-next and remove this to enable linting in CI.
  eslint: {
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
