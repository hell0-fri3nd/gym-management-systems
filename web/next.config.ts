import type { NextConfig } from 'next';
import { PHASE_DEVELOPMENT_SERVER } from 'next/constants';

const SECURITY_HEADERS = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
];

const TRANSPORT_SECURITY = { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' };

const createConfig = (phase: string): NextConfig => ({
  // Set by the Dockerfile only: `npm start` does not support a standalone build
  output: process.env.NEXT_OUTPUT === 'standalone' ? 'standalone' : undefined,
  experimental: {
    agentFeedback: true,
    authInterrupts: true,
  },
  headers: async () => [
    {
      source: '/:path*',
      headers: phase === PHASE_DEVELOPMENT_SERVER ? SECURITY_HEADERS : [...SECURITY_HEADERS, TRANSPORT_SECURITY],
    },
  ],
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
});

export default createConfig;
