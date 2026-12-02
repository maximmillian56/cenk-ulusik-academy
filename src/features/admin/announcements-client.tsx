'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { Megaphone, Send, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { deleteAnnouncement, saveAnnouncement } from '@/features/admin/content-actions'
import { formatDate } from '@/lib/utils'
import { toast } from '@/hooks/use-toast'

interface AnnouncementItem {
  id: string
  title: string
  content: string
  target_audience: 'all' | 'students' | 'specific'
  course_id: string | null
  is_published: boolean
  created_at: string
  course: { title: string } | null
}

export function AnnouncementsClient({
  initialItems,
  courses,
  isDemo,
}: {
  initialItems: AnnouncementItem[]
  courses: { id: string; title: string }[]
  isDemo: boolean
}) {
  const router = useRouter()
  const [items, setItems] = React.useState(initialItems)
  const [title, setTitle] = React.useState('')
  const [content, setContent] = React.useState('')
  const [courseId, setCourseId] = React.useState('')
  const [isPublished, setIsPublished] = React.useState(true)
  const [saving, setSaving] = React.useState(false)
  const [deleteTarget, setDeleteTarget] = React.useState<AnnouncementItem | null>(null)
  const [deleting, setDeleting] = React.useState(false)

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (isDemo) {
      const crs = courses.find((c) => c.id === courseId)
      setItems((prev) => [
        {
          id: `demo-ann-${Date.now()}`,
          title,
          content,
          target_audience: courseId ? 'specific' : 'students',
          course_id: courseId || null,
          is_published: isPublished,
          created_at: new Date().toISOString(),
          course: crs ? { title: crs.title } : null,
        },
        ...prev,
      ])
      setTitle('')
      setContent('')
      setCourseId('')
      toast({ title: 'Duyuru Yayınlandı (Demo)' })
      return
    }
    setSaving(true)
    const res = await saveAnnouncement(null, {
      title,
      content,
      target_audience: courseId ? 'specific' : 'students',
      course_id: courseId || null,
      is_published: isPublished,
    })
    setSaving(false)
    if (!res.ok) {
      toast({ title: 'Duyuru Kaydedilemedi', description: res.error, variant: 'destructive' })
      return
    }
    setTitle('')
    setContent('')
    setCourseId('')
    toast({ title: 'Başarılı', description: res.message })
    router.refresh()
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    if (isDemo) {
      setItems((prev) => prev.filter((x) => x.id !== deleteTarget.id))
      setDeleteTarget(null)
      toast({ title: 'Duyuru Silindi (Demo)' })
      return
    }
    setDeleting(true)
    const res = await deleteAnnouncement(deleteTarget.id)
    setDeleting(false)
    setDeleteTarget(null)
    if (!res.ok) {
      toast({ title: 'Silinemedi', description: res.error, variant: 'destructive' })
      return
    }
    setItems((prev) => prev.filter((x) => x.id !== deleteTarget.id))
    toast({ title: 'Duyuru Silindi' })
    router.refresh()
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-foreground">
          Duyuru Yönetimi
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Yayınlanan duyurular hedef öğrencilerin bildirim kutusuna otomatik olarak iletilir.
        </p>
      </div>

      <form
        onSubmit={handleCreate}
        className="p-6 sm:p-8 rounded-3xl border border-border/80 bg-card shadow-sm space-y-4"
      >
        <h2 className="font-display font-bold text-lg text-foreground">Yeni Duyuru Yayınla</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="ann-title">Duyuru Başlığı *</Label>
            <Input
              id="ann-title"
              required
              minLength={3}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Örn: Canlı Soru-Cevap Etkinliği!"
              className="rounded-xl"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="ann-course">Hedef Kitle</Label>
            <select
              id="ann-course"
              value={courseId}
              onChange={(e) => setCourseId(e.target.value)}
              className="flex h-10 w-full rounded-xl border border-input bg-background px-3 text-sm"
            >
              <option value="">Tüm Öğrenciler</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  Sadece: {c.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="ann-content">Duyuru İçeriği *</Label>
          <Textarea
            id="ann-content"
            required
            minLength={3}
            rows={4}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Öğrencilere iletmek istediğiniz mesaj..."
            className="rounded-xl"
          />
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
          <div className="flex items-center gap-2">
            <Switch id="ann-pub" checked={isPublished} onCheckedChange={setIsPublished} />
            <Label htmlFor="ann-pub" className="text-xs cursor-pointer">
              Hemen yayınla ve öğrencilere bildirim gönder
            </Label>
          </div>
          <Button type="submit" isLoading={saving} className="bg-royal-600 hover:bg-royal-700 text-white rounded-xl font-bold">
            {!saving && <Send className="h-4 w-4 mr-1.5" />}
            Duyuruyu Kaydet
          </Button>
        </div>
      </form>

      <div className="space-y-3">
        <h2 className="font-display font-bold text-lg text-foreground">Geçmiş Duyurular ({items.length})</h2>
        {items.length === 0 ? (
          <div className="p-10 rounded-3xl border border-border/70 bg-card text-center space-y-2">
            <Megaphone className="h-8 w-8 text-muted-foreground mx-auto" />
            <p className="text-sm text-muted-foreground">Henüz duyuru yok.</p>
          </div>
        ) : (
          items.map((item) => (
            <div
              key={item.id}
              className="p-5 rounded-2xl border border-border/80 bg-card flex items-start justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={item.is_published ? 'success' : 'outline'}>
                    {item.is_published ? 'Yayında' : 'Taslak'}
                  </Badge>
                  <Badge variant="royal">{item.course?.title || 'Tüm Öğrenciler'}</Badge>
                  <span className="text-xs text-muted-foreground">{formatDate(item.created_at)}</span>
                </div>
                <h3 className="font-display font-bold text-base text-foreground">{item.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{item.content}</p>
              </div>
              <Button
                type="button"
                size="icon"
                variant="ghost"
                aria-label="Duyuruyu sil"
                onClick={() => setDeleteTarget(item)}
                className="h-8 w-8 text-muted-foreground hover:text-destructive shrink-0"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title="Duyuruyu Sil?"
        description="Bu duyuru ve bağlı bildirim kayıtları silinecektir."
        confirmLabel="Sil"
        destructive
        loading={deleting}
        onConfirm={handleDelete}
      />
    </div>
  )
}
