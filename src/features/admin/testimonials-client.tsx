'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { CheckCircle2, EyeOff, Plus, Star, Trash2, MessageSquare } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import {
  deleteTestimonial,
  saveTestimonial,
  setTestimonialApproval,
} from '@/features/admin/content-actions'
import { formatDate } from '@/lib/utils'
import { toast } from '@/hooks/use-toast'

interface TestimonialItem {
  id: string
  student_name: string
  student_title: string | null
  content: string
  rating: number
  course_id: string | null
  course_title: string | null
  is_approved: boolean
  created_at: string
}

export function TestimonialsAdminClient({
  initialItems,
  courses,
  isDemo,
}: {
  initialItems: TestimonialItem[]
  courses: { id: string; title: string }[]
  isDemo: boolean
}) {
  const router = useRouter()
  const [items, setItems] = React.useState(initialItems)
  const [filter, setFilter] = React.useState<'all' | 'pending' | 'approved'>('all')
  const [dialogOpen, setDialogOpen] = React.useState(false)
  const [name, setName] = React.useState('')
  const [title, setTitle] = React.useState('')
  const [content, setContent] = React.useState('')
  const [rating, setRating] = React.useState('5')
  const [courseId, setCourseId] = React.useState('')
  const [approved, setApproved] = React.useState(true)
  const [saving, setSaving] = React.useState(false)
  const [deleteTarget, setDeleteTarget] = React.useState<TestimonialItem | null>(null)
  const [deleting, setDeleting] = React.useState(false)

  const visible = items.filter((t) => {
    if (filter === 'pending') return !t.is_approved
    if (filter === 'approved') return t.is_approved
    return true
  })

  const handleToggleApproval = async (id: string, nextVal: boolean) => {
    if (isDemo) {
      setItems((prev) => prev.map((t) => (t.id === id ? { ...t, is_approved: nextVal } : t)))
      toast({ title: nextVal ? 'Yorum Onaylandı (Demo)' : 'Yayından Kaldırıldı (Demo)' })
      return
    }
    const res = await setTestimonialApproval(id, nextVal)
    if (!res.ok) {
      toast({ title: 'Güncellenemedi', description: res.error, variant: 'destructive' })
      return
    }
    setItems((prev) => prev.map((t) => (t.id === id ? { ...t, is_approved: nextVal } : t)))
    toast({ title: res.message || 'Güncellendi' })
    router.refresh()
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (isDemo) {
      const crs = courses.find((c) => c.id === courseId)
      setItems((prev) => [
        {
          id: `demo-t-${Date.now()}`,
          student_name: name,
          student_title: title || null,
          content,
          rating: Number(rating),
          course_id: courseId || null,
          course_title: crs?.title ?? null,
          is_approved: approved,
          created_at: new Date().toISOString(),
        },
        ...prev,
      ])
      setDialogOpen(false)
      setName('')
      setTitle('')
      setContent('')
      toast({ title: 'Yorum Eklendi (Demo)' })
      return
    }
    setSaving(true)
    const res = await saveTestimonial(null, {
      student_name: name,
      student_title: title,
      content,
      rating: Number(rating),
      course_id: courseId || null,
      is_approved: approved,
    })
    setSaving(false)
    if (!res.ok) {
      toast({ title: 'Yorum Kaydedilemedi', description: res.error, variant: 'destructive' })
      return
    }
    setDialogOpen(false)
    setName('')
    setTitle('')
    setContent('')
    toast({ title: 'Yorum Eklendi' })
    router.refresh()
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    if (isDemo) {
      setItems((prev) => prev.filter((t) => t.id !== deleteTarget.id))
      setDeleteTarget(null)
      toast({ title: 'Yorum Silindi (Demo)' })
      return
    }
    setDeleting(true)
    const res = await deleteTestimonial(deleteTarget.id)
    setDeleting(false)
    setDeleteTarget(null)
    if (!res.ok) {
      toast({ title: 'Silinemedi', description: res.error, variant: 'destructive' })
      return
    }
    setItems((prev) => prev.filter((t) => t.id !== deleteTarget.id))
    toast({ title: 'Yorum Silindi' })
    router.refresh()
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-foreground">
            Öğrenci Yorumları Onay Masası
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Yalnızca onaylanan yorumlar ana sayfada ve yorumlar sayfasında yayınlanır.
          </p>
        </div>
        <Button
          type="button"
          onClick={() => setDialogOpen(true)}
          className="bg-royal-600 hover:bg-royal-700 text-white rounded-xl font-bold shrink-0"
        >
          <Plus className="h-4 w-4 mr-1.5" /> Manuel Yorum Ekle
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        {(
          [
            { key: 'all', label: `Tümü (${items.length})` },
            { key: 'pending', label: `Onay Bekleyen (${items.filter((i) => !i.is_approved).length})` },
            { key: 'approved', label: `Onaylı (${items.filter((i) => i.is_approved).length})` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilter(tab.key)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors ${
              filter === tab.key ? 'bg-royal-600 text-white' : 'bg-muted text-muted-foreground'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="p-12 rounded-3xl border border-border/70 bg-card text-center space-y-2">
          <MessageSquare className="h-9 w-9 text-muted-foreground mx-auto" />
          <p className="text-sm text-muted-foreground">Bu filtrede yorum bulunmuyor.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {visible.map((t) => (
            <div
              key={t.id}
              className="p-6 rounded-3xl border border-border/80 bg-card shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={t.is_approved ? 'success' : 'gold'}>
                    {t.is_approved ? 'Yayında' : 'Onay Bekliyor'}
                  </Badge>
                  <span className="inline-flex items-center gap-0.5 text-gold-500">
                    {Array.from({ length: t.rating }).map((_, i) => (
                      <Star key={i} className="h-3.5 w-3.5 fill-gold-500" />
                    ))}
                  </span>
                  {t.course_title && <Badge variant="outline">{t.course_title}</Badge>}
                  <span className="text-xs text-muted-foreground">{formatDate(t.created_at)}</span>
                </div>
                <p className="text-sm text-foreground/90 italic">&ldquo;{t.content}&rdquo;</p>
                <p className="text-xs font-bold text-foreground">
                  {t.student_name}
                  {t.student_title ? (
                    <span className="font-normal text-muted-foreground"> — {t.student_title}</span>
                  ) : null}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {t.is_approved ? (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => void handleToggleApproval(t.id, false)}
                    className="rounded-xl"
                  >
                    <EyeOff className="h-3.5 w-3.5 mr-1" /> Gizle
                  </Button>
                ) : (
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => void handleToggleApproval(t.id, true)}
                    className="bg-green-600 hover:bg-green-700 text-white rounded-xl font-bold"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 mr-1" /> Onayla
                  </Button>
                )}
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  aria-label="Yorumu sil"
                  onClick={() => setDeleteTarget(t)}
                  className="h-9 w-9 text-muted-foreground hover:text-destructive"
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
          <form onSubmit={handleCreate} className="space-y-4">
            <DialogHeader>
              <DialogTitle className="font-display">Yeni Öğrenci Yorumu Ekle</DialogTitle>
            </DialogHeader>
            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="t-name">Öğrenci Adı *</Label>
                <Input id="t-name" required minLength={2} value={name} onChange={(e) => setName(e.target.value)} className="rounded-xl" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="t-title">Ünvan / Meslek</Label>
                <Input id="t-title" value={title} onChange={(e) => setTitle(e.target.value)} className="rounded-xl" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="t-course">Kurs</Label>
                  <select
                    id="t-course"
                    value={courseId}
                    onChange={(e) => setCourseId(e.target.value)}
                    className="flex h-10 w-full rounded-xl border border-input bg-background px-3 text-sm"
                  >
                    <option value="">Genel</option>
                    {courses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="t-rate">Puan</Label>
                  <select
                    id="t-rate"
                    value={rating}
                    onChange={(e) => setRating(e.target.value)}
                    className="flex h-10 w-full rounded-xl border border-input bg-background px-3 text-sm"
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {n} Yıldız
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="t-content">Yorum *</Label>
                <Textarea id="t-content" required minLength={10} rows={4} value={content} onChange={(e) => setContent(e.target.value)} className="rounded-xl" />
              </div>
              <div className="flex items-center gap-2">
                <Switch id="t-app" checked={approved} onCheckedChange={setApproved} />
                <Label htmlFor="t-app" className="text-xs cursor-pointer">
                  Hemen yayınla (Onaylı)
                </Label>
              </div>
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
        title="Yorumu Sil?"
        description="Bu öğrenci yorumu kalıcı olarak silinecektir."
        confirmLabel="Sil"
        destructive
        loading={deleting}
        onConfirm={handleDelete}
      />
    </div>
  )
}
