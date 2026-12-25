import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'nqvnocxyctntevfxycuv.supabase.co' },
      { protocol: 'https', hostname: 'codearish-lms.pages.dev' },
    ],
  },
};

export default nextConfig;
