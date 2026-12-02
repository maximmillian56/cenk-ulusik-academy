import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { requireAdmin } from '@/lib/auth'
import { BlogFormClient } from '@/features/admin/blog-form-client'

export default async function AdminNewBlogPage() {
  const session = await requireAdmin('/admin/blog/yeni')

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
          Yeni Blog Yazısı Oluştur
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Markdown editörü ve canlı önizleme ile yazınızı hazırlayın.
        </p>
      </div>
      <BlogFormClient isDemo={Boolean(session.isDemo)} />
    </div>
  )
}
