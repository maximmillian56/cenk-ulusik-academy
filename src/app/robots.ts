import type { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://cenkulusik.com'

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/ogrenci/', '/admin/', '/api/', '/auth/', '/kurulum'],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  }
}
