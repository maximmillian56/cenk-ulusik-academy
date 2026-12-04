'use client'

import * as React from 'react'
import Link from 'next/link'
import { Calendar, ArrowRight, Search, Tag, BookOpen } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { formatDate } from '@/lib/utils'
import type { PublicPost } from '@/services/catalog'

interface BlogListClientProps {
  posts: PublicPost[]
}

export function BlogListClient({ posts }: BlogListClientProps) {
  const [query, setQuery] = React.useState('')
  const [category, setCategory] = React.useState('Tümü')
  const [activeTag, setActiveTag] = React.useState<string | null>(null)

  const categories = React.useMemo(() => {
    const cats = new Set(posts.map((p) => p.category).filter(Boolean) as string[])
    return ['Tümü', ...Array.from(cats)]
  }, [posts])

  const filtered = React.useMemo(() => {
    const q = query.trim().toLocaleLowerCase('tr')
    return posts.filter((post) => {
      const matchCat = category === 'Tümü' || post.category === category
      const matchTag = !activeTag || post.tags.includes(activeTag)
      const matchQuery =
        !q ||
        post.title.toLocaleLowerCase('tr').includes(q) ||
        (post.excerpt ?? '').toLocaleLowerCase('tr').includes(q) ||
        post.tags.some((t) => t.toLocaleLowerCase('tr').includes(q))
      return matchCat && matchTag && matchQuery
    })
  }, [posts, query, category, activeTag])

  return (
    <div className="space-y-8">
      <div className="p-5 rounded-3xl border border-border/70 bg-card shadow-sm space-y-4">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            id="blog-search"
            name="q"
            type="search"
            aria-label="Blog yazılarında ara"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Yazılarda ara (örn: speaking, kelime, gramer)..."
            className="pl-10 rounded-xl h-11"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all ${
                category === c
                  ? 'bg-royal-600 text-white shadow-sm'
                  : 'bg-muted text-muted-foreground hover:text-foreground'
              }`}
            >
              {c}
            </button>
          ))}
          {activeTag && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="rounded-full text-xs h-7"
              onClick={() => setActiveTag(null)}
            >
              #{activeTag} ×
            </Button>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="p-12 rounded-3xl border border-border/60 bg-card text-center space-y-3">
          <BookOpen className="h-8 w-8 text-muted-foreground mx-auto" />
          <h2 className="font-display font-bold text-lg text-foreground">Yazı Bulunamadı</h2>
          <p className="text-sm text-muted-foreground">
            Arama veya kategori filtresini değiştirerek tekrar deneyebilirsiniz.
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="rounded-xl"
            onClick={() => {
              setQuery('')
              setCategory('Tümü')
              setActiveTag(null)
            }}
          >
            Filtreleri Sıfırla
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filtered.map((post) => (
            <article
              key={post.id}
              className="group rounded-3xl overflow-hidden border border-border/70 bg-card hover:shadow-xl transition-all duration-300 flex flex-col"
            >
              {post.cover_image_url && (
                <Link href={`/blog/${post.slug}`} className="aspect-[16/10] overflow-hidden bg-muted block">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={post.cover_image_url}
                    alt={post.title}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </Link>
              )}

              <div className="p-6 flex flex-col flex-1 space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                  {post.category && <Badge variant="royal">{post.category}</Badge>}
                  {post.published_at && (
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {formatDate(post.published_at)}
                    </span>
                  )}
                </div>

                <h2 className="font-display font-bold text-xl text-foreground group-hover:text-royal-600 transition-colors leading-snug">
                  <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                </h2>

                {post.excerpt && (
                  <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3 flex-1">
                    {post.excerpt}
                  </p>
                )}

                {post.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-2">
                    {post.tags.slice(0, 3).map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => setActiveTag(tag)}
                        className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-full bg-muted text-muted-foreground hover:text-royal-600 hover:bg-royal-50 dark:hover:bg-royal-950 transition-colors"
                      >
                        <Tag className="h-3 w-3" /> {tag}
                      </button>
                    ))}
                  </div>
                )}

                <div className="pt-4 border-t border-border/60 flex items-center justify-between mt-auto">
                  <span className="text-xs font-medium text-muted-foreground">
                    {post.author || 'Cenk Uluşık'}
                  </span>
                  <Link
                    href={`/blog/${post.slug}`}
                    className="inline-flex items-center gap-1 text-xs font-bold text-royal-600 dark:text-royal-400 hover:underline"
                  >
                    Devamını Oku <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
