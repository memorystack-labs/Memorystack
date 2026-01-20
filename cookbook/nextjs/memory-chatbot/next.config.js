/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverComponentsExternalPackages: ['@memorystack/sdk'],
  },
}

module.exports = nextConfig
