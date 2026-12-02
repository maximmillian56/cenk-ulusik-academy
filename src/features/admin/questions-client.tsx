'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { Plus, Edit3, Trash2, CheckCircle2, ListChecks } from 'lucide-react'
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
import { deleteQuestion, saveQuestion } from '@/features/admin/content-actions'
import { toast } from '@/hooks/use-toast'

export interface AdminQuestionItem {
  id: string
  question_text: string
  explanation: string | null
  order_index: number
  options: { id: string; option_text: string; is_correct: boolean; order_index: number }[]
}

interface QuestionsClientProps {
  quizzes: { id: string; title: string }[]
  selectedQuizId: string
  initialQuestions: AdminQuestionItem[]
  isDemo: boolean
}

export function QuestionsClient({
  quizzes,
  selectedQuizId,
  initialQuestions,
  isDemo,
}: QuestionsClientProps) {
  const router = useRouter()
  const [questions, setQuestions] = React.useState(initialQuestions)
  const [dialogOpen, setDialogOpen] = React.useState(false)
  const [editing, setEditing] = React.useState<AdminQuestionItem | null>(null)
  const [qText, setQText] = React.useState('')
  const [explanation, setExplanation] = React.useState('')
  const [opts, setOpts] = React.useState<[string, string, string, string]>(['', '', '', ''])
  const [correctIdx, setCorrectIdx] = React.useState(0)
  const [saving, setSaving] = React.useState(false)
  const [deleteTarget, setDeleteTarget] = React.useState<AdminQuestionItem | null>(null)
  const [deleting, setDeleting] = React.useState(false)

  React.useEffect(() => {
    setQuestions(initialQuestions)
  }, [initialQuestions])

  const openCreate = () => {
    setEditing(null)
    setQText('')
    setExplanation('')
    setOpts(['', '', '', ''])
    setCorrectIdx(0)
    setDialogOpen(true)
  }

  const openEdit = (q: AdminQuestionItem) => {
    const sorted = [...q.options].sort((a, b) => a.order_index - b.order_index)
    setEditing(q)
    setQText(q.question_text)
    setExplanation(q.explanation ?? '')
    setOpts([
      sorted[0]?.option_text ?? '',
      sorted[1]?.option_text ?? '',
      sorted[2]?.option_text ?? '',
      sorted[3]?.option_text ?? '',
    ])
    const ci = sorted.findIndex((o) => o.is_correct)
    setCorrectIdx(ci >= 0 ? ci : 0)
    setDialogOpen(true)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedQuizId) return
    if (isDemo) {
      const nextItem: AdminQuestionItem = {
        id: editing?.id ?? `demo-q-${Date.now()}`,
        question_text: qText,
        explanation: explanation || null,
        order_index: editing?.order_index ?? questions.length + 1,
        options: opts.map((text, idx) => ({
          id: `demo-opt-${idx}`,
          option_text: text,
          is_correct: idx === correctIdx,
          order_index: idx + 1,
        })),
      }
      setQuestions((prev) =>
        editing ? prev.map((x) => (x.id === editing.id ? nextItem : x)) : [...prev, nextItem]
      )
      setDialogOpen(false)
      toast({ title: editing ? 'Soru Güncellendi (Demo)' : 'Soru Eklendi (Demo)' })
      return
    }

    setSaving(true)
    const res = await saveQuestion(editing?.id ?? null, {
      quiz_id: selectedQuizId,
      question_text: qText,
      explanation,
      options: opts,
      correct_index: correctIdx,
    })
    setSaving(false)
    if (!res.ok) {
      toast({ title: 'Soru Kaydedilemedi', description: res.error, variant: 'destructive' })
      return
    }
    setDialogOpen(false)
    toast({ title: res.message || 'Kaydedildi' })
    router.refresh()
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    if (isDemo) {
      setQuestions((prev) => prev.filter((q) => q.id !== deleteTarget.id))
      setDeleteTarget(null)
      toast({ title: 'Soru Silindi (Demo)' })
      return
    }
    setDeleting(true)
    const res = await deleteQuestion(deleteTarget.id)
    setDeleting(false)
    setDeleteTarget(null)
    if (!res.ok) {
      toast({ title: 'Silinemedi', description: res.error, variant: 'destructive' })
      return
    }
    setQuestions((prev) => prev.filter((q) => q.id !== deleteTarget.id))
    toast({ title: 'Soru Silindi' })
    router.refresh()
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-foreground">
            Soru Bankası
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Test sorularını, 4 seçenekli şıkları, doğru cevap anahtarını ve açıklamaları yönetin.
          </p>
        </div>
        <Button
          type="button"
          onClick={openCreate}
          disabled={!selectedQuizId}
          className="bg-royal-600 hover:bg-royal-700 text-white rounded-xl font-bold shrink-0"
        >
          <Plus className="h-4 w-4 mr-1.5" /> Yeni Soru Ekle
        </Button>
      </div>

      {/* Quiz Selector */}
      <div className="p-4 rounded-2xl border border-border/80 bg-card flex flex-col sm:flex-row sm:items-center gap-3">
        <Label htmlFor="qbank-quiz" className="text-xs font-bold shrink-0">
          Seçili Test:
        </Label>
        <select
          id="qbank-quiz"
          value={selectedQuizId}
          onChange={(e) => router.push(`/admin/sorular?quizId=${e.target.value}`)}
          className="h-10 rounded-xl border border-input bg-background px-3 text-sm flex-1 max-w-xl"
        >
          {quizzes.map((q) => (
            <option key={q.id} value={q.id}>
              {q.title}
            </option>
          ))}
        </select>
        <Badge variant="royal">{questions.length} Soru</Badge>
      </div>

      {questions.length === 0 ? (
        <div className="p-12 rounded-3xl border border-border/70 bg-card text-center space-y-3">
          <ListChecks className="h-9 w-9 text-muted-foreground mx-auto" />
          <p className="text-sm text-muted-foreground">Bu testte henüz soru bulunmuyor.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {questions.map((q, idx) => (
            <div
              key={q.id}
              className="p-5 sm:p-6 rounded-3xl border border-border/80 bg-card shadow-sm space-y-3"
            >
              <div className="flex items-start justify-between gap-3">
                <h2 className="font-display font-bold text-base text-foreground">
                  {idx + 1}. {q.question_text}
                </h2>
                <div className="flex items-center gap-1.5 shrink-0">
                  <Button type="button" size="sm" variant="outline" onClick={() => openEdit(q)} className="rounded-xl">
                    <Edit3 className="h-3.5 w-3.5 mr-1" /> Düzenle
                  </Button>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    aria-label="Soruyu sil"
                    onClick={() => setDeleteTarget(q)}
                    className="h-9 w-9 text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-2">
                {q.options
                  .slice()
                  .sort((a, b) => a.order_index - b.order_index)
                  .map((o, oIdx) => (
                    <div
                      key={o.id}
                      className={`p-3 rounded-xl text-xs sm:text-sm flex items-center gap-2 border ${
                        o.is_correct
                          ? 'border-green-500/50 bg-green-50 dark:bg-green-950/40 text-green-800 dark:text-green-300 font-semibold'
                          : 'border-border/60 bg-muted/30 text-muted-foreground'
                      }`}
                    >
                      <span className="font-bold">{String.fromCharCode(65 + oIdx)})</span>
                      <span className="flex-1">{o.option_text}</span>
                      {o.is_correct && <CheckCircle2 className="h-4 w-4 text-green-600 shrink-0" />}
                    </div>
                  ))}
              </div>

              {q.explanation && (
                <p className="text-xs text-muted-foreground bg-muted/40 p-3 rounded-xl">
                  <strong>Açıklama:</strong> {q.explanation}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Question Editor Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="rounded-3xl max-w-xl max-h-[90vh] overflow-y-auto">
          <form onSubmit={handleSave} className="space-y-4">
            <DialogHeader>
              <DialogTitle className="font-display">
                {editing ? 'Soruyu Düzenle' : 'Yeni Soru Ekle'}
              </DialogTitle>
            </DialogHeader>

            <div className="space-y-1.5">
              <Label htmlFor="qb-text">Soru Metni *</Label>
              <Textarea
                id="qb-text"
                required
                minLength={3}
                rows={3}
                value={qText}
                onChange={(e) => setQText(e.target.value)}
                className="rounded-xl"
              />
            </div>

            <div className="space-y-2.5">
              <Label>Seçenekler (Doğru cevabı işaretleyin) *</Label>
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="flex items-center gap-2.5">
                  <input
                    type="radio"
                    name="correct-opt"
                    aria-label={`Seçenek ${String.fromCharCode(65 + i)} doğru`}
                    checked={correctIdx === i}
                    onChange={() => setCorrectIdx(i)}
                    className="h-4 w-4 accent-royal-600"
                  />
                  <span className="text-xs font-bold w-5">{String.fromCharCode(65 + i)})</span>
                  <Input
                    required
                    value={opts[i]}
                    onChange={(e) => {
                      const next = [...opts] as [string, string, string, string]
                      next[i] = e.target.value
                      setOpts(next)
                    }}
                    placeholder={`Seçenek ${String.fromCharCode(65 + i)}`}
                    className="rounded-xl flex-1"
                  />
                </div>
              ))}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="qb-exp">Çözüm Açıklaması (Sınav sonrası gösterilir)</Label>
              <Textarea
                id="qb-exp"
                rows={2}
                value={explanation}
                onChange={(e) => setExplanation(e.target.value)}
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
        title="Soruyu Sil?"
        description="Bu soru ve tüm şıkları kalıcı olarak silinecektir."
        confirmLabel="Sil"
        destructive
        loading={deleting}
        onConfirm={handleDelete}
      />
    </div>
  )
}
