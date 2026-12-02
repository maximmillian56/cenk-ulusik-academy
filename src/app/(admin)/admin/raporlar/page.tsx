import { Award, Clock, BarChart3, Target, HelpCircle } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { requireAdmin } from '@/lib/auth'
import { getAdminReports } from '@/services/admin'
import { formatDate, formatDuration } from '@/lib/utils'

export default async function AdminReportsPage() {
  await requireAdmin('/admin/raporlar')
  const report = await getAdminReports()
  const totalLevelStudents = report.levelDistribution.reduce((s, x) => s + x.count, 0)

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-foreground">
          Raporlar & Akademi Analizi
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          CEFR seviye dağılımı, sınav başarı ortalamaları, sertifikalar ve izlenme metrikleri.
        </p>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="p-5 rounded-2xl border border-border/80 bg-card shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-royal-50 dark:bg-royal-950 text-royal-600 dark:text-royal-400 flex items-center justify-center shrink-0">
            <HelpCircle className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-muted-foreground">Ortalama Sınav Puanı</p>
            <p className="font-display text-2xl font-black text-foreground">
              {report.avgQuizScore !== null ? `%${report.avgQuizScore}` : '—'}
            </p>
            <p className="text-[11px] text-muted-foreground">{report.stats.attempts} sınav denemesi</p>
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-border/80 bg-card shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gold-50 dark:bg-gold-950 text-gold-600 dark:text-gold-400 flex items-center justify-center shrink-0">
            <Award className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-muted-foreground">Verilen Sertifika</p>
            <p className="font-display text-2xl font-black text-foreground">
              {report.certificatesCount}
            </p>
            <p className="text-[11px] text-muted-foreground">Doğrulanabilir belge</p>
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-border/80 bg-card shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-green-50 dark:bg-green-950/60 text-green-600 dark:text-green-400 flex items-center justify-center shrink-0">
            <Clock className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-muted-foreground">Toplam İzlenme</p>
            <p className="font-display text-2xl font-black text-foreground">
              {report.totalWatchHours} Saat
            </p>
            <p className="text-[11px] text-muted-foreground">Kayıtlı ders ilerlemesi</p>
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-border/80 bg-card shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
            <Target className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-muted-foreground">Seviye Testi Çözümü</p>
            <p className="font-display text-2xl font-black text-foreground">
              {report.placementCount}
            </p>
            <p className="text-[11px] text-muted-foreground">Toplam yerleştirme testi</p>
          </div>
        </div>
      </div>

      {/* CEFR Level Distribution */}
      <div className="p-6 sm:p-8 rounded-3xl border border-border/80 bg-card shadow-sm space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="font-display font-bold text-lg text-foreground flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-royal-600" />
            Öğrenci CEFR Seviye Dağılımı (A1–C2)
          </h2>
          <Badge variant="outline">{totalLevelStudents} Seviyeli Öğrenci</Badge>
        </div>

        <div className="space-y-4">
          {report.levelDistribution.map((row) => {
            const pct = totalLevelStudents > 0 ? Math.round((row.count / totalLevelStudents) * 100) : 0
            return (
              <div key={row.level} className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-foreground">CEFR {row.level}</span>
                  <span className="text-muted-foreground">
                    {row.count} öğrenci (%{pct})
                  </span>
                </div>
                <Progress value={pct} className="h-2.5" />
              </div>
            )
          })}
        </div>
      </div>

      {/* Recent Quiz Attempts Table */}
      <div className="p-6 sm:p-8 rounded-3xl border border-border/80 bg-card shadow-sm space-y-4">
        <h2 className="font-display font-bold text-lg text-foreground">Son Sınav Sonuçları</h2>
        {report.recentAttempts.length === 0 ? (
          <p className="text-sm text-muted-foreground py-6 text-center">Henüz tamamlanmış sınav yok.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm text-left">
              <thead className="text-xs uppercase text-muted-foreground border-b border-border/60">
                <tr>
                  <th className="py-2.5 pr-4">Öğrenci</th>
                  <th className="py-2.5 pr-4">Test</th>
                  <th className="py-2.5 pr-4">Puan</th>
                  <th className="py-2.5 pr-4">Durum</th>
                  <th className="py-2.5 pr-4">Süre</th>
                  <th className="py-2.5">Tarih</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {report.recentAttempts.slice(0, 20).map((a) => (
                  <tr key={a.id}>
                    <td className="py-3 pr-4">
                      <p className="font-semibold text-foreground">{a.student?.full_name || 'Öğrenci'}</p>
                      <p className="text-[11px] text-muted-foreground">{a.student?.email}</p>
                    </td>
                    <td className="py-3 pr-4">{a.quiz?.title || 'Test'}</td>
                    <td className="py-3 pr-4 font-bold">%{Math.round(Number(a.score))}</td>
                    <td className="py-3 pr-4">
                      <Badge variant={a.passed ? 'success' : 'destructive'}>
                        {a.passed ? 'Başarılı' : 'Başarısız'}
                      </Badge>
                    </td>
                    <td className="py-3 pr-4 text-muted-foreground">
                      {formatDuration(a.time_spent_seconds || 0)}
                    </td>
                    <td className="py-3 text-muted-foreground">{formatDate(a.completed_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
