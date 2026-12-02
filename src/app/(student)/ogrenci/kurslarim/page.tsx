import Link from 'next/link'
import { BookOpen, Play, CheckCircle2, Clock, Award, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { requireStudent } from '@/lib/auth'
import { getCertificates, getEnrolledCourses } from '@/services/student'
import { COURSE_CATEGORIES, formatDate } from '@/lib/utils'

export default async function StudentMyCoursesPage() {
  const session = await requireStudent('/ogrenci/kurslarim')
  const [courses, certificates] = await Promise.all([
    getEnrolledCourses(session.user.id),
    getCertificates(session.user.id),
  ])

  const certByCourse = new Map(
    certificates.filter((c) => c.course?.id).map((c) => [c.course!.id, c.verification_id])
  )

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-foreground">
            Kurslarım
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Kayıtlı olduğunuz tüm kurslar, ilerleme oranlarınız ve kaldığınız dersler.
          </p>
        </div>
        <Button asChild variant="outline" className="rounded-xl shrink-0">
          <Link href="/kurslar">
            Yeni Kurs Keşfet <ArrowRight className="h-4 w-4 ml-1.5" />
          </Link>
        </Button>
      </div>

      {courses.length === 0 ? (
        <div className="p-12 rounded-3xl border border-border/70 bg-card text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-muted flex items-center justify-center mx-auto text-muted-foreground">
            <BookOpen className="h-7 w-7" />
          </div>
          <h2 className="font-display font-bold text-xl text-foreground">
            Henüz Kayıtlı Bir Kursunuz Yok
          </h2>
          <p className="text-sm text-muted-foreground max-w-md mx-auto">
            Kurs kataloğumuza göz atarak ücretsiz başlangıç kursuna hemen katılabilir veya diğer
            programlar için başvurabilirsiniz.
          </p>
          <Button asChild className="bg-royal-600 hover:bg-royal-700 text-white rounded-xl font-bold">
            <Link href="/kurslar">Kurs Kataloğunu İncele</Link>
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {courses.map((item) => {
            const certCode = certByCourse.get(item.course.id)
            const isComplete = item.progress === 100 && item.total_lessons > 0
            return (
              <div
                key={item.enrollment_id}
                className="rounded-3xl border border-border/80 bg-card shadow-sm hover:shadow-lg transition-shadow overflow-hidden flex flex-col"
              >
                <div className="relative aspect-[16/9] bg-navy-900">
                  {item.course.cover_image_url ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={item.course.cover_image_url}
                      alt={item.course.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <BookOpen className="h-10 w-10 text-gold-400" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                  <div className="absolute top-3 left-3 flex items-center gap-2">
                    {item.course.cefr_level && (
                      <Badge variant="gold" className="font-bold">
                        {item.course.cefr_level}
                      </Badge>
                    )}
                    {isComplete && (
                      <Badge variant="success" className="font-bold">
                        <CheckCircle2 className="h-3 w-3 mr-1" /> Tamamlandı
                      </Badge>
                    )}
                  </div>
                  {item.course.duration_hours ? (
                    <div className="absolute bottom-3 right-3 text-xs font-semibold text-white bg-black/50 backdrop-blur px-2.5 py-1 rounded-full inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-gold-400" />
                      {item.course.duration_hours} Saat
                    </div>
                  ) : null}
                </div>

                <div className="p-6 flex flex-col flex-1 space-y-4">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-royal-600 dark:text-royal-400">
                      {COURSE_CATEGORIES[item.course.category] || item.course.category}
                    </span>
                    <h2 className="font-display font-bold text-lg text-foreground mt-1 leading-snug">
                      {item.course.title}
                    </h2>
                    <p className="text-xs text-muted-foreground mt-1">
                      Kayıt: {formatDate(item.enrolled_at)}
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-muted-foreground">
                        {item.completed_lessons} / {item.total_lessons} Ders
                      </span>
                      <span className="text-royal-600 dark:text-royal-400">%{item.progress}</span>
                    </div>
                    <Progress value={item.progress} className="h-2" />
                  </div>

                  <div className="pt-2 mt-auto flex flex-wrap gap-2.5">
                    {item.next_lesson_id && (
                      <Button
                        asChild
                        size="sm"
                        className="bg-royal-600 hover:bg-royal-700 text-white rounded-xl font-bold flex-1"
                      >
                        <Link href={`/ogrenci/ders/${item.next_lesson_id}`}>
                          <Play className="h-3.5 w-3.5 mr-1 fill-white" />
                          {item.completed_lessons > 0 ? 'Devam Et' : 'Derse Başla'}
                        </Link>
                      </Button>
                    )}
                    <Button asChild size="sm" variant="outline" className="rounded-xl">
                      <Link href={`/ogrenci/kurs/${item.course.id}`}>Müfredat</Link>
                    </Button>
                    {certCode && (
                      <Button asChild size="sm" variant="gold" className="text-navy-900 rounded-xl font-bold">
                        <Link href={`/sertifika/${certCode}`}>
                          <Award className="h-3.5 w-3.5 mr-1" /> Sertifika
                        </Link>
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
