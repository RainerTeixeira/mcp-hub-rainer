/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Output standalone desabilitado temporariamente devido a páginas dinâmicas
  // output: 'standalone',
  // Desabilitar erros de ESLint no build (para Docker)
  eslint: {
    ignoreDuringBuilds: true,
  },
  // Desabilitar erros de TypeScript no build (para Docker)
  typescript: {
    ignoreBuildErrors: true,
  },
  experimental: {
    serverActions: {
      bodySizeLimit: '2mb',
    },
  },
  images: {
    domains: ['localhost', 'backend'],
  },
  async headers() {
    return [
      {
        source: '/_next/static/(.*)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          }
        ],
      },
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
        ],
      },
    ];
  },
  // Removido rewrites - usando CORS e requisições diretas via axios
};

export default nextConfig;
