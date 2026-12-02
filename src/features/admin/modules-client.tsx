'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { Plus, Edit3, Trash2, ArrowUp, ArrowDown, Layers } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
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
  createModule,
  deleteModule,
  moveModule,
  updateModule,
} from '@/features/admin/course-actions'
import { toast } from '@/hooks/use-toast'

interface ModuleItem {
  id: string
  course_id: string
  course_title: string
  title: string
  description: string | null
  order_index: number
  lesson_count: number
}

export function ModulesClient({
  initialModules,
  courses,
  isDemo,
}: {
  initialModules: ModuleItem[]
  courses: { id: string; title: string }[]
  isDemo: boolean
}) {
  const router = useRouter()
  const [modules, setModules] = React.useState(initialModules)
  const [courseFilter, setCourseFilter] = React.useState('Tümü')
  const [dialogOpen, setDialogOpen] = React.useState(false)
  const [editing, setEditing] = React.useState<ModuleItem | null>(null)
  const [courseId, setCourseId] = React.useState(courses[0]?.id ?? '')
  const [title, setTitle] = React.useState('')
  const [description, setDescription] = React.useState('')
  const [saving, setSaving] = React.useState(false)
  const [deleteTarget, setDeleteTarget] = React.useState<ModuleItem | null>(null)
  const [deleting, setDeleting] = React.useState(false)

  const visible = courseFilter === 'Tümü' ? modules : modules.filter((m) => m.course_id === courseFilter)

  const openCreate = () => {
    setEditing(null)
    setCourseId(courseFilter !== 'Tümü' ? courseFilter : courses[0]?.id ?? '')
    setTitle('')
    setDescription('')
    setDialogOpen(true)
  }

  const openEdit = (m: ModuleItem) => {
    setEditing(m)
    setCourseId(m.course_id)
    setTitle(m.title)
    setDescription(m.description ?? '')
    setDialogOpen(true)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (isDemo) {
      if (editing) {
        setModules((prev) =>
          prev.map((m) => (m.id === editing.id ? { ...m, title, description: description || null } : m))
        )
      } else {
        const cTitle = courses.find((c) => c.id === courseId)?.title ?? 'Kurs'
        setModules((prev) => [
          ...prev,
          {
            id: `demo-mod-${Date.now()}`,
            course_id: courseId,
            course_title: cTitle,
            title,
            description: description || null,
            order_index: prev.length + 1,
            lesson_count: 0,
          },
        ])
      }
      setDialogOpen(false)
      toast({ title: editing ? 'Modül Güncellendi (Demo)' : 'Modül Eklendi (Demo)' })
      return
    }

    setSaving(true)
    const res = editing
      ? await updateModule(editing.id, title, description || null)
      : await createModule({ course_id: courseId, title, description: description || undefined })
    setSaving(false)
    if (!res.ok) {
      toast({ title: 'İşlem Başarısız', description: res.error, variant: 'destructive' })
      return
    }
    setDialogOpen(false)
    toast({ title: res.message || 'Kaydedildi' })
    router.refresh()
  }

  const handleMove = async (id: string, dir: 'up' | 'down') => {
    if (isDemo) {
      toast({ title: 'Sıralama Güncellendi (Demo)' })
      return
    }
    const res = await moveModule(id, dir)
    if (!res.ok) {
      toast({ title: 'Taşınamadı', description: res.error, variant: 'destructive' })
      return
    }
    router.refresh()
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    if (isDemo) {
      setModules((prev) => prev.filter((m) => m.id !== deleteTarget.id))
      setDeleteTarget(null)
      toast({ title: 'Modül Silindi (Demo)' })
      return
    }
    setDeleting(true)
    const res = await deleteModule(deleteTarget.id)
    setDeleting(false)
    setDeleteTarget(null)
    if (!res.ok) {
      toast({ title: 'Silinemedi', description: res.error, variant: 'destructive' })
      return
    }
    setModules((prev) => prev.filter((m) => m.id !== deleteTarget.id))
    toast({ title: 'Modül Silindi' })
    router.refresh()
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-foreground">
            Modül Yönetimi
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Kurs müfredat modüllerini ekleyin, sıralayın veya güncelleyin.
          </p>
        </div>
        <Button
          type="button"
          onClick={openCreate}
          disabled={courses.length === 0}
          className="bg-royal-600 hover:bg-royal-700 text-white rounded-xl font-bold shrink-0"
        >
          <Plus className="h-4 w-4 mr-1.5" /> Yeni Modül Ekle
        </Button>
      </div>

      <div className="flex items-center gap-3">
        <Label htmlFor="mod-course-filter" className="text-xs font-semibold">
          Kursa Göre Filtrele:
        </Label>
        <select
          id="mod-course-filter"
          value={courseFilter}
          onChange={(e) => setCourseFilter(e.target.value)}
          className="h-10 rounded-xl border border-input bg-background px-3 text-sm max-w-md"
        >
          <option value="Tümü">Tüm Kurslar ({modules.length})</option>
          {courses.map((c) => (
            <option key={c.id} value={c.id}>
              {c.title}
            </option>
          ))}
        </select>
      </div>

      {visible.length === 0 ? (
        <div className="p-12 rounded-3xl border border-border/70 bg-card text-center space-y-3">
          <Layers className="h-9 w-9 text-muted-foreground mx-auto" />
          <p className="text-sm text-muted-foreground">Henüz modül bulunmuyor.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {visible.map((m) => (
            <div
              key={m.id}
              className="p-5 rounded-2xl border border-border/80 bg-card shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="royal">{m.course_title}</Badge>
                  <Badge variant="outline">Sıra #{m.order_index}</Badge>
                  <span className="text-xs text-muted-foreground">{m.lesson_count} ders</span>
                </div>
                <h2 className="font-display font-bold text-base text-foreground">{m.title}</h2>
                {m.description && <p className="text-xs text-muted-foreground">{m.description}</p>}
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  aria-label="Yukarı taşı"
                  onClick={() => void handleMove(m.id, 'up')}
                  className="h-8 w-8"
                >
                  <ArrowUp className="h-4 w-4" />
                </Button>
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  aria-label="Aşağı taşı"
                  onClick={() => void handleMove(m.id, 'down')}
                  className="h-8 w-8"
                >
                  <ArrowDown className="h-4 w-4" />
                </Button>
                <Button type="button" size="sm" variant="outline" onClick={() => openEdit(m)} className="rounded-xl">
                  <Edit3 className="h-3.5 w-3.5 mr-1" /> Düzenle
                </Button>
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  aria-label="Modülü sil"
                  onClick={() => setDeleteTarget(m)}
                  className="h-8 w-8 text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="rounded-3xl max-w-md">
          <form onSubmit={handleSave} className="space-y-4">
            <DialogHeader>
              <DialogTitle className="font-display">
                {editing ? 'Modülü Düzenle' : 'Yeni Modül Oluştur'}
              </DialogTitle>
            </DialogHeader>
            {!editing && (
              <div className="space-y-1.5">
                <Label htmlFor="m-course">Kurs *</Label>
                <select
                  id="m-course"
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
            )}
            <div className="space-y-1.5">
              <Label htmlFor="m-title">Modül Başlığı *</Label>
              <Input
                id="m-title"
                required
                minLength={2}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Örn: Modül 1: Temel İletişim"
                className="rounded-xl"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="m-desc">Açıklama</Label>
              <Textarea
                id="m-desc"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="rounded-xl"
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)} className="rounded-xl">
                İptal
              </Button>
              <Button type="submit" isLoading={saving} className="bg-royal-600 hover:bg-royal-700 text-white rounded-xl font-bold">
                Kaydet
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title="Modülü Sil?"
        description={`"${deleteTarget?.title}" modülü ve içindeki tüm dersler silinecektir.`}
        confirmLabel="Sil"
        destructive
        loading={deleting}
        onConfirm={handleDelete}
      />
    </div>
  )
}
