import Link from 'next/link'
import { notFound } from 'next/navigation'
import {
  Play,
  CheckCircle2,
  Clock,
  HelpCircle,
  Award,
  ArrowLeft,
  FileText,
  Lock,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { ClaimCertificateButton } from '@/features/learning/claim-certificate-button'
import { requireStudent } from '@/lib/auth'
import { getCourseOverview } from '@/services/student'
import { formatDuration } from '@/lib/utils'

interface PageProps {
  params: Promise<{ courseId: string }>
}

export default async function StudentCourseOverviewPage({ params }: PageProps) {
  const { courseId } = await params
  const session = await requireStudent(`/ogrenci/kurs/${courseId}`)
  const data = await getCourseOverview(courseId, session.user.id)

  if (!data) notFound()

  const { course, modules, completedIds, quizzes, enrolled, certificateVerificationId, nextLessonId, progress } = data
  const completedSet = new Set(completedIds)
  const totalLessons = modules.reduce((sum, m) => sum + m.lessons.length, 0)
  const canClaimCertificate =
    enrolled &&
    course.certificate_enabled &&
    totalLessons > 0 &&
    progress === 100 &&
    !certificateVerificationId

  return (
    <div className="space-y-8">
      <Link
        href="/ogrenci/kurslarim"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-royal-600 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" /> Kurslarıma Dön
      </Link>

      {/* Course Header */}
      <div className="p-6 sm:p-8 rounded-3xl gradient-navy text-white relative overflow-hidden shadow-xl space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              {course.cefr_level && (
                <Badge variant="gold" className="text-navy-900 font-bold">
                  {course.cefr_level}
                </Badge>
              )}
              <span className="text-xs text-slate-300">
                {completedIds.length} / {totalLessons} Ders Tamamlandı
              </span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold leading-tight">
              {course.title}
            </h1>
            {course.short_description && (
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {course.short_description}
              </p>
            )}
          </div>

          <div className="flex flex-wrap gap-3 shrink-0">
            {nextLessonId && (
              <Button
                asChild
                variant="gold"
                className="text-navy-900 font-bold rounded-xl shadow-lg"
              >
                <Link href={`/ogrenci/ders/${nextLessonId}`}>
                  <Play className="h-4 w-4 mr-1.5 fill-navy-900" />
                  {completedIds.length > 0 ? 'Kaldığın Yerden Devam Et' : 'Derslere Başla'}
                </Link>
              </Button>
            )}
            {certificateVerificationId && (
              <Button asChild variant="outline" className="border-white/30 text-white hover:bg-white/10 rounded-xl">
                <Link href={`/sertifika/${certificateVerificationId}`}>
                  <Award className="h-4 w-4 mr-1.5 text-gold-400" /> Sertifikayı Gör
                </Link>
              </Button>
            )}
            {canClaimCertificate && (
              <ClaimCertificateButton courseId={course.id} isDemo={session.isDemo} />
            )}
          </div>
        </div>

        <div className="space-y-1.5 pt-2">
          <div className="flex justify-between text-xs font-semibold text-slate-200">
            <span>Kurs Tamamlanma Oranı</span>
            <span className="text-gold-400">%{progress}</span>
          </div>
          <Progress value={progress} className="h-2.5 bg-white/15" />
        </div>
      </div>

      {/* Modules & Lessons */}
      <div className="space-y-5">
        <h2 className="font-display font-bold text-xl text-foreground">Müfredat & Dersler</h2>
        {modules.length === 0 ? (
          <div className="p-8 rounded-2xl border border-border/70 bg-card text-center text-sm text-muted-foreground">
            Bu kurs için henüz ders eklenmemiştir.
          </div>
        ) : (
          modules.map((mod) => {
            const modDone = mod.lessons.filter((l) => completedSet.has(l.id)).length
            return (
              <div
                key={mod.id}
                className="rounded-3xl border border-border/80 bg-card overflow-hidden shadow-sm"
              >
                <div className="p-5 bg-muted/40 border-b border-border/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display font-bold text-base sm:text-lg text-foreground">
                      {mod.title}
                    </h3>
                    {mod.description && (
                      <p className="text-xs text-muted-foreground mt-0.5">{mod.description}</p>
                    )}
                  </div>
                  <Badge variant={modDone === mod.lessons.length && mod.lessons.length > 0 ? 'success' : 'outline'}>
                    {modDone} / {mod.lessons.length} Tamamlandı
                  </Badge>
                </div>

                <div className="divide-y divide-border/50">
                  {mod.lessons.map((lesson) => {
                    const isDone = completedSet.has(lesson.id)
                    const accessible = enrolled || lesson.is_preview
                    return (
                      <div
                        key={lesson.id}
                        className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-muted/20 transition-colors"
                      >
                        <div className="flex items-start sm:items-center gap-3.5">
                          <div
                            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                              isDone
                                ? 'bg-green-100 dark:bg-green-950 text-green-600 dark:text-green-400'
                                : 'bg-royal-50 dark:bg-royal-950 text-royal-600 dark:text-royal-400'
                            }`}
                          >
                            {isDone ? (
                              <CheckCircle2 className="h-5 w-5" />
                            ) : lesson.lesson_type === 'video' ? (
                              <Play className="h-4 w-4" />
                            ) : (
                              <FileText className="h-4 w-4" />
                            )}
                          </div>
                          <div>
                            <p className="font-semibold text-sm text-foreground">{lesson.title}</p>
                            <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground mt-0.5">
                              {lesson.video_duration_seconds > 0 && (
                                <span className="inline-flex items-center gap-1">
                                  <Clock className="h-3 w-3" />
                                  {formatDuration(lesson.video_duration_seconds)}
                                </span>
                              )}
                              {lesson.is_preview && !enrolled && (
                                <Badge variant="outline" className="text-[10px]">
                                  Önizleme
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>

                        {accessible ? (
                          <Button
                            asChild
                            size="sm"
                            variant={isDone ? 'outline' : 'default'}
                            className={
                              isDone
                                ? 'rounded-xl shrink-0'
                                : 'bg-royal-600 hover:bg-royal-700 text-white rounded-xl shrink-0'
                            }
                          >
                            <Link href={`/ogrenci/ders/${lesson.id}`}>
                              {isDone ? 'Tekrar İzle' : 'Derse Git'}
                            </Link>
                          </Button>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                            <Lock className="h-3.5 w-3.5" /> Kilitli
                          </span>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            )
          })
        )}
      </div>

      {/* Course Quizzes */}
      {quizzes.length > 0 && (
        <div className="space-y-4">
          <h2 className="font-display font-bold text-xl text-foreground">Kurs Testleri</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {quizzes.map((q) => (
              <div
                key={q.id}
                className="p-5 rounded-2xl border border-border/80 bg-card flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gold-50 dark:bg-gold-950 text-gold-600 dark:text-gold-400 flex items-center justify-center shrink-0">
                    <HelpCircle className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-bold text-sm text-foreground">{q.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {q.time_limit_minutes ? `${q.time_limit_minutes} dk • ` : ''}
                      Geçme: %{q.passing_percentage}
                    </p>
                  </div>
                </div>
                <Button asChild size="sm" variant="gold" className="text-navy-900 font-bold rounded-xl shrink-0">
                  <Link href={`/ogrenci/test/${q.id}`}>Başla</Link>
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
