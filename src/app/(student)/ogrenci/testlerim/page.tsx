import Link from 'next/link'
import { HelpCircle, Clock, CheckCircle2, Play, Award, Eye } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { requireStudent } from '@/lib/auth'
import { getAvailableQuizzes } from '@/services/student'
import { attemptsRemaining } from '@/lib/scoring'

export default async function StudentQuizzesPage() {
  const session = await requireStudent('/ogrenci/testlerim')
  const quizzes = await getAvailableQuizzes(session.user.id)

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-foreground">
          Testlerim
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Kayıtlı olduğunuz kurslara ait değerlendirme sınavları. Cevaplarınız sunucu tarafında güvenle değerlendirilir.
        </p>
      </div>

      {quizzes.length === 0 ? (
        <div className="p-12 rounded-3xl border border-border/70 bg-card text-center space-y-4">
          <HelpCircle className="h-10 w-10 text-muted-foreground mx-auto" />
          <h2 className="font-display font-bold text-xl text-foreground">
            Henüz Aktif Bir Testiniz Bulunmuyor
          </h2>
          <p className="text-sm text-muted-foreground max-w-md mx-auto">
            Bir kursa kaydolduğunuzda modül sonu değerlendirme testleri burada listelenir.
          </p>
          <Button asChild className="bg-royal-600 hover:bg-royal-700 text-white rounded-xl">
            <Link href="/ogrenci/kurslarim">Kurslarıma Git</Link>
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {quizzes.map((q) => {
            const remaining = attemptsRemaining(q.max_attempts, q.attempts_used)
            const exhausted = remaining !== null && remaining === 0 && !q.in_progress
            return (
              <div
                key={q.id}
                className="p-6 rounded-3xl border border-border/80 bg-card shadow-sm flex flex-col justify-between space-y-5"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {q.difficulty && <Badge variant="gold">{q.difficulty}</Badge>}
                      {q.passed && (
                        <Badge variant="success">
                          <CheckCircle2 className="h-3 w-3 mr-1" /> Geçildi
                        </Badge>
                      )}
                      {q.in_progress && <Badge variant="royal">Devam Eden Deneme</Badge>}
                    </div>
                    {q.best_score !== null && (
                      <span className="text-xs font-bold text-royal-600 dark:text-royal-400">
                        En Yüksek: %{Math.round(q.best_score)}
                      </span>
                    )}
                  </div>

                  <div>
                    <h2 className="font-display font-bold text-lg text-foreground">{q.title}</h2>
                    {q.course?.title && (
                      <p className="text-xs font-semibold text-royal-600 dark:text-royal-400 mt-0.5">
                        {q.course.title}
                      </p>
                    )}
                    {q.description && (
                      <p className="text-xs sm:text-sm text-muted-foreground mt-1.5 leading-relaxed">
                        {q.description}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-4 text-xs text-muted-foreground pt-2 border-t border-border/60">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-royal-600" />
                      {q.time_limit_minutes > 0 ? `${q.time_limit_minutes} Dakika` : 'Süre Sınırı Yok'}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Award className="h-3.5 w-3.5 text-gold-500" />
                      Geçme: %{q.passing_percentage}
                    </span>
                    <span>
                      Deneme: {q.attempts_used}
                      {q.max_attempts > 0 ? ` / ${q.max_attempts}` : ' (Sınırsız)'}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  {exhausted ? (
                    <Button disabled variant="outline" className="rounded-xl flex-1">
                      Deneme Hakkı Doldu
                    </Button>
                  ) : (
                    <Button
                      asChild
                      className="bg-royal-600 hover:bg-royal-700 text-white rounded-xl font-bold flex-1"
                    >
                      <Link href={`/ogrenci/test/${q.id}`}>
                        <Play className="h-4 w-4 mr-1.5" />
                        {q.in_progress
                          ? 'Testi Sürdür'
                          : q.attempts_used > 0
                            ? 'Tekrar Çöz'
                            : 'Teste Başla'}
                      </Link>
                    </Button>
                  )}

                  {q.latest_submitted_attempt_id && (
                    <Button asChild variant="outline" className="rounded-xl">
                      <Link href={`/ogrenci/sonuclarim/${q.latest_submitted_attempt_id}`}>
                        <Eye className="h-4 w-4 mr-1.5" /> Sonucu Gör
                      </Link>
                    </Button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
