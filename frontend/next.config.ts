import type { NextConfig } from 'next';

if (process.env.VERCEL_ENV === 'production') {
  const required = ['SITE_URL', 'NEXT_PUBLIC_SUPABASE_URL', 'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', 'NEXT_PUBLIC_TURNSTILE_SITE_KEY'];
  const missing = required.filter(name => !process.env[name]?.trim());
  if (missing.length) throw new Error('Missing production variables: ' + missing.join(', '));
  if (process.env.NEXT_PUBLIC_SUPABASE_URL?.includes('your-project.supabase.co') ||
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY === 'your-publishable-key-here') {
    throw new Error('Replace example Supabase configuration before deployment');
  }
  if (process.env.NEXT_PUBLIC_DEMO_MODE === 'true') throw new Error('Disable demo mode in production');
  if (new URL(process.env.SITE_URL!).protocol !== 'https:' || new URL(process.env.NEXT_PUBLIC_SUPABASE_URL!).protocol !== 'https:') {
    throw new Error('Production requires HTTPS origins');
  }
}

const staffHeaders = [
  { key: 'Cache-Control', value: 'private, no-store' },
  { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
  { key: 'Referrer-Policy', value: 'no-referrer' },
];

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: '/admin/:path*',
        destination: '/little-masters-control/:path*',
        permanent: false,
      },
    ];
  },
  async headers() {
    return [
      { source: '/little-masters-control/:path*', headers: staffHeaders },
      { source: '/admin/:path*', headers: staffHeaders },
      { source: '/auth/:path*', headers: staffHeaders },
    ];
  },
};

export default nextConfig;
