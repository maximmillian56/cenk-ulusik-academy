'use client'

import * as React from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Plus, Search, Edit3, Trash2, BookOpen, ExternalLink } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { deleteCourse, setCourseStatus } from '@/features/admin/course-actions'
import { toast } from '@/hooks/use-toast'

interface AdminCourseItem {
  id: string
  title: string
  slug: string
  cefr_level: string | null
  status: 'draft' | 'published' | 'archived'
  is_free: boolean
  module_count: number
  lesson_count: number
  enrollment_count: number
  completion_rate: number | null
}

const STATUS_BADGE: Record<string, { label: string; variant: 'success' | 'gold' | 'outline' }> = {
  published: { label: 'Yayında', variant: 'success' },
  draft: { label: 'Taslak', variant: 'gold' },
  archived: { label: 'Arşivlendi', variant: 'outline' },
}

export function CoursesListClient({
  initialCourses,
  isDemo,
}: {
  initialCourses: AdminCourseItem[]
  isDemo: boolean
}) {
  const router = useRouter()
  const [courses, setCourses] = React.useState(initialCourses)
  const [query, setQuery] = React.useState('')
  const [statusFilter, setStatusFilter] = React.useState('Tümü')
  const [deleteTarget, setDeleteTarget] = React.useState<AdminCourseItem | null>(null)
  const [deleting, setDeleting] = React.useState(false)

  const filtered = React.useMemo(() => {
    const q = query.trim().toLocaleLowerCase('tr')
    return courses.filter((c) => {
      const mQ = !q || c.title.toLocaleLowerCase('tr').includes(q)
      const mS = statusFilter === 'Tümü' || c.status === statusFilter
      return mQ && mS
    })
  }, [courses, query, statusFilter])

  const handleStatusChange = async (id: string, status: 'draft' | 'published' | 'archived') => {
    if (isDemo) {
      setCourses((prev) => prev.map((c) => (c.id === id ? { ...c, status } : c)))
      toast({ title: 'Kurs Durumu Güncellendi (Demo)' })
      return
    }
    const res = await setCourseStatus(id, status)
    if (!res.ok) {
      toast({ title: 'Güncellenemedi', description: res.error, variant: 'destructive' })
      return
    }
    setCourses((prev) => prev.map((c) => (c.id === id ? { ...c, status } : c)))
    toast({ title: 'Kurs Durumu Güncellendi' })
    router.refresh()
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    if (isDemo) {
      setCourses((prev) => prev.filter((c) => c.id !== deleteTarget.id))
      setDeleteTarget(null)
      toast({ title: 'Kurs Silindi (Demo)' })
      return
    }
    setDeleting(true)
    const res = await deleteCourse(deleteTarget.id)
    setDeleting(false)
    setDeleteTarget(null)
    if (!res.ok) {
      toast({ title: 'Silinemedi', description: res.error, variant: 'destructive' })
      return
    }
    setCourses((prev) => prev.filter((c) => c.id !== deleteTarget.id))
    toast({ title: 'Kurs Silindi' })
    router.refresh()
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-foreground">
            Kurs Yönetimi
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Kurs oluşturun, müfredatı düzenleyin ve yayın durumlarını yönetin.
          </p>
        </div>
        <Button asChild className="bg-royal-600 hover:bg-royal-700 text-white rounded-xl font-bold shrink-0">
          <Link href="/admin/kurslar/yeni">
            <Plus className="h-4 w-4 mr-1.5" /> Yeni Kurs Ekle
          </Link>
        </Button>
      </div>

      <div className="p-4 rounded-2xl border border-border/80 bg-card flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Kurs ara..."
            className="pl-10 rounded-xl"
          />
        </div>
        <select
          aria-label="Durum filtresi"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-10 rounded-xl border border-input bg-background px-3 text-sm"
        >
          <option value="Tümü">Tüm Durumlar</option>
          <option value="published">Yayında</option>
          <option value="draft">Taslak</option>
          <option value="archived">Arşivlendi</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="p-12 rounded-3xl border border-border/70 bg-card text-center space-y-3">
          <BookOpen className="h-9 w-9 text-muted-foreground mx-auto" />
          <p className="text-sm text-muted-foreground">Kurs bulunamadı.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((c) => {
            const st = STATUS_BADGE[c.status] ?? STATUS_BADGE.draft
            return (
              <div
                key={c.id}
                className="p-5 rounded-3xl border border-border/80 bg-card shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    {c.cefr_level && <Badge variant="gold">{c.cefr_level}</Badge>}
                    <Badge variant={st.variant}>{st.label}</Badge>
                    {c.is_free && <Badge variant="outline">Ücretsiz</Badge>}
                  </div>
                  <h2 className="font-display font-bold text-base sm:text-lg text-foreground">
                    {c.title}
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    {c.module_count} Modül • {c.lesson_count} Ders • {c.enrollment_count} Öğrenci
                    {c.completion_rate !== null ? ` • %${c.completion_rate} Tamamlama` : ''}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <select
                    aria-label="Kurs yayın durumu"
                    value={c.status}
                    onChange={(e) =>
                      void handleStatusChange(
                        c.id,
                        e.target.value as 'draft' | 'published' | 'archived'
                      )
                    }
                    className="h-9 rounded-xl border border-input bg-background px-2.5 text-xs"
                  >
                    <option value="published">Yayında</option>
                    <option value="draft">Taslak</option>
                    <option value="archived">Arşiv</option>
                  </select>
                  <Button asChild size="sm" variant="outline" className="rounded-xl">
                    <Link href={`/kurslar/${c.slug}`} target="_blank">
                      <ExternalLink className="h-3.5 w-3.5 mr-1" /> Gör
                    </Link>
                  </Button>
                  <Button asChild size="sm" className="bg-royal-600 hover:bg-royal-700 text-white rounded-xl">
                    <Link href={`/admin/kurslar/${c.id}/duzenle`}>
                      <Edit3 className="h-3.5 w-3.5 mr-1" /> Düzenle
                    </Link>
                  </Button>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    aria-label="Kursu sil"
                    onClick={() => setDeleteTarget(c)}
                    className="h-9 w-9 text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title="Kursu Silmek İstiyor musunuz?"
        description={`"${deleteTarget?.title}" kursu ve bağlı tüm modül/ders kayıtları kalıcı olarak silinecektir.`}
        confirmLabel="Kursu Sil"
        destructive
        loading={deleting}
        onConfirm={handleDelete}
      />
    </div>
  )
}
