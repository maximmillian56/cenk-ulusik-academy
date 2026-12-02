import Link from 'next/link'
import {
  ClipboardCheck,
  CheckCircle2,
  XCircle,
  Clock,
  RotateCcw,
  Eye,
  Award,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { requireStudent } from '@/lib/auth'
import { getRecentAttempts } from '@/services/student'
import { formatDate, formatDuration } from '@/lib/utils'

export default async function StudentResultsPage() {
  const session = await requireStudent('/ogrenci/sonuclarim')
  const attempts = await getRecentAttempts(session.user.id, 100)

  const avgScore = attempts.length
    ? Math.round(attempts.reduce((s, a) => s + Number(a.score ?? 0), 0) / attempts.length)
    : 0
  const passedCount = attempts.filter((a) => a.passed).length

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-foreground">
          Sınav Sonuçlarım
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Tamamladığınız tüm test denemeleri, başarı oranlarınız ve soru bazlı incelemeler.
        </p>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl border border-border/80 bg-card">
          <p className="text-xs font-semibold text-muted-foreground">Toplam Deneme</p>
          <p className="font-display text-2xl font-black text-foreground mt-1">{attempts.length}</p>
        </div>
        <div className="p-5 rounded-2xl border border-border/80 bg-card">
          <p className="text-xs font-semibold text-muted-foreground">Ortalama Başarı</p>
          <p className="font-display text-2xl font-black text-royal-600 dark:text-royal-400 mt-1">
            {attempts.length ? `%${avgScore}` : '—'}
          </p>
        </div>
        <div className="p-5 rounded-2xl border border-border/80 bg-card">
          <p className="text-xs font-semibold text-muted-foreground">Başarılı Sınav</p>
          <p className="font-display text-2xl font-black text-green-600 dark:text-green-400 mt-1">
            {passedCount} / {attempts.length}
          </p>
        </div>
      </div>

      {attempts.length === 0 ? (
        <div className="p-12 rounded-3xl border border-border/70 bg-card text-center space-y-4">
          <ClipboardCheck className="h-10 w-10 text-muted-foreground mx-auto" />
          <h2 className="font-display font-bold text-xl text-foreground">
            Henüz Tamamlanmış Sınavınız Yok
          </h2>
          <p className="text-sm text-muted-foreground max-w-md mx-auto">
            Testlerinizi çözdükçe puanlarınız ve detaylı analizleriniz burada görünecektir.
          </p>
          <Button asChild className="bg-royal-600 hover:bg-royal-700 text-white rounded-xl">
            <Link href="/ogrenci/testlerim">Testlere Git</Link>
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {attempts.map((att) => {
            const passed = Boolean(att.passed)
            return (
              <div
                key={att.id}
                className="p-5 sm:p-6 rounded-3xl border border-border/80 bg-card shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="flex items-start sm:items-center gap-4">
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                      passed
                        ? 'bg-green-50 dark:bg-green-950/60 text-green-600 dark:text-green-400'
                        : 'bg-destructive/10 text-destructive'
                    }`}
                  >
                    {passed ? <CheckCircle2 className="h-6 w-6" /> : <XCircle className="h-6 w-6" />}
                  </div>
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-display font-bold text-base text-foreground">
                        {att.quiz?.title || 'Değerlendirme Testi'}
                      </h2>
                      {att.quiz?.difficulty && <Badge variant="gold">{att.quiz.difficulty}</Badge>}
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                      {att.completed_at && <span>{formatDate(att.completed_at)}</span>}
                      {att.total_questions ? (
                        <span>
                          {att.correct_answers ?? 0} / {att.total_questions} Doğru
                        </span>
                      ) : null}
                      {att.time_spent_seconds ? (
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" />
                          {formatDuration(att.time_spent_seconds)}
                        </span>
                      ) : null}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <div className="text-right mr-2">
                    <div className="font-display font-black text-xl text-foreground">
                      %{Math.round(Number(att.score ?? 0))}
                    </div>
                    <Badge variant={passed ? 'success' : 'destructive'} className="text-[10px]">
                      {passed ? 'Başarılı' : 'Başarısız'}
                    </Badge>
                  </div>

                  <Button asChild size="sm" variant="outline" className="rounded-xl">
                    <Link href={`/ogrenci/sonuclarim/${att.id}`}>
                      <Eye className="h-4 w-4 mr-1.5" /> İncele
                    </Link>
                  </Button>
                  <Button asChild size="sm" className="bg-royal-600 hover:bg-royal-700 text-white rounded-xl">
                    <Link href={`/ogrenci/test/${att.quiz_id}`}>
                      <RotateCcw className="h-3.5 w-3.5 mr-1.5" /> Tekrar Çöz
                    </Link>
                  </Button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {passedCount > 0 && (
        <div className="p-5 rounded-2xl bg-royal-50 dark:bg-royal-950/60 border border-royal-200 dark:border-royal-800 flex items-center gap-3 text-xs sm:text-sm text-royal-800 dark:text-royal-200">
          <Award className="h-5 w-5 text-royal-600 dark:text-royal-400 shrink-0" />
          <span>
            Başarıyla tamamladığınız kurslar için sertifikanızı <strong>Sertifikalarım</strong> sayfasından oluşturabilirsiniz.
          </span>
        </div>
      )}
    </div>
  )
}
