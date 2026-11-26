import type { MetadataRoute } from 'next';

/**
 * Next.js App Router robots.ts
 * Automatically served at /robots.txt
 */
export default function robots(): MetadataRoute.Robots {
  const baseUrl = 'https://teng.dev';

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/api/', '/_next/'],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  };
}
