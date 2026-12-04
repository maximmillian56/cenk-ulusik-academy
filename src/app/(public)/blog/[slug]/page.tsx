import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, Calendar, Clock, Tag, User } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { MarkdownContent } from '@/components/shared/markdown-content'
import { DemoBanner } from '@/components/shared/demo-banner'
import { getPostBySlug, listPublishedPosts } from '@/services/catalog'
import { formatDate } from '@/lib/utils'

interface PageProps {
  params: Promise<{ slug: string }>
}

function estimateReadingMinutes(content: string | null | undefined): number {
  if (!content) return 2
  const words = content.trim().split(/\s+/).length
  return Math.max(1, Math.ceil(words / 180))
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const { items: post } = await getPostBySlug(slug)
  if (!post) return { title: 'Yazı Bulunamadı' }
  return {
    title: post.meta_title || post.title,
    description: post.meta_description || post.excerpt || undefined,
    alternates: {
      canonical: `/blog/${slug}`,
    },
    openGraph: {
      type: 'article',
      title: post.meta_title || post.title,
      description: post.meta_description || post.excerpt || undefined,
      publishedTime: post.published_at || undefined,
      images: post.cover_image_url ? [{ url: post.cover_image_url }] : undefined,
    },
  }
}

export default async function BlogDetailPage({ params }: PageProps) {
  const { slug } = await params
  const [{ items: post, isDemo }, allPostsRes] = await Promise.all([
    getPostBySlug(slug),
    listPublishedPosts(),
  ])

  if (!post) notFound()

  const related = allPostsRes.items.filter((p) => p.slug !== post.slug).slice(0, 2)
  const readingMinutes = estimateReadingMinutes(post.content)
  const appUrl = (process.env.NEXT_PUBLIC_APP_URL || 'https://cenkenglish.com').replace(/\/$/, '')
  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.excerpt || undefined,
    image: post.cover_image_url || `${appUrl}/og-image.png`,
    datePublished: post.published_at || undefined,
    inLanguage: 'tr-TR',
    author: {
      '@type': 'Person',
      name: post.author || 'Cenk Uluşık',
    },
    publisher: {
      '@type': 'EducationalOrganization',
      name: 'Cenk Uluşık English Academy',
      logo: {
        '@type': 'ImageObject',
        url: `${appUrl}/og-image.png`,
      },
    },
    mainEntityOfPage: `${appUrl}/blog/${post.slug}`,
  }

  return (
    <article className="py-12 md:py-20 bg-background">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <div className="container-custom max-w-4xl mx-auto space-y-8">
        {isDemo && <DemoBanner />}

        <Link
          href="/blog"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-royal-600 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" /> Tüm Blog Yazılarına Dön
        </Link>

        <header className="space-y-4">
          {post.category && <Badge variant="royal">{post.category}</Badge>}
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-foreground leading-tight">
            {post.title}
          </h1>
          {post.excerpt && (
            <p className="text-base sm:text-lg text-muted-foreground leading-relaxed">
              {post.excerpt}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-5 text-xs text-muted-foreground pt-2 border-t border-border/60">
            <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
              <User className="h-3.5 w-3.5 text-royal-600" />
              {post.author || 'Cenk Uluşık'}
            </span>
            {post.published_at && (
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5" />
                {formatDate(post.published_at)}
              </span>
            )}
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" />
              {readingMinutes} dk okuma süresi
            </span>
          </div>
        </header>

        {post.cover_image_url && (
          <div className="rounded-3xl overflow-hidden border border-border/60 shadow-lg aspect-[16/9] bg-muted">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={post.cover_image_url}
              alt={post.title}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        <div className="p-6 sm:p-10 rounded-3xl border border-border/60 bg-card shadow-sm">
          <MarkdownContent content={post.content} />

          {post.tags.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pt-8 mt-8 border-t border-border/60">
              <span className="text-xs font-semibold text-muted-foreground mr-1">Etiketler:</span>
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-royal-50 dark:bg-royal-950 text-royal-600 dark:text-royal-400"
                >
                  <Tag className="h-3 w-3" /> #{tag}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* CTA Banner */}
        <div className="p-6 sm:p-8 rounded-3xl gradient-navy text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display font-bold text-xl">Seviyenizi Merak Ediyor musunuz?</h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-1">
              Ücretsiz online seviye testimizi çözün ve size özel kurs önerisi alın.
            </p>
          </div>
          <Button asChild variant="gold" className="text-navy-900 font-bold rounded-xl shrink-0">
            <Link href="/seviye-testi">Seviye Testini Çöz</Link>
          </Button>
        </div>

        {/* Related Posts */}
        {related.length > 0 && (
          <section className="space-y-4 pt-4">
            <h2 className="font-display text-xl font-bold text-foreground">Diğer Yazılar</h2>
            <div className="grid sm:grid-cols-2 gap-6">
              {related.map((r) => (
                <Link
                  key={r.id}
                  href={`/blog/${r.slug}`}
                  className="p-5 rounded-2xl border border-border/70 bg-card hover:border-royal-500/50 hover:shadow-md transition-all space-y-2"
                >
                  {r.category && <Badge variant="outline">{r.category}</Badge>}
                  <h3 className="font-display font-bold text-base text-foreground">{r.title}</h3>
                  {r.excerpt && (
                    <p className="text-xs text-muted-foreground line-clamp-2">{r.excerpt}</p>
                  )}
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </article>
  )
}
