import Link from 'next/link'
import { Flame, CheckCircle2, BookOpen, BarChart3 } from 'lucide-react'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { requireStudent } from '@/lib/auth'
import { getActivitySeries, getEnrolledCourses } from '@/services/student'

function computeStreak(series: { lessons: number }[]): number {
  let streak = 0
  for (let i = series.length - 1; i >= 0; i--) {
    if (series[i].lessons > 0) streak++
    else if (i === series.length - 1) continue // allow today not completed yet
    else break
  }
  return streak
}

export default async function StudentProgressPage() {
  const session = await requireStudent('/ogrenci/ilerlemem')
  const [series, courses] = await Promise.all([
    getActivitySeries(session.user.id, 14),
    getEnrolledCourses(session.user.id),
  ])

  const totalLast14 = series.reduce((sum, s) => sum + s.lessons, 0)
  const maxLessons = Math.max(1, ...series.map((s) => s.lessons))
  const streakDays = computeStreak(series)
  const totalCompleted = courses.reduce((sum, c) => sum + c.completed_lessons, 0)
  const totalAll = courses.reduce((sum, c) => sum + c.total_lessons, 0)
  const overallPct = totalAll > 0 ? Math.round((totalCompleted / totalAll) * 100) : 0

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-foreground">
          Öğrenme İlerlemem
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Son 14 günlük ders tamamlama grafiğiniz ve kurs bazlı ilerleme özetiniz.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="p-6 rounded-3xl border border-border/80 bg-card shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-royal-50 dark:bg-royal-950 text-royal-600 dark:text-royal-400 flex items-center justify-center shrink-0">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-muted-foreground">Genel Tamamlama</p>
            <p className="font-display text-2xl font-black text-foreground">%{overallPct}</p>
            <p className="text-[11px] text-muted-foreground">
              {totalCompleted} / {totalAll} ders tamamlandı
            </p>
          </div>
        </div>

        <div className="p-6 rounded-3xl border border-border/80 bg-card shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gold-50 dark:bg-gold-950 text-gold-600 dark:text-gold-400 flex items-center justify-center shrink-0">
            <BarChart3 className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-muted-foreground">Son 14 Gün</p>
            <p className="font-display text-2xl font-black text-foreground">{totalLast14} Ders</p>
            <p className="text-[11px] text-muted-foreground">Tamamlanan video / okuma</p>
          </div>
        </div>

        <div className="p-6 rounded-3xl border border-border/80 bg-card shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-orange-50 dark:bg-orange-950/60 text-orange-600 dark:text-orange-400 flex items-center justify-center shrink-0">
            <Flame className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-muted-foreground">Aktif Çalışma Serisi</p>
            <p className="font-display text-2xl font-black text-foreground">{streakDays} Gün</p>
            <p className="text-[11px] text-muted-foreground">Kesintisiz öğrenme</p>
          </div>
        </div>
      </div>

      {/* 14-Day Activity Bar Chart */}
      <div className="p-6 sm:p-8 rounded-3xl border border-border/80 bg-card shadow-sm space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display font-bold text-lg text-foreground">
              Günlük Ders Tamamlama Grafiği
            </h2>
            <p className="text-xs text-muted-foreground">Son 14 gün (Türkiye saati)</p>
          </div>
          <Badge variant="royal">{totalLast14} Toplam Ders</Badge>
        </div>

        <div
          className="h-52 flex items-end gap-1.5 sm:gap-3 pt-6"
          role="img"
          aria-label={`Son 14 günde toplam ${totalLast14} ders tamamlandı`}
        >
          {series.map((item) => {
            const heightPct = item.lessons === 0 ? 4 : Math.max(14, Math.round((item.lessons / maxLessons) * 100))
            return (
              <div
                key={item.date}
                className="flex-1 flex flex-col items-center justify-end gap-2 h-full"
              >
                <span className="text-[10px] font-bold text-foreground">
                  {item.lessons > 0 ? item.lessons : ''}
                </span>
                <div className="w-full flex-1 flex items-end">
                  <div
                    title={`${item.label}: ${item.lessons} ders`}
                    style={{ height: `${heightPct}%` }}
                    className={`w-full rounded-t-lg transition-all ${
                      item.lessons > 0
                        ? 'bg-gradient-to-t from-royal-600 to-royal-400'
                        : 'bg-muted'
                    }`}
                  />
                </div>
                <span className="text-[9px] sm:text-[10px] text-muted-foreground truncate max-w-full">
                  {item.label.split(' ')[0]}
                </span>
              </div>
            )
          })}
        </div>
      </div>

      {/* Course-by-course Breakdown */}
      <div className="space-y-4">
        <h2 className="font-display font-bold text-xl text-foreground">Kurs Bazlı İlerleme</h2>
        {courses.length === 0 ? (
          <div className="p-8 rounded-3xl border border-border/70 bg-card text-center space-y-3">
            <BookOpen className="h-8 w-8 text-muted-foreground mx-auto" />
            <p className="text-sm text-muted-foreground">Henüz kayıtlı kursunuz bulunmuyor.</p>
            <Button asChild size="sm" className="bg-royal-600 hover:bg-royal-700 text-white rounded-xl">
              <Link href="/kurslar">Kursları İncele</Link>
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {courses.map((c) => (
              <div
                key={c.enrollment_id}
                className="p-5 rounded-2xl border border-border/80 bg-card space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {c.course.cefr_level && <Badge variant="gold">{c.course.cefr_level}</Badge>}
                    <Link
                      href={`/ogrenci/kurs/${c.course.id}`}
                      className="font-display font-bold text-sm sm:text-base text-foreground hover:text-royal-600"
                    >
                      {c.course.title}
                    </Link>
                  </div>
                  <span className="text-xs font-bold text-royal-600 dark:text-royal-400">
                    {c.completed_lessons} / {c.total_lessons} Ders (%{c.progress})
                  </span>
                </div>
                <Progress value={c.progress} className="h-2.5" />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
