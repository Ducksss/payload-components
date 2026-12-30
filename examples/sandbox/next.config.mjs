import { withPayload } from '@payloadcms/next/withPayload'

export default withPayload(
  {
    turbopack: { root: import.meta.dirname },
    // The repository maintains one contributor guide at its root.
    agentRules: false,
    experimental: { agentUpgrade: false },
    devIndicators: false,
    images: { unoptimized: true },
    async headers() {
      return [
        {
          source: '/:path*',
          headers: [
            { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
            { key: 'Referrer-Policy', value: 'same-origin' },
            {
              key: 'Content-Security-Policy',
              value:
                "frame-ancestors 'self'; base-uri 'self'; form-action 'self'; object-src 'none'",
            },
          ],
        },
      ]
    },
  },
  { devBundleServerPackages: false },
)
