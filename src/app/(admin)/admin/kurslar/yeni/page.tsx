import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { requireAdmin } from '@/lib/auth'
import { CourseFormClient } from '@/features/admin/course-form-client'

export default async function AdminNewCoursePage() {
  const session = await requireAdmin('/admin/kurslar/yeni')

  return (
    <div className="max-w-4xl space-y-6">
      <Link
        href="/admin/kurslar"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-royal-600"
      >
        <ArrowLeft className="h-4 w-4" /> Kurs Listesine Dön
      </Link>
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-foreground">
          Yeni Kurs Oluştur
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Kurs detaylarını, SEO alanlarını ve erişim ayarlarını tanımlayın.
        </p>
      </div>
      <CourseFormClient isDemo={Boolean(session.isDemo)} />
    </div>
  )
}
