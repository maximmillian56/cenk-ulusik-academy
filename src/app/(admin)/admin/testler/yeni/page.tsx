import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { requireAdmin } from '@/lib/auth'
import { listCourseOptions, listLessonOptions } from '@/services/admin'
import { QuizFormClient } from '@/features/admin/quiz-form-client'

export default async function AdminNewQuizPage() {
  const session = await requireAdmin('/admin/testler/yeni')
  const [courses, lessons] = await Promise.all([listCourseOptions(), listLessonOptions()])

  return (
    <div className="max-w-3xl space-y-6">
      <Link
        href="/admin/testler"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-royal-600"
      >
        <ArrowLeft className="h-4 w-4" /> Test Listesine Dön
      </Link>
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-foreground">
          Yeni Test Oluştur
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Sınav ayarlarını belirledikten sonra soru bankasına sorular ekleyebilirsiniz.
        </p>
      </div>
      <QuizFormClient courses={courses} lessons={lessons} isDemo={Boolean(session.isDemo)} />
    </div>
  )
}
