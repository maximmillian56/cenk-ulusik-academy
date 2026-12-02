'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { Save } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { saveQuiz } from '@/features/admin/content-actions'
import { CEFR } from '@/lib/validation'
import { toast } from '@/hooks/use-toast'
import type { QuizRow } from '@/types/models'

interface QuizFormClientProps {
  quiz?: QuizRow | null
  courses: { id: string; title: string }[]
  lessons: { id: string; title: string; course_id: string }[]
  isDemo: boolean
}

export function QuizFormClient({ quiz, courses, lessons, isDemo }: QuizFormClientProps) {
  const router = useRouter()
  const isEdit = Boolean(quiz)

  const [title, setTitle] = React.useState(quiz?.title ?? '')
  const [description, setDescription] = React.useState(quiz?.description ?? '')
  const [courseId, setCourseId] = React.useState(quiz?.course_id ?? '')
  const [lessonId, setLessonId] = React.useState(quiz?.lesson_id ?? '')
  const [difficulty, setDifficulty] = React.useState<string>(quiz?.difficulty ?? 'A1')
  const [timeLimit, setTimeLimit] = React.useState(String(quiz?.time_limit_minutes ?? 15))
  const [passingPct, setPassingPct] = React.useState(String(quiz?.passing_percentage ?? 70))
  const [maxAttempts, setMaxAttempts] = React.useState(String(quiz?.max_attempts ?? 3))
  const [randomize, setRandomize] = React.useState(quiz?.randomize_questions ?? true)
  const [showResults, setShowResults] = React.useState(quiz?.show_results_immediately ?? true)
  const [isPublished, setIsPublished] = React.useState(quiz?.is_published ?? true)
  const [saving, setSaving] = React.useState(false)

  const filteredLessons = React.useMemo(
    () => (courseId ? lessons.filter((l) => l.course_id === courseId) : lessons),
    [lessons, courseId]
  )

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (isDemo) {
      toast({ title: isEdit ? 'Test Güncellendi (Demo)' : 'Test Oluşturuldu (Demo)' })
      router.push('/admin/testler')
      return
    }
    setSaving(true)
    const res = await saveQuiz(quiz?.id ?? null, {
      title,
      description,
      course_id: courseId || null,
      lesson_id: lessonId || null,
      difficulty,
      time_limit_minutes: Number(timeLimit) || 0,
      passing_percentage: Number(passingPct) || 70,
      max_attempts: Number(maxAttempts) || 0,
      randomize_questions: randomize,
      show_results_immediately: showResults,
      is_published: isPublished,
    })
    setSaving(false)
    if (!res.ok) {
      toast({ title: 'Test Kaydedilemedi', description: res.error, variant: 'destructive' })
      return
    }
    toast({ title: res.message || 'Kaydedildi' })
    if (!isEdit && res.data?.id) {
      router.push(`/admin/sorular?quizId=${res.data.id}`)
    } else {
      router.push('/admin/testler')
    }
    router.refresh()
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="p-6 sm:p-8 rounded-3xl border border-border/80 bg-card shadow-sm space-y-5"
    >
      <div className="space-y-1.5">
        <Label htmlFor="q-title">Test Başlığı *</Label>
        <Input
          id="q-title"
          required
          minLength={3}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Örn: A1 Modül 1 Değerlendirme Sınavı"
          className="rounded-xl"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="q-desc">Açıklama</Label>
        <Textarea
          id="q-desc"
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="rounded-xl"
        />
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="q-course">Bağlı Kurs</Label>
          <select
            id="q-course"
            value={courseId}
            onChange={(e) => {
              setCourseId(e.target.value)
              setLessonId('')
            }}
            className="flex h-10 w-full rounded-xl border border-input bg-background px-3 text-sm"
          >
            <option value="">Genel (Tüm Öğrenciler)</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="q-lesson">Bağlı Ders (Opsiyonel)</Label>
          <select
            id="q-lesson"
            value={lessonId}
            onChange={(e) => setLessonId(e.target.value)}
            className="flex h-10 w-full rounded-xl border border-input bg-background px-3 text-sm"
          >
            <option value="">Seçilmedi</option>
            {filteredLessons.map((l) => (
              <option key={l.id} value={l.id}>
                {l.title}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="q-diff">Zorluk (CEFR)</Label>
          <select
            id="q-diff"
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            className="flex h-10 w-full rounded-xl border border-input bg-background px-3 text-sm"
          >
            {CEFR.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="q-time">Süre (Dakika, 0 = Sınırsız)</Label>
          <Input
            id="q-time"
            type="number"
            min={0}
            max={300}
            value={timeLimit}
            onChange={(e) => setTimeLimit(e.target.value)}
            className="rounded-xl"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="q-pass">Geçme Barajı (%)</Label>
          <Input
            id="q-pass"
            type="number"
            min={1}
            max={100}
            value={passingPct}
            onChange={(e) => setPassingPct(e.target.value)}
            className="rounded-xl"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="q-att">Deneme Hakkı (0 = Sınırsız)</Label>
          <Input
            id="q-att"
            type="number"
            min={0}
            max={50}
            value={maxAttempts}
            onChange={(e) => setMaxAttempts(e.target.value)}
            className="rounded-xl"
          />
        </div>
      </div>

      <div className="grid sm:grid-cols-3 gap-3 pt-2">
        <div className="p-3.5 rounded-2xl bg-muted/40 flex items-center justify-between">
          <Label htmlFor="q-rand" className="text-xs font-semibold cursor-pointer">
            Soruları Karıştır
          </Label>
          <Switch id="q-rand" checked={randomize} onCheckedChange={setRandomize} />
        </div>
        <div className="p-3.5 rounded-2xl bg-muted/40 flex items-center justify-between">
          <Label htmlFor="q-show" className="text-xs font-semibold cursor-pointer">
            Sonucu Hemen Göster
          </Label>
          <Switch id="q-show" checked={showResults} onCheckedChange={setShowResults} />
        </div>
        <div className="p-3.5 rounded-2xl bg-muted/40 flex items-center justify-between">
          <Label htmlFor="q-pub" className="text-xs font-semibold cursor-pointer">
            Yayında
          </Label>
          <Switch id="q-pub" checked={isPublished} onCheckedChange={setIsPublished} />
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <Button type="button" variant="outline" onClick={() => router.push('/admin/testler')} className="rounded-xl">
          İptal
        </Button>
        <Button type="submit" isLoading={saving} className="bg-royal-600 hover:bg-royal-700 text-white rounded-xl font-bold px-6">
          {!saving && <Save className="h-4 w-4 mr-1.5" />}
          {isEdit ? 'Değişiklikleri Kaydet' : 'Testi Oluştur & Soru Ekle'}
        </Button>
      </div>
    </form>
  )
}
