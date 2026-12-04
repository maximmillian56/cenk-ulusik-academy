import type { MetadataRoute } from 'next'
import { listPublishedCourses, listPublishedPosts } from '@/services/catalog'

export const revalidate = 3600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || 'https://cenkenglish.com').replace(/\/$/, '')

  const staticRoutes = [
    '',
    '/hakkimda',
    '/kurslar',
    '/seviye-testi',
    '/blog',
    '/yorumlar',
    '/sss',
    '/iletisim',
    '/sertifika',
    '/gizlilik',
    '/kvkk',
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: route === '' ? 1.0 : 0.8,
  }))

  const [coursesRes, postsRes] = await Promise.all([
    listPublishedCourses().catch(() => ({ items: [], isDemo: false })),
    listPublishedPosts().catch(() => ({ items: [], isDemo: false })),
  ])

  const courseRoutes = coursesRes.items.map((course) => ({
    url: `${baseUrl}/kurslar/${course.slug}`,
    lastModified: new Date(),
    changeFrequency: 'monthly' as const,
    priority: 0.9,
  }))

  const blogRoutes = postsRes.items.map((post) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    lastModified: post.published_at ? new Date(post.published_at) : new Date(),
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  }))

  return [...staticRoutes, ...courseRoutes, ...blogRoutes]
}
