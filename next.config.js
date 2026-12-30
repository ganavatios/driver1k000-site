import { createRequire } from 'module'
const require = createRequire(import.meta.url)
const { version } = require('./package.json')

/** @type {import('next').NextConfig} */
const nextConfig = {
  trailingSlash: true,
  reactStrictMode: true,
  allowedDevOrigins: ['192.168.18.0/24'],
  env: {
    NEXT_PUBLIC_VERSION: version,
    NEXT_PUBLIC_BUILD_DATE: new Date().toISOString().split('T')[0],
  },
  // Only the site itself and the WordPress site may embed these pages in an iframe
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: "frame-ancestors 'self' https://www.driver1k000.es https://driver1k000.es;",
          },
        ],
      },
    ]
  },
}

export default nextConfig
