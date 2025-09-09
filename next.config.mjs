/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  // Configure output to reduce permission issues
  output: 'standalone',
  // Increase API timeout for long-running operations
  experimental: {
    serverComponentsExternalPackages: [],
  },
  // Configure API routes timeout
  async rewrites() {
    return []
  },
  // Disable static file caching for development
  headers: async () => {
    return [
      {
        source: '/Back_res.txt',
        headers: [
          {
            key: 'Cache-Control',
            value: 'no-cache, no-store, must-revalidate',
          },
        ],
      },
      {
        source: '/api/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'no-cache, no-store, must-revalidate',
          },
        ],
      },
    ]
  },
}

export default nextConfig
