import Link from 'next/link'
import {
  Play,
  BookOpen,
  CheckCircle2,
  Award,
  Bell,
  HelpCircle,
  Sparkles,
  ArrowRight,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { requireStudent } from '@/lib/auth'
import {
  getAvailableQuizzes,
  getCertificates,
  getEnrolledCourses,
  getNotifications,
  getRecentAttempts,
} from '@/services/student'
import { formatRelativeTime } from '@/lib/utils'

export default async function StudentDashboardPage() {
  const session = await requireStudent()
  const [courses, attempts, certificates, notifications, quizzes] = await Promise.all([
    getEnrolledCourses(session.user.id),
    getRecentAttempts(session.user.id, 10),
    getCertificates(session.user.id),
    getNotifications(session.user.id, 4),
    getAvailableQuizzes(session.user.id),
  ])

  const displayName = session.profile.full_name || session.profile.email.split('@')[0] || 'Öğrenci'
  const primaryCourse = courses[0] ?? null
  const totalCompletedLessons = courses.reduce((sum, c) => sum + c.completed_lessons, 0)
  const totalAllLessons = courses.reduce((sum, c) => sum + c.total_lessons, 0)
  const avgQuizScore = attempts.length
    ? Math.round(attempts.reduce((sum, a) => sum + Number(a.score ?? 0), 0) / attempts.length)
    : null
  const nextQuiz = quizzes.find((q) => !q.passed) ?? quizzes[0] ?? null

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="p-6 sm:p-8 rounded-3xl gradient-navy text-white relative overflow-hidden shadow-xl">
        <div className="absolute -top-24 -right-24 w-64 h-64 rounded-full bg-gold-500/20 blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <Badge variant="gold" className="mb-2 text-navy-900 font-bold">
              <Sparkles className="h-3 w-3 mr-1" /> Öğrenmeye Devam Et
            </Badge>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
              Hoş Geldin, {displayName}!
            </h1>
            <p className="text-slate-300 text-xs sm:text-sm mt-1">
              {primaryCourse
                ? `"${primaryCourse.course.title}" kursunda %${primaryCourse.progress} ilerledin.`
                : 'Hemen bir kurs seçerek İngilizce yolculuğuna başlayabilirsin.'}
            </p>
          </div>

          {primaryCourse?.next_lesson_id ? (
            <Button
              asChild
              variant="gold"
              className="text-navy-900 font-bold px-6 shadow-lg rounded-xl gap-2 shrink-0"
            >
              <Link href={`/ogrenci/ders/${primaryCourse.next_lesson_id}`}>
                <Play className="h-4 w-4 fill-navy-900" />
                Kaldığın Yerden Devam Et
              </Link>
            </Button>
          ) : (
            <Button
              asChild
              variant="gold"
              className="text-navy-900 font-bold px-6 shadow-lg rounded-xl gap-2 shrink-0"
            >
              <Link href="/kurslar">
                Kursları Keşfet <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          )}
        </div>
      </div>

      {/* KPI Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="p-5 rounded-2xl border border-border/80 bg-card shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-royal-50 dark:bg-royal-950 text-royal-600 dark:text-royal-400 flex items-center justify-center shrink-0">
            <BookOpen className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-muted-foreground">Kayıtlı Kurslar</p>
            <h2 className="font-display font-black text-2xl text-foreground">{courses.length}</h2>
            <p className="text-[11px] text-royal-600 dark:text-royal-400 font-medium">
              {session.profile.english_level ? `${session.profile.english_level} Seviyesi` : 'Aktif Program'}
            </p>
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-border/80 bg-card shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-green-50 dark:bg-green-950/60 text-green-600 dark:text-green-400 flex items-center justify-center shrink-0">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-muted-foreground">Tamamlanan Ders</p>
            <h2 className="font-display font-black text-2xl text-foreground">
              {totalCompletedLessons} / {totalAllLessons}
            </h2>
            <p className="text-[11px] text-green-600 dark:text-green-400 font-medium">
              {totalAllLessons > 0
                ? `%${Math.round((totalCompletedLessons / totalAllLessons) * 100)} Genel İlerleme`
                : 'Henüz ders yok'}
            </p>
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-border/80 bg-card shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gold-50 dark:bg-gold-950 text-gold-600 dark:text-gold-400 flex items-center justify-center shrink-0">
            <HelpCircle className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-muted-foreground">Sınav Ortalaması</p>
            <h2 className="font-display font-black text-2xl text-foreground">
              {avgQuizScore !== null ? `%${avgQuizScore}` : '—'}
            </h2>
            <p className="text-[11px] text-gold-600 dark:text-gold-400 font-medium">
              {attempts.length > 0 ? `${attempts.length} sınav tamamlandı` : 'Henüz sınav çözülmedi'}
            </p>
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-border/80 bg-card shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
            <Award className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-muted-foreground">Sertifikalarım</p>
            <h2 className="font-display font-black text-2xl text-foreground">
              {certificates.length}
            </h2>
            <p className="text-[11px] text-purple-600 dark:text-purple-400 font-medium">
              Doğrulanabilir Belge
            </p>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-xl text-foreground">Devam Eden Kurslarım</h2>
            <Link
              href="/ogrenci/kurslarim"
              className="text-xs font-bold text-royal-600 hover:underline dark:text-royal-400"
            >
              Tüm Kurslarım →
            </Link>
          </div>

          {courses.length === 0 ? (
            <div className="p-10 rounded-3xl border border-border/70 bg-card text-center space-y-3">
              <BookOpen className="h-8 w-8 text-muted-foreground mx-auto" />
              <h3 className="font-display font-bold text-lg text-foreground">
                Henüz Kayıtlı Kursunuz Yok
              </h3>
              <p className="text-xs sm:text-sm text-muted-foreground max-w-md mx-auto">
                Ücretsiz A1 kursumuzla hemen başlayabilir veya seviye testi çözerek size uygun
                programı seçebilirsiniz.
              </p>
              <div className="flex justify-center gap-3 pt-2">
                <Button asChild className="bg-royal-600 hover:bg-royal-700 text-white rounded-xl">
                  <Link href="/kurslar">Kursları İncele</Link>
                </Button>
                <Button asChild variant="outline" className="rounded-xl">
                  <Link href="/seviye-testi">Seviye Testi</Link>
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {courses.slice(0, 3).map((item) => (
                <div
                  key={item.enrollment_id}
                  className="p-5 sm:p-6 rounded-3xl border border-border/80 bg-card shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="flex flex-col sm:flex-row gap-5">
                    {item.course.cover_image_url ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={item.course.cover_image_url}
                        alt={item.course.title}
                        className="w-full sm:w-44 h-28 object-cover rounded-2xl shrink-0"
                      />
                    ) : (
                      <div className="w-full sm:w-44 h-28 rounded-2xl bg-navy-900 flex items-center justify-center shrink-0">
                        <BookOpen className="h-8 w-8 text-gold-400" />
                      </div>
                    )}

                    <div className="flex-1 flex flex-col justify-between space-y-3">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          {item.course.cefr_level && (
                            <Badge variant="gold" className="text-[10px]">
                              {item.course.cefr_level}
                            </Badge>
                          )}
                          <span className="text-xs font-medium text-muted-foreground">
                            {item.completed_lessons} / {item.total_lessons} Ders Tamamlandı
                          </span>
                        </div>
                        <h3 className="font-display font-bold text-base sm:text-lg text-foreground leading-snug">
                          <Link href={`/ogrenci/kurs/${item.course.id}`} className="hover:text-royal-600">
                            {item.course.title}
                          </Link>
                        </h3>
                      </div>

                      <div className="space-y-2">
                        <div className="flex justify-between text-xs font-semibold">
                          <span className="text-muted-foreground">İlerleme</span>
                          <span className="text-royal-600 dark:text-royal-400">%{item.progress}</span>
                        </div>
                        <Progress value={item.progress} className="h-2" />
                      </div>

                      <div className="flex flex-wrap gap-2.5 pt-1">
                        {item.next_lesson_id && (
                          <Button
                            asChild
                            size="sm"
                            className="bg-royal-600 hover:bg-royal-700 text-white rounded-xl font-bold gap-1.5"
                          >
                            <Link href={`/ogrenci/ders/${item.next_lesson_id}`}>
                              <Play className="h-3.5 w-3.5 fill-white" />
                              Derse Devam Et
                            </Link>
                          </Button>
                        )}
                        <Button asChild size="sm" variant="outline" className="rounded-xl">
                          <Link href={`/ogrenci/kurs/${item.course.id}`}>Müfredatı Gör</Link>
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Quick Quiz Card */}
          {nextQuiz && (
            <div className="p-6 rounded-3xl border border-gold-400/30 bg-gold-50/40 dark:bg-gold-950/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start sm:items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-gold-400/20 text-gold-700 dark:text-gold-400 flex items-center justify-center shrink-0">
                  <HelpCircle className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-base text-foreground">
                    {nextQuiz.title}
                  </h3>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {nextQuiz.time_limit_minutes
                      ? `${nextQuiz.time_limit_minutes} dakika • `
                      : ''}
                    Geçme puanı: %{nextQuiz.passing_percentage}
                  </p>
                </div>
              </div>
              <Button
                asChild
                size="sm"
                variant="gold"
                className="text-navy-900 font-bold rounded-xl shrink-0"
              >
                <Link href={`/ogrenci/test/${nextQuiz.id}`}>
                  {nextQuiz.in_progress ? 'Testi Sürdür' : 'Testi Çöz'}
                </Link>
              </Button>
            </div>
          )}
        </div>

        {/* Notifications Sidebar */}
        <div className="lg:col-span-4 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-lg text-foreground flex items-center gap-2">
              <Bell className="h-4 w-4 text-royal-600" />
              Son Bildirimler
            </h2>
            <Link
              href="/ogrenci/bildirimler"
              className="text-xs font-semibold text-muted-foreground hover:text-foreground"
            >
              Tümü →
            </Link>
          </div>

          <div className="p-4 rounded-3xl border border-border/80 bg-card space-y-2.5 shadow-sm">
            {notifications.length === 0 ? (
              <p className="text-xs text-muted-foreground text-center py-6">
                Henüz yeni bildiriminiz yok.
              </p>
            ) : (
              notifications.map((n) => (
                <Link
                  key={n.id}
                  href={n.link || '/ogrenci/bildirimler'}
                  className="block p-3.5 rounded-2xl bg-muted/40 hover:bg-muted/70 transition-colors space-y-1"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-bold text-xs text-foreground leading-snug">{n.title}</span>
                    {!n.is_read && (
                      <span className="w-2 h-2 rounded-full bg-royal-600 shrink-0 mt-1" />
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                    {n.message}
                  </p>
                  <span className="text-[10px] text-muted-foreground/80 block">
                    {formatRelativeTime(n.created_at)}
                  </span>
                </Link>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
