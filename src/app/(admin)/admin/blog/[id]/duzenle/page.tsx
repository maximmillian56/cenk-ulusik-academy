import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { requireAdmin } from '@/lib/auth'
import { getBlogPostForEdit } from '@/services/admin'
import { BlogFormClient } from '@/features/admin/blog-form-client'

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function AdminEditBlogPage({ params }: PageProps) {
  const { id } = await params
  const session = await requireAdmin(`/admin/blog/${id}/duzenle`)
  const post = await getBlogPostForEdit(id)

  if (!post) notFound()

  return (
    <div className="max-w-4xl space-y-6">
      <Link
        href="/admin/blog"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-royal-600"
      >
        <ArrowLeft className="h-4 w-4" /> Blog Listesine Dön
      </Link>
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-foreground">
          Blog Yazısını Düzenle
        </h1>
        <p className="text-sm text-muted-foreground mt-1">{post.title}</p>
      </div>
      <BlogFormClient post={post} isDemo={Boolean(session.isDemo)} />
    </div>
  )
}
