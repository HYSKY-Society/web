/** @type {import('next').NextConfig} */
const nextConfig = {
  serverExternalPackages: ['@electric-sql/pglite'],
  async redirects() {
    return [
      { source: '/flying-hy', destination: 'https://www.hysky.org/', permanent: false },
      { source: '/events/flying-hy-2026', destination: 'https://www.hysky.org/', permanent: false },
      { source: '/podcast', destination: 'https://www.hysky.org/pod', permanent: false },
      { source: '/sponsors', destination: '/', permanent: false },
      { source: '/donate', destination: 'https://www.hysky.org', permanent: false },
      { source: '/calendar', destination: '/feed', permanent: false },
      { source: '/chat/:path*', destination: '/feed', permanent: false },
      { source: '/forum/:path*', destination: '/feed', permanent: false },
    ]
  },
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'static.wixstatic.com', pathname: '/media/**' },
    ],
  },
}

export default nextConfig
