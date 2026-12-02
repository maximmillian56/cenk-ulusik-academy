'use client'

import * as React from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Plus, Edit3, Trash2, ListChecks, HelpCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { deleteQuiz, toggleQuizPublished } from '@/features/admin/content-actions'
import { toast } from '@/hooks/use-toast'

interface AdminQuizItem {
  id: string
  title: string
  difficulty: string | null
  time_limit_minutes: number
  passing_percentage: number
  is_published: boolean
  course: { title: string } | null
  question_count: number
  attempt_count: number
  avg_score: number | null
  pass_rate: number | null
}

export function QuizzesListClient({
  initialQuizzes,
  isDemo,
}: {
  initialQuizzes: AdminQuizItem[]
  isDemo: boolean
}) {
  const router = useRouter()
  const [quizzes, setQuizzes] = React.useState(initialQuizzes)
  const [deleteTarget, setDeleteTarget] = React.useState<AdminQuizItem | null>(null)
  const [deleting, setDeleting] = React.useState(false)

  const handleToggle = async (id: string, nextVal: boolean) => {
    if (isDemo) {
      setQuizzes((prev) => prev.map((q) => (q.id === id ? { ...q, is_published: nextVal } : q)))
      toast({ title: nextVal ? 'Test Yayınlandı (Demo)' : 'Test Taslağa Alındı (Demo)' })
      return
    }
    const res = await toggleQuizPublished(id, nextVal)
    if (!res.ok) {
      toast({ title: 'Güncellenemedi', description: res.error, variant: 'destructive' })
      return
    }
    setQuizzes((prev) => prev.map((q) => (q.id === id ? { ...q, is_published: nextVal } : q)))
    toast({ title: res.message || 'Güncellendi' })
    router.refresh()
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    if (isDemo) {
      setQuizzes((prev) => prev.filter((q) => q.id !== deleteTarget.id))
      setDeleteTarget(null)
      toast({ title: 'Test Silindi (Demo)' })
      return
    }
    setDeleting(true)
    const res = await deleteQuiz(deleteTarget.id)
    setDeleting(false)
    setDeleteTarget(null)
    if (!res.ok) {
      toast({ title: 'Silinemedi', description: res.error, variant: 'destructive' })
      return
    }
    setQuizzes((prev) => prev.filter((q) => q.id !== deleteTarget.id))
    toast({ title: 'Test Silindi' })
    router.refresh()
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-foreground">
            Testler & Sınav Yönetimi
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Kurs testlerini oluşturun, soru ekleyin ve öğrenci başarı istatistiklerini izleyin.
          </p>
        </div>
        <Button asChild className="bg-royal-600 hover:bg-royal-700 text-white rounded-xl font-bold shrink-0">
          <Link href="/admin/testler/yeni">
            <Plus className="h-4 w-4 mr-1.5" /> Yeni Test Oluştur
          </Link>
        </Button>
      </div>

      {quizzes.length === 0 ? (
        <div className="p-12 rounded-3xl border border-border/70 bg-card text-center space-y-3">
          <HelpCircle className="h-9 w-9 text-muted-foreground mx-auto" />
          <p className="text-sm text-muted-foreground">Henüz test oluşturulmamış.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {quizzes.map((q) => (
            <div
              key={q.id}
              className="p-5 sm:p-6 rounded-3xl border border-border/80 bg-card shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  {q.difficulty && <Badge variant="gold">{q.difficulty}</Badge>}
                  <Badge variant={q.is_published ? 'success' : 'outline'}>
                    {q.is_published ? 'Yayında' : 'Taslak'}
                  </Badge>
                  {q.course?.title && <Badge variant="royal">{q.course.title}</Badge>}
                </div>
                <h2 className="font-display font-bold text-lg text-foreground">{q.title}</h2>
                <p className="text-xs text-muted-foreground">
                  {q.question_count} Soru • Süre: {q.time_limit_minutes > 0 ? `${q.time_limit_minutes} dk` : 'Sınırsız'} • Baraj: %{q.passing_percentage} • {q.attempt_count} Deneme
                  {q.avg_score !== null ? ` • Ort: %${q.avg_score} (Geçme: %${q.pass_rate})` : ''}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <Switch
                  aria-label="Yayın durumu"
                  checked={q.is_published}
                  onCheckedChange={(v) => void handleToggle(q.id, v)}
                />
                <Button asChild size="sm" variant="outline" className="rounded-xl">
                  <Link href={`/admin/sorular?quizId=${q.id}`}>
                    <ListChecks className="h-3.5 w-3.5 mr-1" /> Sorular ({q.question_count})
                  </Link>
                </Button>
                <Button asChild size="sm" className="bg-royal-600 hover:bg-royal-700 text-white rounded-xl">
                  <Link href={`/admin/testler/${q.id}`}>
                    <Edit3 className="h-3.5 w-3.5 mr-1" /> Düzenle
                  </Link>
                </Button>
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  aria-label="Testi sil"
                  onClick={() => setDeleteTarget(q)}
                  className="h-9 w-9 text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title="Testi Sil?"
        description={`"${deleteTarget?.title}" testi ve tüm soruları/denemeleri silinecektir.`}
        confirmLabel="Sil"
        destructive
        loading={deleting}
        onConfirm={handleDelete}
      />
    </div>
  )
}
