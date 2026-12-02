import { requireAdmin } from '@/lib/auth'
import { listBlogPostsAdmin } from '@/services/admin'
import { BlogListAdminClient } from '@/features/admin/blog-list-client'

export default async function AdminBlogPage() {
  const session = await requireAdmin('/admin/blog')
  const posts = await listBlogPostsAdmin()

  return <BlogListAdminClient initialPosts={posts} isDemo={Boolean(session.isDemo)} />
}
