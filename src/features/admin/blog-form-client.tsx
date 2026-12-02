'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { Save, Upload } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { MarkdownContent } from '@/components/shared/markdown-content'
import { saveBlogPost, uploadBlogImage } from '@/features/admin/content-actions'
import { slugify } from '@/lib/utils'
import { toast } from '@/hooks/use-toast'
import type { AdminBlogPostRow } from '@/services/admin'

export function BlogFormClient({
  post,
  isDemo,
}: {
  post?: AdminBlogPostRow | null
  isDemo: boolean
}) {
  const router = useRouter()
  const isEdit = Boolean(post)

  const [title, setTitle] = React.useState(post?.title ?? '')
  const [slug, setSlug] = React.useState(post?.slug ?? '')
  const [slugTouched, setSlugTouched] = React.useState(Boolean(post))
  const [category, setCategory] = React.useState(post?.category ?? 'Konuşma Teknikleri')
  const [tagsText, setTagsText] = React.useState((post?.tags ?? []).join(', '))
  const [excerpt, setExcerpt] = React.useState(post?.excerpt ?? '')
  const [coverUrl, setCoverUrl] = React.useState(post?.cover_image_url ?? '')
  const [content, setContent] = React.useState(post?.content ?? '')
  const [isPublished, setIsPublished] = React.useState(post?.is_published ?? true)
  const [metaTitle, setMetaTitle] = React.useState(post?.meta_title ?? '')
  const [metaDescription, setMetaDescription] = React.useState(post?.meta_description ?? '')
  const [saving, setSaving] = React.useState(false)
  const [uploading, setUploading] = React.useState(false)

  const handleTitleChange = (val: string) => {
    setTitle(val)
    if (!slugTouched) setSlug(slugify(val))
  }

  const handleUploadCover = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (isDemo) {
      toast({ title: 'Demo Modu', description: 'Görsel yükleme canlı Supabase Storage ile çalışır.' })
      return
    }
    const fd = new FormData()
    fd.append('file', file)
    setUploading(true)
    const res = await uploadBlogImage(fd)
    setUploading(false)
    if (!res.ok || !res.data) {
      toast({ title: 'Yüklenemedi', description: res.ok ? 'Hata' : res.error, variant: 'destructive' })
      return
    }
    setCoverUrl(res.data.url)
    toast({ title: 'Görsel Yüklendi' })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (isDemo) {
      toast({ title: isEdit ? 'Yazı Güncellendi (Demo)' : 'Yazı Oluşturuldu (Demo)' })
      router.push('/admin/blog')
      return
    }
    setSaving(true)
    const res = await saveBlogPost(post?.id ?? null, {
      title,
      slug,
      category,
      tags: tagsText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      excerpt,
      cover_image_url: coverUrl,
      content,
      is_published: isPublished,
      meta_title: metaTitle,
      meta_description: metaDescription,
    })
    setSaving(false)
    if (!res.ok) {
      toast({ title: 'Yazı Kaydedilemedi', description: res.error, variant: 'destructive' })
      return
    }
    toast({ title: res.message || 'Kaydedildi' })
    router.push('/admin/blog')
    router.refresh()
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="p-6 sm:p-8 rounded-3xl border border-border/80 bg-card shadow-sm space-y-5"
    >
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="b-title">Yazı Başlığı *</Label>
          <Input
            id="b-title"
            required
            minLength={3}
            value={title}
            onChange={(e) => handleTitleChange(e.target.value)}
            className="rounded-xl"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="b-slug">URL Slug *</Label>
          <Input
            id="b-slug"
            required
            value={slug}
            onChange={(e) => {
              setSlugTouched(true)
              setSlug(e.target.value)
            }}
            className="rounded-xl font-mono text-xs"
          />
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="b-cat">Kategori</Label>
          <Input
            id="b-cat"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="Konuşma Teknikleri, Kelime Bilgisi..."
            className="rounded-xl"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="b-tags">Etiketler (virgülle ayırın)</Label>
          <Input
            id="b-tags"
            value={tagsText}
            onChange={(e) => setTagsText(e.target.value)}
            placeholder="speaking, akıcılık, gramer"
            className="rounded-xl"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="b-cover">Kapak Görseli URL</Label>
        <div className="flex gap-2">
          <Input
            id="b-cover"
            value={coverUrl}
            onChange={(e) => setCoverUrl(e.target.value)}
            placeholder="https://..."
            className="rounded-xl"
          />
          <label className="inline-flex items-center gap-1.5 px-3 rounded-xl border border-input bg-muted/50 hover:bg-muted text-xs font-semibold cursor-pointer shrink-0">
            <Upload className="h-3.5 w-3.5" />
            {uploading ? '...' : 'Yükle'}
            <input type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={handleUploadCover} />
          </label>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="b-excerpt">Özet</Label>
        <Textarea
          id="b-excerpt"
          rows={2}
          maxLength={400}
          value={excerpt}
          onChange={(e) => setExcerpt(e.target.value)}
          className="rounded-xl"
        />
      </div>

      <Tabs defaultValue="write">
        <div className="flex items-center justify-between mb-2">
          <Label>İçerik (Markdown)</Label>
          <TabsList className="h-8 rounded-xl">
            <TabsTrigger value="write" className="text-xs rounded-lg">
              Düzenle
            </TabsTrigger>
            <TabsTrigger value="preview" className="text-xs rounded-lg">
              Önizleme
            </TabsTrigger>
          </TabsList>
        </div>
        <TabsContent value="write">
          <Textarea
            rows={12}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="### Başlık&#10;&#10;Paragraf içeriği..."
            className="rounded-2xl font-mono text-xs"
          />
        </TabsContent>
        <TabsContent value="preview">
          <div className="p-6 rounded-2xl border border-border/70 bg-muted/20 min-h-[240px]">
            <MarkdownContent content={content || '_Henüz içerik yazılmadı._'} />
          </div>
        </TabsContent>
      </Tabs>

      <div className="grid sm:grid-cols-2 gap-4 pt-2 border-t border-border/60">
        <div className="space-y-1.5">
          <Label htmlFor="b-mtitle" className="text-xs">
            SEO Başlığı
          </Label>
          <Input id="b-mtitle" maxLength={70} value={metaTitle} onChange={(e) => setMetaTitle(e.target.value)} className="rounded-xl" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="b-mdesc" className="text-xs">
            SEO Açıklaması
          </Label>
          <Input id="b-mdesc" maxLength={170} value={metaDescription} onChange={(e) => setMetaDescription(e.target.value)} className="rounded-xl" />
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
        <div className="flex items-center gap-2">
          <Switch id="b-pub" checked={isPublished} onCheckedChange={setIsPublished} />
          <Label htmlFor="b-pub" className="text-xs cursor-pointer">
            Yayında (Herkese açık)
          </Label>
        </div>
        <div className="flex gap-2.5">
          <Button type="button" variant="outline" onClick={() => router.push('/admin/blog')} className="rounded-xl">
            İptal
          </Button>
          <Button type="submit" isLoading={saving} className="bg-royal-600 hover:bg-royal-700 text-white rounded-xl font-bold px-6">
            {!saving && <Save className="h-4 w-4 mr-1.5" />}
            {isEdit ? 'Yazıyı Güncelle' : 'Yazıyı Kaydet'}
          </Button>
        </div>
      </div>
    </form>
  )
}
