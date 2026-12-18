import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  turbopack: { root: __dirname },
  // Dev-only: lets the dev server serve chunks to pages opened on 127.0.0.1.
  allowedDevOrigins: ['127.0.0.1', 'localhost'],
};

export default nextConfig;
