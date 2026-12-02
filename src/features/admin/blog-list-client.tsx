'use client'

import * as React from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Plus, Edit3, Trash2, ExternalLink, BookMarked, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { deleteBlogPost } from '@/features/admin/content-actions'
import { formatDate } from '@/lib/utils'
import { toast } from '@/hooks/use-toast'
import type { AdminBlogPostRow } from '@/services/admin'

export function BlogListAdminClient({
  initialPosts,
  isDemo,
}: {
  initialPosts: AdminBlogPostRow[]
  isDemo: boolean
}) {
  const router = useRouter()
  const [posts, setPosts] = React.useState(initialPosts)
  const [query, setQuery] = React.useState('')
  const [deleteTarget, setDeleteTarget] = React.useState<AdminBlogPostRow | null>(null)
  const [deleting, setDeleting] = React.useState(false)

  const filtered = posts.filter((p) => {
    const q = query.trim().toLocaleLowerCase('tr')
    return !q || p.title.toLocaleLowerCase('tr').includes(q) || (p.category ?? '').toLocaleLowerCase('tr').includes(q)
  })

  const handleDelete = async () => {
    if (!deleteTarget) return
    if (isDemo) {
      setPosts((prev) => prev.filter((p) => p.id !== deleteTarget.id))
      setDeleteTarget(null)
      toast({ title: 'Yazı Silindi (Demo)' })
      return
    }
    setDeleting(true)
    const res = await deleteBlogPost(deleteTarget.id)
    setDeleting(false)
    setDeleteTarget(null)
    if (!res.ok) {
      toast({ title: 'Silinemedi', description: res.error, variant: 'destructive' })
      return
    }
    setPosts((prev) => prev.filter((p) => p.id !== deleteTarget.id))
    toast({ title: 'Blog Yazısı Silindi' })
    router.refresh()
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-foreground">
            Blog Yönetimi
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            İngilizce öğrenme rehberleri ve SEO uyumlu makaleler yayınlayın.
          </p>
        </div>
        <Button asChild className="bg-royal-600 hover:bg-royal-700 text-white rounded-xl font-bold shrink-0">
          <Link href="/admin/blog/yeni">
            <Plus className="h-4 w-4 mr-1.5" /> Yeni Blog Yazısı
          </Link>
        </Button>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Başlık veya kategori ara..."
          className="pl-10 rounded-xl"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="p-12 rounded-3xl border border-border/70 bg-card text-center space-y-2">
          <BookMarked className="h-9 w-9 text-muted-foreground mx-auto" />
          <p className="text-sm text-muted-foreground">Blog yazısı bulunamadı.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((post) => (
            <div
              key={post.id}
              className="p-5 rounded-3xl border border-border/80 bg-card shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={post.is_published ? 'success' : 'gold'}>
                    {post.is_published ? 'Yayında' : 'Taslak'}
                  </Badge>
                  {post.category && <Badge variant="royal">{post.category}</Badge>}
                  {post.published_at && (
                    <span className="text-xs text-muted-foreground">{formatDate(post.published_at)}</span>
                  )}
                </div>
                <h2 className="font-display font-bold text-base sm:text-lg text-foreground">
                  {post.title}
                </h2>
                {post.excerpt && (
                  <p className="text-xs text-muted-foreground line-clamp-1">{post.excerpt}</p>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <Button asChild size="sm" variant="outline" className="rounded-xl">
                  <Link href={`/blog/${post.slug}`} target="_blank">
                    <ExternalLink className="h-3.5 w-3.5 mr-1" /> Gör
                  </Link>
                </Button>
                <Button asChild size="sm" className="bg-royal-600 hover:bg-royal-700 text-white rounded-xl">
                  <Link href={`/admin/blog/${post.id}/duzenle`}>
                    <Edit3 className="h-3.5 w-3.5 mr-1" /> Düzenle
                  </Link>
                </Button>
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  aria-label="Yazıyı sil"
                  onClick={() => setDeleteTarget(post)}
                  className="h-9 w-9 text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title="Blog Yazısını Sil?"
        description={`"${deleteTarget?.title}" yazısı kalıcı olarak silinecektir.`}
        confirmLabel="Sil"
        destructive
        loading={deleting}
        onConfirm={handleDelete}
      />
    </div>
  )
}
