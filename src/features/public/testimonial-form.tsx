'use client'

import * as React from 'react'
import { Star, Send, CheckCircle2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { submitTestimonial } from '@/features/learning/actions'
import { toast } from '@/hooks/use-toast'

interface TestimonialFormProps {
  defaultName?: string
  courses: { id: string; title: string }[]
}

export function TestimonialSubmissionForm({ defaultName = '', courses }: TestimonialFormProps) {
  const [name, setName] = React.useState(defaultName)
  const [title, setTitle] = React.useState('')
  const [courseId, setCourseId] = React.useState('')
  const [rating, setRating] = React.useState(5)
  const [content, setContent] = React.useState('')
  const [submitting, setSubmitting] = React.useState(false)
  const [submitted, setSubmitted] = React.useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    const res = await submitTestimonial({
      student_name: name,
      student_title: title || undefined,
      course_id: courseId || null,
      rating,
      content,
    })
    setSubmitting(false)
    if (!res.ok) {
      toast({ title: 'Yorum Gönderilemedi', description: res.error, variant: 'destructive' })
      return
    }
    setSubmitted(true)
    toast({
      title: 'Yorumunuz Alındı!',
      description: 'Yönetici onayının ardından yorumlar sayfasında yayınlanacaktır.',
    })
  }

  if (submitted) {
    return (
      <div className="p-6 rounded-3xl border border-green-200 dark:border-green-900 bg-green-50/50 dark:bg-green-950/20 text-center space-y-2">
        <CheckCircle2 className="h-8 w-8 text-green-600 mx-auto" />
        <h3 className="font-display font-bold text-lg text-foreground">Teşekkür Ederiz!</h3>
        <p className="text-xs sm:text-sm text-muted-foreground">
          Deneyiminizi paylaştığınız için teşekkürler. Yorumunuz incelendikten sonra yayınlanacaktır.
        </p>
      </div>
    )
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="p-6 sm:p-8 rounded-3xl border border-border/70 bg-card shadow-sm space-y-5"
    >
      <div>
        <h2 className="font-display font-bold text-xl text-foreground">Deneyiminizi Paylaşın</h2>
        <p className="text-xs sm:text-sm text-muted-foreground mt-1">
          Aldığınız eğitim hakkındaki düşüncelerinizi yazın. Onaylandıktan sonra yayınlanır.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="rev-name">Ad Soyad *</Label>
          <Input
            id="rev-name"
            required
            minLength={2}
            maxLength={80}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Adınız Soyadınız"
            className="rounded-xl"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="rev-title">Meslek / Ünvan</Label>
          <Input
            id="rev-title"
            maxLength={80}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Örn: Yazılım Mühendisi"
            className="rounded-xl"
          />
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="rev-course">İlgili Kurs</Label>
          <select
            id="rev-course"
            value={courseId}
            onChange={(e) => setCourseId(e.target.value)}
            className="flex h-10 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm"
          >
            <option value="">Genel Değerlendirme</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <Label>Puanınız</Label>
          <div className="flex items-center gap-1.5 h-10">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                aria-label={`${star} yıldız`}
                onClick={() => setRating(star)}
                className="p-1 rounded-lg hover:bg-muted transition-colors"
              >
                <Star
                  className={`h-6 w-6 ${
                    star <= rating ? 'fill-gold-500 text-gold-500' : 'text-muted-foreground'
                  }`}
                />
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="rev-content">Yorumunuz *</Label>
        <Textarea
          id="rev-content"
          required
          minLength={10}
          maxLength={1500}
          rows={4}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Eğitim süreci ve kazanımlarınız hakkında görüşlerinizi paylaşın..."
          className="rounded-xl"
        />
      </div>

      <Button
        type="submit"
        isLoading={submitting}
        className="bg-royal-600 hover:bg-royal-700 text-white rounded-xl font-bold"
      >
        {!submitting && <Send className="h-4 w-4 mr-1.5" />}
        Yorumu Gönder
      </Button>
    </form>
  )
}
