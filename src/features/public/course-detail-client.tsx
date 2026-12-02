'use client'

import * as React from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  PlayCircle,
  Lock,
  CheckCircle2,
  Clock,
  ArrowRight,
  Sparkles,
  FileText,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import { formatDuration } from '@/lib/utils'
import { enrollFreeCourse } from '@/features/learning/actions'
import { toast } from '@/hooks/use-toast'
import type { CourseOutline, CourseOutlineLesson } from '@/services/catalog'

interface CourseDetailClientProps {
  outline: CourseOutline
  isSignedIn: boolean
  isEnrolled: boolean
  isDemo: boolean
}

export function CourseCurriculumClient({
  outline,
  isEnrolled,
  isDemo,
}: {
  outline: CourseOutline
  isEnrolled: boolean
  isDemo: boolean
}) {
  const [previewLesson, setPreviewLesson] = React.useState<CourseOutlineLesson | null>(null)

  return (
    <>
      <div className="space-y-4">
        {outline.modules.length === 0 ? (
          <div className="p-8 rounded-2xl border border-border/60 bg-card text-center text-sm text-muted-foreground">
            Bu kursun müfredatı yakında eklenecektir.
          </div>
        ) : (
          outline.modules.map((mod) => (
            <div
              key={mod.id}
              className="rounded-2xl border border-border/70 bg-card overflow-hidden"
            >
              <div className="p-5 bg-muted/40 border-b border-border/60 flex items-center justify-between gap-3">
                <div>
                  <h3 className="font-display font-bold text-base sm:text-lg text-foreground">
                    {mod.title}
                  </h3>
                  {mod.description && (
                    <p className="text-xs text-muted-foreground mt-0.5">{mod.description}</p>
                  )}
                </div>
                <Badge variant="outline" className="text-xs shrink-0">
                  {mod.lessons.length} Ders
                </Badge>
              </div>
              <div className="divide-y divide-border/50">
                {mod.lessons.map((lesson) => {
                  const canPreview = lesson.is_preview
                  return (
                    <div
                      key={lesson.id}
                      className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-muted/20 transition-colors"
                    >
                      <div className="flex items-start sm:items-center gap-3">
                        {lesson.lesson_type === 'video' ? (
                          <PlayCircle className="h-5 w-5 text-royal-600 shrink-0 mt-0.5 sm:mt-0" />
                        ) : (
                          <FileText className="h-5 w-5 text-royal-600 shrink-0 mt-0.5 sm:mt-0" />
                        )}
                        <div>
                          <p className="text-sm font-semibold text-foreground">{lesson.title}</p>
                          {lesson.video_duration_seconds > 0 && (
                            <span className="text-xs text-muted-foreground inline-flex items-center gap-1 mt-0.5">
                              <Clock className="h-3 w-3" />
                              {formatDuration(lesson.video_duration_seconds)}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {isEnrolled || isDemo ? (
                          <Button asChild size="sm" variant="outline" className="rounded-xl text-xs">
                            <Link href={`/ogrenci/ders/${lesson.id}`}>Dersi Aç</Link>
                          </Button>
                        ) : canPreview ? (
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => setPreviewLesson(lesson)}
                            className="rounded-xl text-xs border-royal-500/40 text-royal-600 dark:text-royal-400"
                          >
                            <PlayCircle className="h-3.5 w-3.5 mr-1" /> Ücretsiz Önizle
                          </Button>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs text-muted-foreground px-2.5 py-1 rounded-full bg-muted">
                            <Lock className="h-3.5 w-3.5" /> Kayıtlı Öğrenciler
                          </span>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Preview Lesson Modal */}
      <Dialog open={Boolean(previewLesson)} onOpenChange={(o) => !o && setPreviewLesson(null)}>
        <DialogContent className="max-w-2xl rounded-3xl">
          <DialogHeader>
            <DialogTitle className="font-display text-lg">{previewLesson?.title}</DialogTitle>
            {previewLesson?.description && (
              <DialogDescription>{previewLesson.description}</DialogDescription>
            )}
          </DialogHeader>
          {previewLesson?.video_url ? (
            <div className="rounded-2xl overflow-hidden bg-black aspect-video">
              <video
                src={previewLesson.video_url}
                controls
                controlsList="nodownload"
                className="w-full h-full object-contain"
              />
            </div>
          ) : (
            <div className="p-8 rounded-2xl bg-muted text-center text-sm text-muted-foreground">
              Bu dersin önizleme videosu öğrenci paneli üzerinden izlenebilir.
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}

export function CourseEnrollmentCard({
  outline,
  isSignedIn,
  isEnrolled,
  isDemo,
}: CourseDetailClientProps) {
  const router = useRouter()
  const [enrolling, setEnrolling] = React.useState(false)
  const { course } = outline
  const firstPreview = outline.modules.flatMap((m) => m.lessons).find((l) => l.is_preview)

  const handleFreeEnroll = async () => {
    if (isDemo) {
      router.push(`/ogrenci/kurs/${course.id}`)
      return
    }
    if (!isSignedIn) {
      router.push(`/kayit?redirectedFrom=${encodeURIComponent(`/kurslar/${course.slug}`)}`)
      return
    }
    setEnrolling(true)
    const res = await enrollFreeCourse(course.id)
    setEnrolling(false)
    if (res.ok) {
      toast({ title: 'Kursa Kaydoldunuz!', description: 'Derslere hemen başlayabilirsiniz.' })
      router.push(`/ogrenci/kurs/${course.id}`)
      router.refresh()
    } else {
      toast({ title: 'Kayıt Yapılamadı', description: res.error, variant: 'destructive' })
    }
  }

  return (
    <div className="sticky top-28 rounded-3xl border border-border/80 bg-card shadow-xl overflow-hidden">
      <div className="relative aspect-[16/9] bg-navy-900">
        {course.cover_image_url ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={course.cover_image_url}
            alt={course.title}
            className="w-full h-full object-cover"
          />
        ) : null}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
        <div className="absolute bottom-3 left-4 flex items-center gap-2">
          {course.cefr_level && <Badge variant="gold">{course.cefr_level}</Badge>}
          {course.is_free ? (
            <Badge variant="success">Ücretsiz</Badge>
          ) : (
            <Badge variant="royal">Başvuru ile Kayıt</Badge>
          )}
        </div>
      </div>

      <div className="p-6 space-y-5">
        <div className="space-y-2.5 text-sm">
          <div className="flex items-center justify-between py-2 border-b border-border/50">
            <span className="text-muted-foreground">Toplam Süre</span>
            <span className="font-bold text-foreground">
              {course.duration_hours ? `${course.duration_hours} Saat` : 'Esnek'}
            </span>
          </div>
          <div className="flex items-center justify-between py-2 border-b border-border/50">
            <span className="text-muted-foreground">Ders Sayısı</span>
            <span className="font-bold text-foreground">{course.lesson_count} Ders</span>
          </div>
          <div className="flex items-center justify-between py-2 border-b border-border/50">
            <span className="text-muted-foreground">Eğitmen</span>
            <span className="font-bold text-foreground">{course.teacher_name}</span>
          </div>
          <div className="flex items-center justify-between py-2">
            <span className="text-muted-foreground">Sertifika</span>
            <span className="font-bold text-green-600 dark:text-green-400 inline-flex items-center gap-1">
              <CheckCircle2 className="h-4 w-4" /> Başarı Belgesi
            </span>
          </div>
        </div>

        <div className="space-y-3 pt-1">
          {isEnrolled ? (
            <Button
              asChild
              className="w-full bg-royal-600 hover:bg-royal-700 text-white font-bold rounded-xl py-6"
            >
              <Link href={`/ogrenci/kurs/${course.id}`}>
                Kursa Devam Et <ArrowRight className="h-4 w-4 ml-1.5" />
              </Link>
            </Button>
          ) : course.is_free ? (
            <Button
              type="button"
              isLoading={enrolling}
              onClick={handleFreeEnroll}
              className="w-full bg-royal-600 hover:bg-royal-700 text-white font-bold rounded-xl py-6"
            >
              <Sparkles className="h-4 w-4 mr-1.5" />
              {isSignedIn || isDemo ? 'Ücretsiz Kursa Başla' : 'Ücretsiz Kayıt Ol & Başla'}
            </Button>
          ) : (
            <Button
              asChild
              className="w-full bg-royal-600 hover:bg-royal-700 text-white font-bold rounded-xl py-6"
            >
              <Link
                href={`/iletisim?kurs=${encodeURIComponent(course.title)}&seviye=${encodeURIComponent(course.cefr_level || 'unknown')}`}
              >
                Kursa Başvur <ArrowRight className="h-4 w-4 ml-1.5" />
              </Link>
            </Button>
          )}

          {firstPreview && !isEnrolled && (
            <Button asChild variant="outline" className="w-full rounded-xl">
              <Link href={`/iletisim?kurs=${encodeURIComponent(course.title)}`}>
                Eğitmene Soru Sor
              </Link>
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
