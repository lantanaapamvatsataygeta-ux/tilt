/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Inherited from the 2024 CI migration: build artifacts were moved off the
  // default .next directory to work around runner disk limits.
  distDir: "build-output",
};

export default nextConfig;
