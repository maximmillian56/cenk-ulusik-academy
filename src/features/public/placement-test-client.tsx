'use client'

import * as React from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'motion/react'
import {
  CheckCircle2,
  XCircle,
  ArrowRight,
  ArrowLeft,
  RotateCcw,
  Sparkles,
  Award,
  BookOpen,
  Clock,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { submitPlacement, type PlacementResult } from '@/features/public/actions'
import { toast } from '@/hooks/use-toast'

export interface PublicPlacementQuestion {
  id: string
  question_text: string
  options: { id: string; option_text: string }[]
}

interface PlacementTestClientProps {
  questions: PublicPlacementQuestion[]
}

const LEVEL_RECOMMENDATIONS: Record<
  'A1' | 'A2' | 'B1' | 'B2',
  {
    title: string
    summary: string
    courseSlug: string
    courseTitle: string
  }
> = {
  A1: {
    title: 'A1 — Başlangıç Seviyesi',
    summary:
      'İngilizceye güçlü bir temel atmak için temel gramer, günlük konuşma kalıpları ve telaffuz derslerimizle başlamanızı öneririz.',
    courseSlug: 'sifirdan-zirveye-a1-baslangic-ingilizcesi',
    courseTitle: 'Sıfırdan Zirveye: A1 Başlangıç İngilizcesi',
  },
  A2: {
    title: 'A2 — Temel Seviye',
    summary:
      'Temel yapıları tanıyorsunuz; şimdi konuşma refleksi kazanıp orta seviyeye geçiş yapma zamanı.',
    courseSlug: 'sifirdan-zirveye-a1-baslangic-ingilizcesi',
    courseTitle: 'A1-A2 Temel Pekiştime & Konuşmaya Hazırlık',
  },
  B1: {
    title: 'B1 — Orta Seviye',
    summary:
      'Gramer temeliniz iyi! Türkçeden çeviri yapmadan doğrudan İngilizce düşünüp akıcı konuşma aşamasına geçebilirsiniz.',
    courseSlug: 'akici-konusma-ve-dusunme-b1-speaking-masterclass',
    courseTitle: 'Akıcı Konuşma ve Düşünme: B1 Speaking Masterclass',
  },
  B2: {
    title: 'B2 — Üst Orta Seviye',
    summary:
      'Tebrikler! İleri seviye cümle mimarisi, Inversion, Conditionals ve akademik/profesyonel akıcılık programımıza hazırsınız.',
    courseSlug: 'ileri-seviye-gramer-ve-kusursuz-cumle-yapilari',
    courseTitle: 'İleri Seviye Gramer ve Kusursuz Cümle Yapıları (B2-C1)',
  },
}

export function PlacementTestClient({ questions }: PlacementTestClientProps) {
  const [started, setStarted] = React.useState(false)
  const [currentIdx, setCurrentIdx] = React.useState(0)
  const [answers, setAnswers] = React.useState<Record<string, string>>({})
  const [submitting, setSubmitting] = React.useState(false)
  const [result, setResult] = React.useState<PlacementResult | null>(null)

  const total = questions.length
  const currentQuestion = questions[currentIdx]
  const answeredCount = Object.keys(answers).length
  const progressPct = total > 0 ? Math.round(((currentIdx + 1) / total) * 100) : 0

  const handleSelect = (optionId: string) => {
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: optionId }))
  }

  const handleFinish = async () => {
    setSubmitting(true)
    const res = await submitPlacement(answers)
    setSubmitting(false)
    if (!res.ok || !res.data) {
      toast({
        title: 'Test Değerlendirilemedi',
        description: res.ok ? 'Beklenmeyen hata' : res.error,
        variant: 'destructive',
      })
      return
    }
    setResult(res.data)
  }

  const handleRestart = () => {
    setStarted(false)
    setCurrentIdx(0)
    setAnswers({})
    setResult(null)
  }

  if (!started) {
    return (
      <div className="max-w-2xl mx-auto p-8 sm:p-12 rounded-3xl border border-border/70 bg-card shadow-xl text-center space-y-6">
        <div className="w-16 h-16 rounded-2xl bg-royal-50 dark:bg-royal-950 text-royal-600 dark:text-royal-400 flex items-center justify-center mx-auto">
          <Sparkles className="h-8 w-8" />
        </div>
        <div className="space-y-2">
          <Badge variant="gold">Ücretsiz & Kayıt Gerektirmez</Badge>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-foreground">
            Online İngilizce Seviye Tespit Sınavı
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
            A1&apos;den B2&apos;ye kademeli olarak hazırlanan {total} soruluk test ile mevcut
            İngilizce seviyenizi 5-10 dakika içinde ölçün ve size en uygun kursu öğrenin.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-medium text-muted-foreground pt-2">
          <div className="p-3 rounded-2xl bg-muted/50 flex items-center justify-center gap-2">
            <BookOpen className="h-4 w-4 text-royal-600" />
            <span>{total} Seviyelendirilmiş Soru</span>
          </div>
          <div className="p-3 rounded-2xl bg-muted/50 flex items-center justify-center gap-2">
            <Clock className="h-4 w-4 text-royal-600" />
            <span>Ortalama 5-10 Dakika</span>
          </div>
          <div className="p-3 rounded-2xl bg-muted/50 flex items-center justify-center gap-2">
            <Award className="h-4 w-4 text-gold-500" />
            <span>Anında Açıklamalı Analiz</span>
          </div>
        </div>

        <Button
          type="button"
          size="xl"
          onClick={() => setStarted(true)}
          className="bg-royal-600 hover:bg-royal-700 text-white font-bold rounded-xl px-10 shadow-lg"
        >
          Seviye Testine Başla <ArrowRight className="h-5 w-5 ml-1.5" />
        </Button>

        <p className="text-[11px] text-muted-foreground">
          * Bu test kurs yerleşimi için ön değerlendirme niteliğindedir; resmi CEFR belgesi yerine geçmez.
        </p>
      </div>
    )
  }

  if (result) {
    const rec = LEVEL_RECOMMENDATIONS[result.level]
    return (
      <div className="max-w-3xl mx-auto space-y-8">
        <div className="p-8 sm:p-10 rounded-3xl border border-border/70 bg-card shadow-xl text-center space-y-5">
          <div className="w-16 h-16 rounded-2xl bg-gold-50 dark:bg-gold-950 text-gold-600 dark:text-gold-400 flex items-center justify-center mx-auto">
            <Award className="h-9 w-9" />
          </div>
          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-widest text-royal-600 dark:text-royal-400">
              Tahmini CEFR Seviyeniz
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-foreground">
              {rec.title}
            </h1>
            <p className="text-sm text-muted-foreground max-w-xl mx-auto leading-relaxed">
              {rec.summary}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-4 max-w-md mx-auto pt-2">
            <div className="p-4 rounded-2xl bg-muted/50">
              <div className="font-display text-2xl font-black text-royal-600 dark:text-royal-400">
                {result.level}
              </div>
              <div className="text-xs text-muted-foreground">Seviye</div>
            </div>
            <div className="p-4 rounded-2xl bg-muted/50">
              <div className="font-display text-2xl font-black text-foreground">
                {result.correct}/{result.total}
              </div>
              <div className="text-xs text-muted-foreground">Doğru</div>
            </div>
            <div className="p-4 rounded-2xl bg-muted/50">
              <div className="font-display text-2xl font-black text-green-600 dark:text-green-400">
                %{Math.round(result.percentage)}
              </div>
              <div className="text-xs text-muted-foreground">Başarı</div>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-royal-50 dark:bg-royal-950/60 border border-royal-200 dark:border-royal-800 text-left flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase text-royal-600 dark:text-royal-400">
                Size Önerilen Kurs
              </span>
              <p className="font-display font-bold text-base text-foreground">{rec.courseTitle}</p>
            </div>
            <Button asChild className="bg-royal-600 hover:bg-royal-700 text-white rounded-xl font-bold shrink-0">
              <Link href={`/kurslar/${rec.courseSlug}`}>
                Kursu İncele <ArrowRight className="h-4 w-4 ml-1" />
              </Link>
            </Button>
          </div>

          <div className="flex flex-wrap gap-3 justify-center pt-2">
            <Button asChild variant="gold" className="text-navy-900 font-bold rounded-xl">
              <Link href={`/iletisim?seviye=${result.level}&kurs=${encodeURIComponent(rec.courseTitle)}`}>
                Eğitmenle Plan Oluştur
              </Link>
            </Button>
            <Button type="button" variant="outline" className="rounded-xl" onClick={handleRestart}>
              <RotateCcw className="h-4 w-4 mr-1.5" /> Testi Tekrar Çöz
            </Button>
          </div>
        </div>

        {/* Detailed Question Review */}
        <div className="space-y-4">
          <h2 className="font-display text-xl font-bold text-foreground">
            Soru Bazlı Değerlendirme
          </h2>
          {result.review.map((item, idx) => (
            <div
              key={item.questionId}
              className="p-5 rounded-2xl border border-border/70 bg-card space-y-2.5"
            >
              <div className="flex items-start justify-between gap-3">
                <p className="font-semibold text-sm sm:text-base text-foreground">
                  {idx + 1}. {item.questionText.replace(/^\d+\.\s*/, '')}
                </p>
                <Badge variant={item.isCorrect ? 'success' : 'destructive'} className="shrink-0">
                  {item.isCorrect ? (
                    <span className="inline-flex items-center gap-1">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Doğru
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1">
                      <XCircle className="h-3.5 w-3.5" /> Yanlış
                    </span>
                  )}
                </Badge>
              </div>
              <div className="text-xs sm:text-sm space-y-1">
                <p className="text-muted-foreground">
                  Sizin cevabınız:{' '}
                  <strong className={item.isCorrect ? 'text-green-600 dark:text-green-400' : 'text-destructive'}>
                    {item.selectedOptionText || 'Boş bırakıldı'}
                  </strong>
                </p>
                {!item.isCorrect && (
                  <p className="text-muted-foreground">
                    Doğru cevap:{' '}
                    <strong className="text-green-600 dark:text-green-400">
                      {item.correctOptionText}
                    </strong>
                  </p>
                )}
              </div>
              <p className="text-xs text-muted-foreground bg-muted/50 p-3 rounded-xl leading-relaxed">
                <strong>Açıklama ({item.level}):</strong> {item.explanation}
              </p>
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
          <span>
            Soru {currentIdx + 1} / {total}
          </span>
          <span>{answeredCount} soru yanıtlandı</span>
        </div>
        <Progress value={progressPct} className="h-2.5" />
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={currentQuestion.id}
          initial={{ opacity: 0, x: 12 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -12 }}
          transition={{ duration: 0.2 }}
          className="p-6 sm:p-8 rounded-3xl border border-border/70 bg-card shadow-lg space-y-6"
        >
          <h2 className="font-display text-xl sm:text-2xl font-bold text-foreground leading-snug">
            {currentQuestion.question_text}
          </h2>

          <div className="space-y-3" role="radiogroup" aria-label="Soru seçenekleri">
            {currentQuestion.options.map((opt) => {
              const selected = answers[currentQuestion.id] === opt.id
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => handleSelect(opt.id)}
                  className={`w-full text-left p-4 rounded-2xl border-2 transition-all flex items-center gap-3 ${
                    selected
                      ? 'border-royal-600 bg-royal-50 dark:bg-royal-950/60 text-foreground font-semibold'
                      : 'border-border/70 bg-background hover:border-royal-400/60 text-foreground/90'
                  }`}
                >
                  <span
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 uppercase ${
                      selected
                        ? 'bg-royal-600 text-white'
                        : 'bg-muted text-muted-foreground'
                    }`}
                  >
                    {opt.id}
                  </span>
                  <span className="text-sm sm:text-base">{opt.option_text}</span>
                </button>
              )
            })}
          </div>

          <div className="flex items-center justify-between gap-3 pt-4 border-t border-border/60">
            <Button
              type="button"
              variant="outline"
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
              className="rounded-xl"
            >
              <ArrowLeft className="h-4 w-4 mr-1" /> Önceki
            </Button>

            {currentIdx < total - 1 ? (
              <Button
                type="button"
                disabled={!answers[currentQuestion.id]}
                onClick={() => setCurrentIdx((i) => Math.min(total - 1, i + 1))}
                className="bg-royal-600 hover:bg-royal-700 text-white rounded-xl font-bold"
              >
                Sonraki Soru <ArrowRight className="h-4 w-4 ml-1" />
              </Button>
            ) : (
              <Button
                type="button"
                isLoading={submitting}
                disabled={answeredCount === 0}
                onClick={handleFinish}
                className="bg-royal-600 hover:bg-royal-700 text-white rounded-xl font-bold"
              >
                Testi Tamamla ve Sonucu Gör
              </Button>
            )}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
