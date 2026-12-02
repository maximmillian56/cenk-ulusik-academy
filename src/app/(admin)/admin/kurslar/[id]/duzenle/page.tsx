import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, Layers, Video } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { requireAdmin } from '@/lib/auth'
import { getCourseForEdit } from '@/services/admin'
import { CourseFormClient } from '@/features/admin/course-form-client'

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function AdminEditCoursePage({ params }: PageProps) {
  const { id } = await params
  const session = await requireAdmin(`/admin/kurslar/${id}/duzenle`)
  const data = await getCourseForEdit(id)

  if (!data.course) notFound()

  return (
    <div className="max-w-4xl space-y-8">
      <Link
        href="/admin/kurslar"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-royal-600"
      >
        <ArrowLeft className="h-4 w-4" /> Kurs Listesine Dön
      </Link>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-foreground">
            Kursu Düzenle
          </h1>
          <p className="text-sm text-muted-foreground mt-1">{data.course.title}</p>
        </div>
        <div className="flex gap-2">
          <Button asChild size="sm" variant="outline" className="rounded-xl">
            <Link href="/admin/moduller">
              <Layers className="h-4 w-4 mr-1.5" /> Modülleri Yönet ({data.modules.length})
            </Link>
          </Button>
          <Button asChild size="sm" variant="outline" className="rounded-xl">
            <Link href="/admin/dersler">
              <Video className="h-4 w-4 mr-1.5" /> Dersleri Yönet ({data.lessons.length})
            </Link>
          </Button>
        </div>
      </div>

      <CourseFormClient course={data.course} isDemo={Boolean(session.isDemo)} />

      {/* Curriculum Overview */}
      <div className="p-6 rounded-3xl border border-border/80 bg-card space-y-4">
        <h2 className="font-display font-bold text-lg text-foreground">Kurs Müfredat Özeti</h2>
        {data.modules.length === 0 ? (
          <p className="text-xs text-muted-foreground">Bu kursa henüz modül eklenmemiş.</p>
        ) : (
          <div className="space-y-3">
            {data.modules.map((m) => {
              const modLessons = data.lessons.filter((l) => l.module_id === m.id)
              return (
                <div key={m.id} className="p-4 rounded-2xl bg-muted/40 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-foreground">{m.title}</span>
                    <Badge variant="outline">{modLessons.length} Ders</Badge>
                  </div>
                  {modLessons.length > 0 && (
                    <ul className="text-xs text-muted-foreground space-y-1 pl-3 list-disc">
                      {modLessons.map((l) => (
                        <li key={l.id}>{l.title}</li>
                      ))}
                    </ul>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
