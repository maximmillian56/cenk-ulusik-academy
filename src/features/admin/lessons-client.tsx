'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { Plus, Edit3, Trash2, Video, Upload, FileText, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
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
  deleteLesson,
  deleteLessonResource,
  saveLesson,
  uploadLessonResource,
} from '@/features/admin/course-actions'
import { formatDuration } from '@/lib/utils'
import { toast } from '@/hooks/use-toast'
import type { LessonRow } from '@/types/models'

interface AdminLessonItem extends LessonRow {
  course_title: string
  module_title: string
  resources: { id: string; title: string; file_size: string | null }[]
}

interface ModuleOpt {
  id: string
  course_id: string
  title: string
}

export function LessonsClient({
  initialLessons,
  courses,
  modules,
  isDemo,
}: {
  initialLessons: AdminLessonItem[]
  courses: { id: string; title: string }[]
  modules: ModuleOpt[]
  isDemo: boolean
}) {
  const router = useRouter()
  const [lessons, setLessons] = React.useState(initialLessons)
  const [query, setQuery] = React.useState('')
  const [courseFilter, setCourseFilter] = React.useState('Tümü')

  const [dialogOpen, setDialogOpen] = React.useState(false)
  const [editing, setEditing] = React.useState<AdminLessonItem | null>(null)
  const [courseId, setCourseId] = React.useState(courses[0]?.id ?? '')
  const [moduleId, setModuleId] = React.useState('')
  const [title, setTitle] = React.useState('')
  const [description, setDescription] = React.useState('')
  const [lessonType, setLessonType] = React.useState<LessonRow['lesson_type']>('video')
  const [videoProvider, setVideoProvider] = React.useState<LessonRow['video_provider']>('demo')
  const [videoUrl, setVideoUrl] = React.useState('')
  const [durationSec, setDurationSec] = React.useState('480')
  const [content, setContent] = React.useState('')
  const [isPreview, setIsPreview] = React.useState(false)
  const [isPublished, setIsPublished] = React.useState(true)
  const [saving, setSaving] = React.useState(false)

  const [resTitle, setResTitle] = React.useState('')
  const [uploadingRes, setUploadingRes] = React.useState(false)

  const [deleteTarget, setDeleteTarget] = React.useState<AdminLessonItem | null>(null)
  const [deleting, setDeleting] = React.useState(false)

  const courseModules = React.useMemo(
    () => modules.filter((m) => m.course_id === courseId),
    [modules, courseId]
  )

  const filtered = React.useMemo(() => {
    const q = query.trim().toLocaleLowerCase('tr')
    return lessons.filter((l) => {
      const mC = courseFilter === 'Tümü' || l.course_id === courseFilter
      const mQ =
        !q ||
        l.title.toLocaleLowerCase('tr').includes(q) ||
        l.course_title.toLocaleLowerCase('tr').includes(q)
      return mC && mQ
    })
  }, [lessons, query, courseFilter])

  const openCreate = () => {
    const defaultCourse = courseFilter !== 'Tümü' ? courseFilter : courses[0]?.id ?? ''
    const firstMod = modules.find((m) => m.course_id === defaultCourse)?.id ?? ''
    setEditing(null)
    setCourseId(defaultCourse)
    setModuleId(firstMod)
    setTitle('')
    setDescription('')
    setLessonType('video')
    setVideoProvider('demo')
    setVideoUrl('')
    setDurationSec('480')
    setContent('')
    setIsPreview(false)
    setIsPublished(true)
    setDialogOpen(true)
  }

  const openEdit = (l: AdminLessonItem) => {
    setEditing(l)
    setCourseId(l.course_id)
    setModuleId(l.module_id)
    setTitle(l.title)
    setDescription(l.description ?? '')
    setLessonType(l.lesson_type)
    setVideoProvider(l.video_provider)
    setVideoUrl(l.video_url ?? '')
    setDurationSec(String(l.video_duration_seconds ?? 0))
    setContent(l.content ?? '')
    setIsPreview(l.is_preview)
    setIsPublished(l.is_published)
    setDialogOpen(true)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (isDemo) {
      toast({ title: editing ? 'Ders Güncellendi (Demo)' : 'Ders Eklendi (Demo)' })
      setDialogOpen(false)
      return
    }
    setSaving(true)
    const res = await saveLesson(editing?.id ?? null, {
      course_id: courseId,
      module_id: moduleId,
      title,
      description,
      lesson_type: lessonType,
      video_provider: videoProvider,
      video_url: videoUrl,
      video_duration_seconds: Number(durationSec) || 0,
      content,
      is_preview: isPreview,
      is_published: isPublished,
      resources_downloadable: true,
    })
    setSaving(false)
    if (!res.ok) {
      toast({ title: 'Ders Kaydedilemedi', description: res.error, variant: 'destructive' })
      return
    }
    setDialogOpen(false)
    toast({ title: res.message || 'Kaydedildi' })
    router.refresh()
  }

  const handleUploadResource = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !editing) return
    if (isDemo) {
      toast({ title: 'Demo Modu', description: 'Kaynak yükleme canlı Supabase Storage ile çalışır.' })
      return
    }
    const fd = new FormData()
    fd.append('file', file)
    fd.append('title', resTitle.trim() || file.name)
    setUploadingRes(true)
    const res = await uploadLessonResource(editing.id, fd)
    setUploadingRes(false)
    if (!res.ok) {
      toast({ title: 'Kaynak Yüklenemedi', description: res.error, variant: 'destructive' })
      return
    }
    setResTitle('')
    toast({ title: 'Kaynak Yüklendi' })
    router.refresh()
  }

  const handleDeleteResource = async (resId: string) => {
    if (isDemo) return
    const res = await deleteLessonResource(resId)
    if (!res.ok) {
      toast({ title: 'Silinemedi', description: res.error, variant: 'destructive' })
      return
    }
    toast({ title: 'Kaynak Silindi' })
    router.refresh()
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    if (isDemo) {
      setLessons((prev) => prev.filter((l) => l.id !== deleteTarget.id))
      setDeleteTarget(null)
      toast({ title: 'Ders Silindi (Demo)' })
      return
    }
    setDeleting(true)
    const res = await deleteLesson(deleteTarget.id)
    setDeleting(false)
    setDeleteTarget(null)
    if (!res.ok) {
      toast({ title: 'Silinemedi', description: res.error, variant: 'destructive' })
      return
    }
    setLessons((prev) => prev.filter((l) => l.id !== deleteTarget.id))
    toast({ title: 'Ders Silindi' })
    router.refresh()
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-foreground">
            Ders Yönetimi
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Video ve yazılı dersleri yönetin, ders notları ve indirilebilir kaynaklar ekleyin.
          </p>
        </div>
        <Button
          type="button"
          onClick={openCreate}
          disabled={modules.length === 0}
          className="bg-royal-600 hover:bg-royal-700 text-white rounded-xl font-bold shrink-0"
        >
          <Plus className="h-4 w-4 mr-1.5" /> Yeni Ders Ekle
        </Button>
      </div>

      <div className="p-4 rounded-2xl border border-border/80 bg-card flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ders ara..."
            className="pl-10 rounded-xl"
          />
        </div>
        <select
          aria-label="Kurs filtresi"
          value={courseFilter}
          onChange={(e) => setCourseFilter(e.target.value)}
          className="h-10 rounded-xl border border-input bg-background px-3 text-sm max-w-xs"
        >
          <option value="Tümü">Tüm Kurslar</option>
          {courses.map((c) => (
            <option key={c.id} value={c.id}>
              {c.title}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="p-12 rounded-3xl border border-border/70 bg-card text-center space-y-3">
          <Video className="h-9 w-9 text-muted-foreground mx-auto" />
          <p className="text-sm text-muted-foreground">Ders bulunamadı.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((l) => (
            <div
              key={l.id}
              className="p-5 rounded-2xl border border-border/80 bg-card shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="royal">{l.course_title}</Badge>
                  <Badge variant="outline">{l.module_title}</Badge>
                  {l.is_preview && <Badge variant="gold">Önizleme</Badge>}
                  {!l.is_published && <Badge variant="destructive">Taslak</Badge>}
                </div>
                <h2 className="font-display font-bold text-base text-foreground">{l.title}</h2>
                <p className="text-xs text-muted-foreground">
                  Tür: {l.lesson_type} • Sağlayıcı: {l.video_provider} • Süre:{' '}
                  {formatDuration(l.video_duration_seconds)} • {l.resources.length} Kaynak
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <Button type="button" size="sm" variant="outline" onClick={() => openEdit(l)} className="rounded-xl">
                  <Edit3 className="h-3.5 w-3.5 mr-1" /> Düzenle
                </Button>
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  aria-label="Dersi sil"
                  onClick={() => setDeleteTarget(l)}
                  className="h-9 w-9 text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Lesson Create / Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="rounded-3xl max-w-2xl max-h-[90vh] overflow-y-auto">
          <form onSubmit={handleSave} className="space-y-4">
            <DialogHeader>
              <DialogTitle className="font-display">
                {editing ? 'Dersi Düzenle' : 'Yeni Ders Oluştur'}
              </DialogTitle>
            </DialogHeader>

            <div className="grid sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="l-course">Kurs *</Label>
                <select
                  id="l-course"
                  required
                  value={courseId}
                  onChange={(e) => {
                    const nextC = e.target.value
                    setCourseId(nextC)
                    setModuleId(modules.find((m) => m.course_id === nextC)?.id ?? '')
                  }}
                  className="flex h-10 w-full rounded-xl border border-input bg-background px-3 text-sm"
                >
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="l-mod">Modül *</Label>
                <select
                  id="l-mod"
                  required
                  value={moduleId}
                  onChange={(e) => setModuleId(e.target.value)}
                  className="flex h-10 w-full rounded-xl border border-input bg-background px-3 text-sm"
                >
                  {courseModules.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="l-title">Ders Başlığı *</Label>
              <Input
                id="l-title"
                required
                minLength={2}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="rounded-xl"
              />
            </div>

            <div className="grid sm:grid-cols-3 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="l-type">Ders Türü</Label>
                <select
                  id="l-type"
                  value={lessonType}
                  onChange={(e) => setLessonType(e.target.value as LessonRow['lesson_type'])}
                  className="flex h-10 w-full rounded-xl border border-input bg-background px-3 text-sm"
                >
                  <option value="video">Video</option>
                  <option value="text">Yazılı Okuma</option>
                  <option value="quiz">Sınav</option>
                  <option value="assignment">Ödev</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="l-prov">Video Sağlayıcı</Label>
                <select
                  id="l-prov"
                  value={videoProvider}
                  onChange={(e) => setVideoProvider(e.target.value as LessonRow['video_provider'])}
                  className="flex h-10 w-full rounded-xl border border-input bg-background px-3 text-sm"
                >
                  <option value="demo">Demo MP4</option>
                  <option value="mux">Mux Signed</option>
                  <option value="cloudflare">Cloudflare Stream</option>
                  <option value="external">Özel Depolama (Storage)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="l-dur">Süre (Saniye)</Label>
                <Input
                  id="l-dur"
                  type="number"
                  min={0}
                  max={36000}
                  value={durationSec}
                  onChange={(e) => setDurationSec(e.target.value)}
                  className="rounded-xl"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="l-vurl">Video URL / Playback ID / Storage Path</Label>
              <Input
                id="l-vurl"
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                placeholder="Mux Playback ID, Cloudflare Video ID veya güvenli MP4 bağlantısı"
                className="rounded-xl"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="l-desc">Kısa Açıklama</Label>
              <Input
                id="l-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="rounded-xl"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="l-content">Ders İçeriği / Notlar (Markdown destekli)</Label>
              <Textarea
                id="l-content"
                rows={4}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="rounded-xl font-mono text-xs"
              />
            </div>

            <div className="flex flex-wrap gap-6 pt-1">
              <div className="flex items-center gap-2">
                <Switch id="l-prev" checked={isPreview} onCheckedChange={setIsPreview} />
                <Label htmlFor="l-prev" className="text-xs cursor-pointer">
                  Ücretsiz Önizleme Dersi
                </Label>
              </div>
              <div className="flex items-center gap-2">
                <Switch id="l-pub" checked={isPublished} onCheckedChange={setIsPublished} />
                <Label htmlFor="l-pub" className="text-xs cursor-pointer">
                  Yayında
                </Label>
              </div>
            </div>

            {/* Resources Manager when editing */}
            {editing && (
              <div className="p-4 rounded-2xl border border-border/60 bg-muted/30 space-y-3">
                <p className="text-xs font-bold text-foreground">İndirilebilir Ders Kaynakları</p>
                {editing.resources.map((r) => (
                  <div key={r.id} className="flex items-center justify-between text-xs bg-card p-2.5 rounded-xl">
                    <span className="inline-flex items-center gap-1.5">
                      <FileText className="h-3.5 w-3.5 text-royal-600" />
                      {r.title} {r.file_size ? `(${r.file_size})` : ''}
                    </span>
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      onClick={() => void handleDeleteResource(r.id)}
                      className="h-7 w-7 text-destructive"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                ))}
                <div className="flex flex-col sm:flex-row gap-2">
                  <Input
                    value={resTitle}
                    onChange={(e) => setResTitle(e.target.value)}
                    placeholder="Kaynak başlığı (örn: Ders Özeti PDF)"
                    className="rounded-xl h-9 text-xs"
                  />
                  <label className="inline-flex items-center justify-center gap-1.5 px-3 h-9 rounded-xl border border-input bg-card hover:bg-muted text-xs font-semibold cursor-pointer shrink-0">
                    <Upload className="h-3.5 w-3.5" />
                    {uploadingRes ? 'Yükleniyor...' : 'PDF / Dosya Yükle'}
                    <input
                      type="file"
                      accept=".pdf,.png,.jpg,.jpeg,.mp3,.zip"
                      className="hidden"
                      onChange={handleUploadResource}
                    />
                  </label>
                </div>
              </div>
            )}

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
        title="Dersi Sil?"
        description={`"${deleteTarget?.title}" dersi kalıcı olarak silinecektir.`}
        confirmLabel="Sil"
        destructive
        loading={deleting}
        onConfirm={handleDelete}
      />
    </div>
  )
}
