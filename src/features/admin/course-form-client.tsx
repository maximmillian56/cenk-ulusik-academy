'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { Save, Upload } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { saveCourse, uploadCourseCover } from '@/features/admin/course-actions'
import { CATEGORIES, CEFR } from '@/lib/validation'
import { COURSE_CATEGORIES, slugify } from '@/lib/utils'
import { toast } from '@/hooks/use-toast'
import type { CourseRow } from '@/types/models'

interface CourseFormClientProps {
  course?: CourseRow | null
  isDemo: boolean
}

export function CourseFormClient({ course, isDemo }: CourseFormClientProps) {
  const router = useRouter()
  const isEdit = Boolean(course)

  const [title, setTitle] = React.useState(course?.title ?? '')
  const [slug, setSlug] = React.useState(course?.slug ?? '')
  const [slugTouched, setSlugTouched] = React.useState(Boolean(course))
  const [shortDescription, setShortDescription] = React.useState(course?.short_description ?? '')
  const [description, setDescription] = React.useState(course?.description ?? '')
  const [coverUrl, setCoverUrl] = React.useState(course?.cover_image_url ?? '')
  const [cefrLevel, setCefrLevel] = React.useState<string>(course?.cefr_level ?? 'A1')
  const [category, setCategory] = React.useState<string>(course?.category ?? 'general_english')
  const [durationHours, setDurationHours] = React.useState<string>(
    course?.duration_hours ? String(course.duration_hours) : ''
  )
  const [status, setStatus] = React.useState<'draft' | 'published' | 'archived'>(course?.status ?? 'draft')
  const [visibility, setVisibility] = React.useState<'public' | 'unlisted' | 'private'>(
    course?.visibility ?? 'public'
  )
  const [isFree, setIsFree] = React.useState(course?.is_free ?? false)
  const [isFeatured, setIsFeatured] = React.useState(course?.is_featured ?? false)
  const [enrollmentOpen, setEnrollmentOpen] = React.useState(course?.enrollment_open ?? true)
  const [certificateEnabled, setCertificateEnabled] = React.useState(course?.certificate_enabled ?? true)
  const [prereqText, setPrereqText] = React.useState((course?.prerequisites ?? []).join('\n'))
  const [metaTitle, setMetaTitle] = React.useState(course?.meta_title ?? '')
  const [metaDescription, setMetaDescription] = React.useState(course?.meta_description ?? '')
  const [saving, setSaving] = React.useState(false)
  const [uploading, setUploading] = React.useState(false)
  const [errors, setErrors] = React.useState<Record<string, string[]>>({})

  const handleTitleChange = (val: string) => {
    setTitle(val)
    if (!slugTouched) {
      setSlug(slugify(val))
    }
  }

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !course?.id) return
    if (isDemo) {
      toast({ title: 'Demo Modu', description: 'Görsel yükleme canlı Supabase Storage ile çalışır.' })
      return
    }
    const fd = new FormData()
    fd.append('file', file)
    setUploading(true)
    const res = await uploadCourseCover(course.id, fd)
    setUploading(false)
    if (!res.ok || !res.data) {
      toast({ title: 'Görsel Yüklenemedi', description: res.ok ? 'Hata' : res.error, variant: 'destructive' })
      return
    }
    setCoverUrl(res.data.url)
    toast({ title: 'Kapak Görseli Yüklendi' })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrors({})
    if (isDemo) {
      toast({ title: isEdit ? 'Kurs Güncellendi (Demo)' : 'Kurs Oluşturuldu (Demo)' })
      router.push('/admin/kurslar')
      return
    }
    setSaving(true)
    const res = await saveCourse(course?.id ?? null, {
      title,
      slug,
      short_description: shortDescription,
      description,
      cover_image_url: coverUrl,
      cefr_level: cefrLevel || null,
      category,
      duration_hours: durationHours ? Number(durationHours) : null,
      status,
      visibility,
      is_free: isFree,
      is_featured: isFeatured,
      enrollment_open: enrollmentOpen,
      certificate_enabled: certificateEnabled,
      prerequisites: prereqText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      meta_title: metaTitle,
      meta_description: metaDescription,
    })
    setSaving(false)
    if (!res.ok) {
      setErrors(res.fieldErrors ?? {})
      toast({ title: 'Kurs Kaydedilemedi', description: res.error, variant: 'destructive' })
      return
    }
    toast({ title: res.message || 'Kaydedildi' })
    router.push('/admin/kurslar')
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="p-6 sm:p-8 rounded-3xl border border-border/80 bg-card shadow-sm space-y-5">
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="c-title">Kurs Başlığı *</Label>
            <Input
              id="c-title"
              required
              minLength={3}
              value={title}
              onChange={(e) => handleTitleChange(e.target.value)}
              placeholder="Örn: B1 Akıcı Konuşma Masterclass"
              className="rounded-xl"
            />
            {errors.title && <p className="text-xs text-destructive">{errors.title[0]}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="c-slug">URL Slug *</Label>
            <Input
              id="c-slug"
              required
              value={slug}
              onChange={(e) => {
                setSlugTouched(true)
                setSlug(e.target.value)
              }}
              placeholder="b1-akici-konusma-masterclass"
              className="rounded-xl font-mono text-xs"
            />
            {errors.slug && <p className="text-xs text-destructive">{errors.slug[0]}</p>}
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="space-y-2">
            <Label htmlFor="c-level">CEFR Seviyesi</Label>
            <select
              id="c-level"
              value={cefrLevel}
              onChange={(e) => setCefrLevel(e.target.value)}
              className="flex h-10 w-full rounded-xl border border-input bg-background px-3 text-sm"
            >
              <option value="">Belirtilmedi</option>
              {CEFR.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="c-cat">Kategori *</Label>
            <select
              id="c-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="flex h-10 w-full rounded-xl border border-input bg-background px-3 text-sm"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {COURSE_CATEGORIES[c] || c}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="c-status">Yayın Durumu</Label>
            <select
              id="c-status"
              value={status}
              onChange={(e) => setStatus(e.target.value as 'draft' | 'published' | 'archived')}
              className="flex h-10 w-full rounded-xl border border-input bg-background px-3 text-sm"
            >
              <option value="draft">Taslak</option>
              <option value="published">Yayında</option>
              <option value="archived">Arşivlendi</option>
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="c-vis">Görünürlük</Label>
            <select
              id="c-vis"
              value={visibility}
              onChange={(e) => setVisibility(e.target.value as 'public' | 'unlisted' | 'private')}
              className="flex h-10 w-full rounded-xl border border-input bg-background px-3 text-sm"
            >
              <option value="public">Herkese Açık</option>
              <option value="unlisted">Liste Dışı (Linkle)</option>
              <option value="private">Özel (Sadece Kayıtlılar)</option>
            </select>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="c-hours">Tahmini Süre (Saat)</Label>
            <Input
              id="c-hours"
              type="number"
              min={0}
              max={1000}
              step="0.5"
              value={durationHours}
              onChange={(e) => setDurationHours(e.target.value)}
              placeholder="Örn: 18"
              className="rounded-xl"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="c-cover">Kapak Görseli URL</Label>
            <div className="flex gap-2">
              <Input
                id="c-cover"
                value={coverUrl}
                onChange={(e) => setCoverUrl(e.target.value)}
                placeholder="https://..."
                className="rounded-xl"
              />
              {isEdit && (
                <label className="inline-flex items-center gap-1.5 px-3 rounded-xl border border-input bg-muted/50 hover:bg-muted text-xs font-semibold cursor-pointer shrink-0">
                  <Upload className="h-3.5 w-3.5" />
                  {uploading ? '...' : 'Yükle'}
                  <input type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={handleCoverUpload} />
                </label>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="c-short">Kısa Açıklama (Kart Özeti)</Label>
          <Input
            id="c-short"
            maxLength={300}
            value={shortDescription}
            onChange={(e) => setShortDescription(e.target.value)}
            placeholder="Kurs kartında görünecek 1-2 cümlelik özet"
            className="rounded-xl"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="c-desc">Detaylı Kurs Açıklaması</Label>
          <Textarea
            id="c-desc"
            rows={5}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Kurs hedefleri, kimler için uygun olduğu ve kazanımlar..."
            className="rounded-xl"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="c-prereq">Ön Koşullar (Her satıra bir madde)</Label>
          <Textarea
            id="c-prereq"
            rows={3}
            value={prereqText}
            onChange={(e) => setPrereqText(e.target.value)}
            placeholder="Örn: A2 seviyesi temel gramer bilgisi"
            className="rounded-xl"
          />
        </div>

        {/* Toggles */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
          <div className="p-3.5 rounded-2xl bg-muted/40 flex items-center justify-between gap-2">
            <Label htmlFor="c-free" className="text-xs font-semibold cursor-pointer">
              Ücretsiz Kurs
            </Label>
            <Switch id="c-free" checked={isFree} onCheckedChange={setIsFree} />
          </div>
          <div className="p-3.5 rounded-2xl bg-muted/40 flex items-center justify-between gap-2">
            <Label htmlFor="c-feat" className="text-xs font-semibold cursor-pointer">
              Öne Çıkan
            </Label>
            <Switch id="c-feat" checked={isFeatured} onCheckedChange={setIsFeatured} />
          </div>
          <div className="p-3.5 rounded-2xl bg-muted/40 flex items-center justify-between gap-2">
            <Label htmlFor="c-open" className="text-xs font-semibold cursor-pointer">
              Kayıtlar Açık
            </Label>
            <Switch id="c-open" checked={enrollmentOpen} onCheckedChange={setEnrollmentOpen} />
          </div>
          <div className="p-3.5 rounded-2xl bg-muted/40 flex items-center justify-between gap-2">
            <Label htmlFor="c-cert" className="text-xs font-semibold cursor-pointer">
              Sertifika Aktif
            </Label>
            <Switch id="c-cert" checked={certificateEnabled} onCheckedChange={setCertificateEnabled} />
          </div>
        </div>

        {/* SEO */}
        <div className="grid sm:grid-cols-2 gap-4 pt-4 border-t border-border/60">
          <div className="space-y-1.5">
            <Label htmlFor="c-mtitle" className="text-xs">
              SEO Başlığı (Meta Title)
            </Label>
            <Input
              id="c-mtitle"
              maxLength={70}
              value={metaTitle}
              onChange={(e) => setMetaTitle(e.target.value)}
              className="rounded-xl"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="c-mdesc" className="text-xs">
              SEO Açıklaması (Meta Description)
            </Label>
            <Input
              id="c-mdesc"
              maxLength={170}
              value={metaDescription}
              onChange={(e) => setMetaDescription(e.target.value)}
              className="rounded-xl"
            />
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="outline" onClick={() => router.push('/admin/kurslar')} className="rounded-xl">
            İptal
          </Button>
          <Button type="submit" isLoading={saving} className="bg-royal-600 hover:bg-royal-700 text-white rounded-xl font-bold px-6">
            {!saving && <Save className="h-4 w-4 mr-1.5" />}
            {isEdit ? 'Değişiklikleri Kaydet' : 'Kursu Oluştur'}
          </Button>
        </div>
      </div>
    </form>
  )
}
