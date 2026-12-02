'use client'

import * as React from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Plus, Search, Trash2, UserCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import {
  enrollStudent,
  removeEnrollment,
  setEnrollmentStatus,
} from '@/features/admin/course-actions'
import { formatDate } from '@/lib/utils'
import { toast } from '@/hooks/use-toast'

interface EnrollmentItem {
  id: string
  student_id: string
  course_id: string
  status: 'active' | 'completed' | 'suspended'
  enrolled_at: string
  student: { full_name: string | null; email: string } | null
  course: { title: string } | null
}

const STATUS_STYLE: Record<string, { label: string; variant: 'success' | 'royal' | 'destructive' }> = {
  active: { label: 'Aktif', variant: 'royal' },
  completed: { label: 'Tamamlandı', variant: 'success' },
  suspended: { label: 'Askıda', variant: 'destructive' },
}

export function EnrollmentsClient({
  initialItems,
  students,
  courses,
  isDemo,
}: {
  initialItems: EnrollmentItem[]
  students: { id: string; full_name: string | null; email: string }[]
  courses: { id: string; title: string }[]
  isDemo: boolean
}) {
  const router = useRouter()
  const [items, setItems] = React.useState(initialItems)
  const [query, setQuery] = React.useState('')
  const [statusFilter, setStatusFilter] = React.useState('Tümü')
  const [dialogOpen, setDialogOpen] = React.useState(false)
  const [studentId, setStudentId] = React.useState(students[0]?.id ?? '')
  const [courseId, setCourseId] = React.useState(courses[0]?.id ?? '')
  const [saving, setSaving] = React.useState(false)
  const [deleteTarget, setDeleteTarget] = React.useState<EnrollmentItem | null>(null)
  const [deleting, setDeleting] = React.useState(false)

  const filtered = React.useMemo(() => {
    const q = query.trim().toLocaleLowerCase('tr')
    return items.filter((e) => {
      const mS = statusFilter === 'Tümü' || e.status === statusFilter
      const mQ =
        !q ||
        (e.student?.full_name ?? '').toLocaleLowerCase('tr').includes(q) ||
        (e.student?.email ?? '').toLocaleLowerCase('tr').includes(q) ||
        (e.course?.title ?? '').toLocaleLowerCase('tr').includes(q)
      return mS && mQ
    })
  }, [items, query, statusFilter])

  const handleEnroll = async (e: React.FormEvent) => {
    e.preventDefault()
    if (isDemo) {
      const stu = students.find((s) => s.id === studentId)
      const crs = courses.find((c) => c.id === courseId)
      setItems((prev) => [
        {
          id: `demo-enr-${Date.now()}`,
          student_id: studentId,
          course_id: courseId,
          status: 'active',
          enrolled_at: new Date().toISOString(),
          student: stu ? { full_name: stu.full_name, email: stu.email } : null,
          course: crs ? { title: crs.title } : null,
        },
        ...prev,
      ])
      setDialogOpen(false)
      toast({ title: 'Kayıt Atandı (Demo)' })
      return
    }
    setSaving(true)
    const res = await enrollStudent({ student_id: studentId, course_id: courseId })
    setSaving(false)
    if (!res.ok) {
      toast({ title: 'Atama Yapılamadı', description: res.error, variant: 'destructive' })
      return
    }
    setDialogOpen(false)
    toast({ title: 'Kayıt Atandı', description: res.message })
    router.refresh()
  }

  const handleStatusChange = async (id: string, status: 'active' | 'completed' | 'suspended') => {
    if (isDemo) {
      setItems((prev) => prev.map((x) => (x.id === id ? { ...x, status } : x)))
      toast({ title: 'Durum Güncellendi (Demo)' })
      return
    }
    const res = await setEnrollmentStatus(id, status)
    if (!res.ok) {
      toast({ title: 'Güncellenemedi', description: res.error, variant: 'destructive' })
      return
    }
    setItems((prev) => prev.map((x) => (x.id === id ? { ...x, status } : x)))
    toast({ title: 'Kayıt Durumu Güncellendi' })
    router.refresh()
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    if (isDemo) {
      setItems((prev) => prev.filter((x) => x.id !== deleteTarget.id))
      setDeleteTarget(null)
      toast({ title: 'Kayıt Kaldırıldı (Demo)' })
      return
    }
    setDeleting(true)
    const res = await removeEnrollment(deleteTarget.id)
    setDeleting(false)
    setDeleteTarget(null)
    if (!res.ok) {
      toast({ title: 'Kaldırılamadı', description: res.error, variant: 'destructive' })
      return
    }
    setItems((prev) => prev.filter((x) => x.id !== deleteTarget.id))
    toast({ title: 'Kayıt Kaldırıldı' })
    router.refresh()
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-foreground">
            Kayıt Atamaları
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Öğrencilere kurs erişimi tanımlayın, kayıt durumlarını güncelleyin veya iptal edin.
          </p>
        </div>
        <Button
          type="button"
          onClick={() => setDialogOpen(true)}
          disabled={students.length === 0 || courses.length === 0}
          className="bg-royal-600 hover:bg-royal-700 text-white rounded-xl font-bold shrink-0"
        >
          <Plus className="h-4 w-4 mr-1.5" /> Yeni Kayıt Ata
        </Button>
      </div>

      <div className="p-4 rounded-2xl border border-border/80 bg-card flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Öğrenci veya kurs ara..."
            className="pl-10 rounded-xl"
          />
        </div>
        <select
          aria-label="Kayıt durumu filtresi"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-10 rounded-xl border border-input bg-background px-3 text-sm"
        >
          <option value="Tümü">Tüm Durumlar</option>
          <option value="active">Aktif</option>
          <option value="completed">Tamamlandı</option>
          <option value="suspended">Askıda</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="p-12 rounded-3xl border border-border/70 bg-card text-center space-y-3">
          <UserCheck className="h-9 w-9 text-muted-foreground mx-auto" />
          <p className="text-sm text-muted-foreground">Kayıt bulunamadı.</p>
        </div>
      ) : (
        <div className="rounded-3xl border border-border/80 bg-card overflow-x-auto shadow-sm">
          <table className="w-full text-sm text-left">
            <thead className="bg-muted/40 text-xs uppercase text-muted-foreground border-b border-border/60">
              <tr>
                <th className="px-5 py-3.5">Öğrenci</th>
                <th className="px-5 py-3.5">Kurs</th>
                <th className="px-5 py-3.5">Durum</th>
                <th className="px-5 py-3.5">Kayıt Tarihi</th>
                <th className="px-5 py-3.5 text-right">İşlem</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {filtered.map((item) => {
                const st = STATUS_STYLE[item.status] ?? STATUS_STYLE.active
                return (
                  <tr key={item.id} className="hover:bg-muted/20">
                    <td className="px-5 py-4">
                      <Link
                        href={`/admin/ogrenciler/${item.student_id}`}
                        className="font-bold text-foreground hover:text-royal-600"
                      >
                        {item.student?.full_name || 'Öğrenci'}
                      </Link>
                      <p className="text-xs text-muted-foreground">{item.student?.email}</p>
                    </td>
                    <td className="px-5 py-4 font-medium">{item.course?.title || 'Kurs'}</td>
                    <td className="px-5 py-4">
                      <Badge variant={st.variant}>{st.label}</Badge>
                    </td>
                    <td className="px-5 py-4 text-xs text-muted-foreground">
                      {formatDate(item.enrolled_at)}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <select
                          aria-label="Kayıt durumu değiştir"
                          value={item.status}
                          onChange={(e) =>
                            void handleStatusChange(
                              item.id,
                              e.target.value as 'active' | 'completed' | 'suspended'
                            )
                          }
                          className="h-8 rounded-lg border border-input bg-background px-2 text-xs"
                        >
                          <option value="active">Aktif</option>
                          <option value="completed">Tamamlandı</option>
                          <option value="suspended">Askıda</option>
                        </select>
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          aria-label="Kaydı sil"
                          onClick={() => setDeleteTarget(item)}
                          className="h-8 w-8 text-muted-foreground hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="rounded-3xl max-w-md">
          <form onSubmit={handleEnroll} className="space-y-4">
            <DialogHeader>
              <DialogTitle className="font-display">Öğrenciyi Kursa Kaydet</DialogTitle>
            </DialogHeader>
            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="enr-stu">Öğrenci *</Label>
                <select
                  id="enr-stu"
                  required
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  className="flex h-10 w-full rounded-xl border border-input bg-background px-3 text-sm"
                >
                  {students.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.full_name || s.email} ({s.email})
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="enr-crs">Kurs *</Label>
                <select
                  id="enr-crs"
                  required
                  value={courseId}
                  onChange={(e) => setCourseId(e.target.value)}
                  className="flex h-10 w-full rounded-xl border border-input bg-background px-3 text-sm"
                >
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)} className="rounded-xl">
                İptal
              </Button>
              <Button type="submit" isLoading={saving} className="bg-royal-600 hover:bg-royal-700 text-white rounded-xl font-bold">
                Kayıt Oluştur
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title="Kurs Kaydını Kaldır?"
        description="Öğrencinin bu kursa erişimi sonlandırılacaktır."
        confirmLabel="Kaldır"
        destructive
        loading={deleting}
        onConfirm={handleDelete}
      />
    </div>
  )
}
