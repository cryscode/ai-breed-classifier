/** @type {import('next').NextConfig} */
const nextConfig = {
  // Only for the Docker image, which runs `node server.js` from .next/standalone.
  // Setting it unconditionally breaks Vercel: the build succeeds but emits a
  // self-hosting bundle instead of the route structure Vercel serves, so every
  // path 404s with x-vercel-error: NOT_FOUND. frontend/Dockerfile sets
  // DOCKER_BUILD=1; Vercel leaves it unset and gets the default output.
  output: process.env.DOCKER_BUILD === '1' ? 'standalone' : undefined,
  reactStrictMode: true,
  // ESLint isn't wired up in this prototype; TypeScript type-checking still runs
  // on build. Add eslint-config-next and remove this to enable linting in CI.
  eslint: {
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
