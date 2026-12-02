import Link from 'next/link'
import {
  Users,
  BookOpen,
  UserCheck,
  FileText,
  TrendingUp,
  Plus,
  Activity,
  HelpCircle,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { requireAdmin } from '@/lib/auth'
import { getAdminStats } from '@/services/admin'
import { formatRelativeTime } from '@/lib/utils'

const APP_STATUS_MAP: Record<string, { label: string; variant: 'gold' | 'royal' | 'success' | 'destructive' }> = {
  pending: { label: 'Bekliyor', variant: 'gold' },
  reviewed: { label: 'İncelendi', variant: 'royal' },
  accepted: { label: 'Onaylandı', variant: 'success' },
  rejected: { label: 'Reddedildi', variant: 'destructive' },
}

export default async function AdminDashboardPage() {
  await requireAdmin('/admin/panel')
  const stats = await getAdminStats()
  const maxGrowth = Math.max(1, ...stats.growth.map((m) => m.students))

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-foreground">
            Yönetici Genel Bakış
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Platform metrikleri, son başvurular, büyüme trendi ve denetim kayıtları.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Button asChild className="bg-royal-600 hover:bg-royal-700 text-white rounded-xl font-bold">
            <Link href="/admin/kurslar/yeni">
              <Plus className="h-4 w-4 mr-1.5" /> Yeni Kurs
            </Link>
          </Button>
          <Button asChild variant="outline" className="rounded-xl">
            <Link href="/admin/testler/yeni">
              <HelpCircle className="h-4 w-4 mr-1.5" /> Yeni Test
            </Link>
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="p-5 rounded-2xl border border-border/80 bg-card shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-royal-50 dark:bg-royal-950 text-royal-600 dark:text-royal-400 flex items-center justify-center shrink-0">
            <Users className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-muted-foreground">Toplam Öğrenci</p>
            <p className="font-display text-2xl font-black text-foreground">{stats.students}</p>
            <p className="text-[11px] text-muted-foreground">{stats.activeEnrollments} aktif kayıt</p>
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-border/80 bg-card shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gold-50 dark:bg-gold-950 text-gold-600 dark:text-gold-400 flex items-center justify-center shrink-0">
            <BookOpen className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-muted-foreground">Yayında Kurs</p>
            <p className="font-display text-2xl font-black text-foreground">{stats.publishedCourses}</p>
            <p className="text-[11px] text-muted-foreground">{stats.lessons} toplam ders</p>
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-border/80 bg-card shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-green-50 dark:bg-green-950/60 text-green-600 dark:text-green-400 flex items-center justify-center shrink-0">
            <UserCheck className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-muted-foreground">Tamamlama Oranı</p>
            <p className="font-display text-2xl font-black text-foreground">
              {stats.completionRate !== null ? `%${stats.completionRate}` : '—'}
            </p>
            <p className="text-[11px] text-muted-foreground">{stats.attempts} tamamlanan sınav</p>
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-border/80 bg-card shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
            <FileText className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-muted-foreground">Bekleyen Başvuru</p>
            <p className="font-display text-2xl font-black text-foreground">{stats.pendingApps}</p>
            <Link href="/admin/basvurular" className="text-[11px] text-royal-600 dark:text-royal-400 font-semibold hover:underline">
              İncele →
            </Link>
          </div>
        </div>
      </div>

      {/* Growth & Course Engagement */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 p-6 rounded-3xl border border-border/80 bg-card shadow-sm space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-lg text-foreground flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-royal-600" />
              Son 6 Ay Kayıt Trendi
            </h2>
            <Link href="/admin/raporlar" className="text-xs font-bold text-royal-600 hover:underline">
              Detaylı Rapor →
            </Link>
          </div>

          <div className="h-44 flex items-end gap-3 pt-4">
            {stats.growth.map((m) => {
              const h = m.students === 0 ? 6 : Math.max(16, Math.round((m.students / maxGrowth) * 100))
              return (
                <div key={m.key} className="flex-1 flex flex-col items-center justify-end gap-2 h-full">
                  <span className="text-xs font-bold text-foreground">{m.students}</span>
                  <div className="w-full flex-1 flex items-end">
                    <div
                      style={{ height: `${h}%` }}
                      className="w-full rounded-t-xl bg-gradient-to-t from-royal-600 to-royal-400"
                    />
                  </div>
                  <span className="text-xs text-muted-foreground">{m.label}</span>
                </div>
              )
            })}
          </div>
        </div>

        <div className="lg:col-span-5 p-6 rounded-3xl border border-border/80 bg-card shadow-sm space-y-4">
          <h2 className="font-display font-bold text-lg text-foreground">Kurs Katılımı</h2>
          {stats.engagement.length === 0 ? (
            <p className="text-xs text-muted-foreground py-8 text-center">Henüz yayınlanmış kurs yok.</p>
          ) : (
            <div className="space-y-3">
              {stats.engagement.slice(0, 5).map((c, idx) => (
                <div key={idx} className="p-3 rounded-2xl bg-muted/40 flex items-center justify-between gap-3 text-xs">
                  <span className="font-semibold text-foreground truncate">{c.name}</span>
                  <div className="flex items-center gap-2 shrink-0">
                    <Badge variant="royal">{c.enrollments} kayıt</Badge>
                    <Badge variant="success">{c.completed} biten</Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Applications & Recent Audit Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 p-6 rounded-3xl border border-border/80 bg-card shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-lg text-foreground">Son Kurs Başvuruları</h2>
            <Link href="/admin/basvurular" className="text-xs font-bold text-royal-600 hover:underline">
              Tüm Başvurular →
            </Link>
          </div>
          {stats.recentApplications.length === 0 ? (
            <p className="text-xs text-muted-foreground py-8 text-center">Henüz başvuru yok.</p>
          ) : (
            <div className="space-y-2.5">
              {stats.recentApplications.map((app) => {
                const st = APP_STATUS_MAP[app.status] ?? APP_STATUS_MAP.pending
                return (
                  <div
                    key={app.id}
                    className="p-4 rounded-2xl border border-border/60 bg-muted/20 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div>
                      <p className="font-bold text-sm text-foreground">{app.full_name}</p>
                      <p className="text-xs text-muted-foreground">
                        {app.interested_course || 'Genel Bilgi'} • {app.email}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Badge variant={st.variant}>{st.label}</Badge>
                      <Button asChild size="sm" variant="outline" className="rounded-xl text-xs h-8">
                        <Link href="/admin/basvurular">İncele</Link>
                      </Button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 p-6 rounded-3xl border border-border/80 bg-card shadow-sm space-y-4">
          <h2 className="font-display font-bold text-lg text-foreground flex items-center gap-2">
            <Activity className="h-4 w-4 text-royal-600" />
            Son Sistem Hareketleri
          </h2>
          {stats.activity.length === 0 ? (
            <p className="text-xs text-muted-foreground py-8 text-center">Henüz işlem kaydı yok.</p>
          ) : (
            <div className="space-y-2.5">
              {stats.activity.map((a) => (
                <div key={a.id} className="p-3 rounded-2xl bg-muted/40 flex items-center justify-between gap-2 text-xs">
                  <div>
                    <p className="font-mono font-semibold text-foreground">{a.action}</p>
                    {a.entity_type && <span className="text-[11px] text-muted-foreground">{a.entity_type}</span>}
                  </div>
                  <span className="text-[11px] text-muted-foreground shrink-0">
                    {formatRelativeTime(a.created_at)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
