'use client'

import * as React from 'react'
import Link from 'next/link'
import {
  CheckCircle2,
  Circle,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  HelpCircle,
  Play,
  Save,
  BookOpen,
  Clock,
  Info,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { MarkdownContent } from '@/components/shared/markdown-content'
import {
  getResourceUrl,
  saveLessonNotes,
  saveLessonPosition,
  setLessonCompleted,
} from '@/features/learning/actions'
import { formatDuration } from '@/lib/utils'
import { toast } from '@/hooks/use-toast'
import type { LessonPageData } from '@/services/student'
import type { PlaybackSource } from '@/lib/video'

interface LessonPlayerClientProps {
  data: LessonPageData
  playback: PlaybackSource
  isDemo: boolean
}

export function LessonPlayerClient({ data, playback, isDemo }: LessonPlayerClientProps) {
  const { lesson, course, modules, resources, quizzes, prevId, nextId, enrolled } = data
  const videoRef = React.useRef<HTMLVideoElement | null>(null)
  const lastSavedSecRef = React.useRef<number>(data.progress?.progress_seconds ?? 0)

  const [completedIds, setCompletedIds] = React.useState<string[]>(data.completedIds)
  const [togglingComplete, setTogglingComplete] = React.useState(false)
  const [notes, setNotes] = React.useState(data.progress?.notes ?? '')
  const [savingNotes, setSavingNotes] = React.useState(false)
  const [downloadingId, setDownloadingId] = React.useState<string | null>(null)
  const [videoError, setVideoError] = React.useState(false)

  const isCompleted = completedIds.includes(lesson.id)

  // Resume playback position when metadata loads
  const handleLoadedMetadata = () => {
    const startSec = data.progress?.progress_seconds ?? 0
    if (videoRef.current && startSec > 5 && startSec < (videoRef.current.duration || Infinity) - 5) {
      videoRef.current.currentTime = startSec
    }
  }

  // Periodically persist playback position every 15s of change
  const handleTimeUpdate = () => {
    if (isDemo || !enrolled || !videoRef.current) return
    const current = Math.floor(videoRef.current.currentTime)
    if (Math.abs(current - lastSavedSecRef.current) >= 15) {
      lastSavedSecRef.current = current
      void saveLessonPosition(lesson.id, current)
    }
  }

  const handleToggleCompleted = async (nextState: boolean) => {
    if (isDemo) {
      setCompletedIds((prev) =>
        nextState ? Array.from(new Set([...prev, lesson.id])) : prev.filter((id) => id !== lesson.id)
      )
      toast({
        title: nextState ? 'Ders Tamamlandı (Demo)' : 'Tamamlanma Kaldırıldı (Demo)',
        description: nextState ? 'Harika gidiyorsunuz!' : 'Ders tamamlanmadı olarak güncellendi.',
      })
      return
    }
    setTogglingComplete(true)
    const res = await setLessonCompleted(lesson.id, nextState)
    setTogglingComplete(false)
    if (!res.ok) {
      toast({ title: 'İşlem Başarısız', description: res.error, variant: 'destructive' })
      return
    }
    setCompletedIds((prev) =>
      nextState ? Array.from(new Set([...prev, lesson.id])) : prev.filter((id) => id !== lesson.id)
    )
    toast({
      title: nextState ? 'Tebrikler! Ders Tamamlandı' : 'İşaret Kaldırıldı',
      description: res.message,
    })
  }

  const handleVideoEnded = () => {
    if (!isCompleted) {
      void handleToggleCompleted(true)
    }
  }

  const handleSaveNotes = async () => {
    if (isDemo) {
      toast({ title: 'Notlar Kaydedildi (Demo)', description: 'Canlı modda notlarınız profilinize saklanır.' })
      return
    }
    setSavingNotes(true)
    const res = await saveLessonNotes(lesson.id, notes)
    setSavingNotes(false)
    if (!res.ok) {
      toast({ title: 'Notlar Kaydedilemedi', description: res.error, variant: 'destructive' })
      return
    }
    toast({ title: 'Notlarınız Kaydedildi', description: res.message })
  }

  const handleDownloadResource = async (resItem: LessonPageData['resources'][number]) => {
    if (isDemo) {
      toast({
        title: 'Demo Kaynak Önizlemesi',
        description: `"${resItem.title}" dosyası canlı Supabase Storage kurulumunda indirilebilir.`,
      })
      return
    }
    setDownloadingId(resItem.id)
    const result = await getResourceUrl(resItem.id)
    setDownloadingId(null)
    if (!result.ok || !result.data?.url) {
      toast({
        title: 'Kaynak İndirilemedi',
        description: result.ok ? 'Bağlantı oluşturulamadı.' : result.error,
        variant: 'destructive',
      })
      return
    }
    window.open(result.data.url, '_blank', 'noopener,noreferrer')
  }

  return (
    <div className="space-y-6">
      {/* Breadcrumb & Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <Link href="/ogrenci/kurslarim" className="hover:text-royal-600 font-medium">
            Kurslarım
          </Link>
          <span>/</span>
          <Link href={`/ogrenci/kurs/${course.id}`} className="hover:text-royal-600 font-medium">
            {course.title}
          </Link>
          <span>/</span>
          <span className="text-foreground font-semibold">{lesson.title}</span>
        </div>

        {quizzes.length > 0 && (
          <Button asChild size="sm" variant="gold" className="text-navy-900 font-bold rounded-xl shrink-0">
            <Link href={`/ogrenci/test/${quizzes[0].id}`}>
              <HelpCircle className="h-4 w-4 mr-1.5" /> Ders Testini Çöz
            </Link>
          </Button>
        )}
      </div>

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Video / Content + Tabs */}
        <div className="lg:col-span-8 space-y-6">
          {lesson.lesson_type === 'video' && (
            <div className="rounded-3xl overflow-hidden border border-border/80 bg-black shadow-xl">
              {playback.kind === 'iframe' && playback.url ? (
                <div className="aspect-video w-full">
                  <iframe
                    src={playback.url}
                    title={lesson.title}
                    className="w-full h-full border-0"
                    allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              ) : (playback.kind === 'mp4' || playback.kind === 'hls') && playback.url && !videoError ? (
                <div className="aspect-video w-full bg-black">
                  <video
                    ref={videoRef}
                    key={playback.url}
                    src={playback.url}
                    controls
                    controlsList="nodownload"
                    playsInline
                    onLoadedMetadata={handleLoadedMetadata}
                    onTimeUpdate={handleTimeUpdate}
                    onEnded={handleVideoEnded}
                    onError={() => setVideoError(true)}
                    className="w-full h-full object-contain"
                  />
                </div>
              ) : (
                <div className="aspect-video w-full flex flex-col items-center justify-center p-8 text-center text-slate-300 bg-navy-900 space-y-3">
                  <Play className="h-12 w-12 text-gold-400 opacity-80" />
                  <p className="font-semibold text-sm">
                    {videoError
                      ? 'Video yüklenirken bir bağlantı sorunu oluştu.'
                      : playback.notice || 'Bu ders için henüz video eklenmedi.'}
                  </p>
                  {videoError && (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => setVideoError(false)}
                      className="rounded-xl border-white/20 text-white hover:bg-white/10"
                    >
                      Tekrar Dene
                    </Button>
                  )}
                </div>
              )}

              {playback.notice && (
                <div className="px-4 py-2.5 bg-navy-900/95 border-t border-white/10 text-xs text-slate-300 flex items-center gap-2">
                  <Info className="h-3.5 w-3.5 text-gold-400 shrink-0" />
                  <span>{playback.notice}</span>
                </div>
              )}
            </div>
          )}

          {/* Title & Completion Controls */}
          <div className="p-6 rounded-3xl border border-border/80 bg-card shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  {course.cefr_level && <Badge variant="gold">{course.cefr_level}</Badge>}
                  {lesson.video_duration_seconds > 0 && (
                    <span className="text-xs text-muted-foreground inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {formatDuration(lesson.video_duration_seconds)}
                    </span>
                  )}
                </div>
                <h1 className="font-display text-xl sm:text-2xl font-extrabold text-foreground">
                  {lesson.title}
                </h1>
                {lesson.description && (
                  <p className="text-sm text-muted-foreground">{lesson.description}</p>
                )}
              </div>

              <Button
                type="button"
                isLoading={togglingComplete}
                onClick={() => handleToggleCompleted(!isCompleted)}
                variant={isCompleted ? 'outline' : 'default'}
                className={
                  isCompleted
                    ? 'border-green-500/50 text-green-700 dark:text-green-400 rounded-xl font-bold shrink-0'
                    : 'bg-royal-600 hover:bg-royal-700 text-white rounded-xl font-bold shrink-0'
                }
              >
                <CheckCircle2 className="h-4 w-4 mr-1.5" />
                {isCompleted ? 'Tamamlandı ✓' : 'Dersi Tamamla'}
              </Button>
            </div>

            {/* Prev / Next Navigation */}
            <div className="flex items-center justify-between gap-3 pt-4 border-t border-border/60">
              {prevId ? (
                <Button asChild variant="outline" size="sm" className="rounded-xl">
                  <Link href={`/ogrenci/ders/${prevId}`}>
                    <ChevronLeft className="h-4 w-4 mr-1" /> Önceki Ders
                  </Link>
                </Button>
              ) : (
                <span />
              )}

              {nextId ? (
                <Button
                  asChild
                  size="sm"
                  className="bg-royal-600 hover:bg-royal-700 text-white rounded-xl font-bold"
                >
                  <Link href={`/ogrenci/ders/${nextId}`}>
                    Sonraki Ders <ChevronRight className="h-4 w-4 ml-1" />
                  </Link>
                </Button>
              ) : (
                <Button asChild size="sm" variant="gold" className="text-navy-900 font-bold rounded-xl">
                  <Link href={`/ogrenci/kurs/${course.id}`}>Kurs Özetine Dön</Link>
                </Button>
              )}
            </div>
          </div>

          {/* Lesson Tabs: Content / Personal Notes / Resources */}
          <Tabs defaultValue="content" className="w-full">
            <TabsList className="grid w-full grid-cols-3 rounded-2xl">
              <TabsTrigger value="content" className="rounded-xl text-xs sm:text-sm">
                <BookOpen className="h-4 w-4 mr-1.5 hidden sm:inline" /> Ders İçeriği
              </TabsTrigger>
              <TabsTrigger value="notes" className="rounded-xl text-xs sm:text-sm">
                <FileText className="h-4 w-4 mr-1.5 hidden sm:inline" /> Kişisel Notlarım
              </TabsTrigger>
              <TabsTrigger value="resources" className="rounded-xl text-xs sm:text-sm">
                <Download className="h-4 w-4 mr-1.5 hidden sm:inline" /> Kaynaklar ({resources.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="content" className="mt-4">
              <div className="p-6 rounded-3xl border border-border/70 bg-card">
                {lesson.content ? (
                  <MarkdownContent content={lesson.content} />
                ) : (
                  <p className="text-sm text-muted-foreground">
                    Bu ders için ek yazılı ders özeti bulunmamaktadır.
                  </p>
                )}
              </div>
            </TabsContent>

            <TabsContent value="notes" className="mt-4">
              <div className="p-6 rounded-3xl border border-border/70 bg-card space-y-4">
                <div>
                  <h2 className="font-display font-bold text-base text-foreground">
                    Kişisel Ders Notlarınız
                  </h2>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Önemli kalıpları ve kelime notlarınızı buraya kaydedin; yalnızca siz görebilirsiniz.
                  </p>
                </div>
                <Textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={6}
                  maxLength={10000}
                  placeholder="Örn: 'Seldom have I seen...' -> Negatif zarf başa geldiğinde devrik yapı kurulur."
                  className="rounded-2xl"
                />
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-muted-foreground">{notes.length} / 10000 karakter</span>
                  <Button
                    type="button"
                    isLoading={savingNotes}
                    onClick={handleSaveNotes}
                    className="bg-royal-600 hover:bg-royal-700 text-white rounded-xl font-bold"
                  >
                    {!savingNotes && <Save className="h-4 w-4 mr-1.5" />}
                    Notları Kaydet
                  </Button>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="resources" className="mt-4">
              <div className="p-6 rounded-3xl border border-border/70 bg-card space-y-3">
                {resources.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-6">
                    Bu ders için ek indirilebilir kaynak bulunmamaktadır.
                  </p>
                ) : (
                  resources.map((resItem) => (
                    <div
                      key={resItem.id}
                      className="p-4 rounded-2xl border border-border/60 bg-muted/30 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-royal-50 dark:bg-royal-950 text-royal-600 dark:text-royal-400 flex items-center justify-center shrink-0">
                          <FileText className="h-5 w-5" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-sm text-foreground truncate">
                            {resItem.title}
                          </p>
                          {resItem.file_size && (
                            <p className="text-xs text-muted-foreground">{resItem.file_size}</p>
                          )}
                        </div>
                      </div>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        isLoading={downloadingId === resItem.id}
                        onClick={() => handleDownloadResource(resItem)}
                        className="rounded-xl shrink-0"
                      >
                        <Download className="h-3.5 w-3.5 mr-1.5" /> İndir
                      </Button>
                    </div>
                  ))
                )}
              </div>
            </TabsContent>
          </Tabs>
        </div>

        {/* Right: Course Curriculum Playlist */}
        <aside className="lg:col-span-4 rounded-3xl border border-border/80 bg-card shadow-sm overflow-hidden sticky top-20">
          <div className="p-5 border-b border-border/60 bg-muted/40">
            <h2 className="font-display font-bold text-base text-foreground">Kurs Oynatma Listesi</h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              {completedIds.length} / {modules.reduce((s, m) => s + m.lessons.length, 0)} ders tamamlandı
            </p>
          </div>
          <div className="max-h-[70vh] overflow-y-auto divide-y divide-border/50">
            {modules.map((mod) => (
              <div key={mod.id} className="p-4 space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground px-2">
                  {mod.title}
                </h3>
                <div className="space-y-1">
                  {mod.lessons.map((item) => {
                    const active = item.id === lesson.id
                    const done = completedIds.includes(item.id)
                    return (
                      <Link
                        key={item.id}
                        href={`/ogrenci/ders/${item.id}`}
                        className={`flex items-start gap-2.5 p-2.5 rounded-xl text-xs transition-colors ${
                          active
                            ? 'bg-royal-600 text-white font-semibold'
                            : 'hover:bg-muted text-foreground/85'
                        }`}
                      >
                        {done ? (
                          <CheckCircle2
                            className={`h-4 w-4 shrink-0 mt-0.5 ${
                              active ? 'text-gold-300' : 'text-green-600 dark:text-green-400'
                            }`}
                          />
                        ) : (
                          <Circle
                            className={`h-4 w-4 shrink-0 mt-0.5 ${
                              active ? 'text-white/80' : 'text-muted-foreground'
                            }`}
                          />
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="leading-snug line-clamp-2">{item.title}</p>
                          {item.video_duration_seconds > 0 && (
                            <span
                              className={`text-[10px] mt-0.5 block ${
                                active ? 'text-white/75' : 'text-muted-foreground'
                              }`}
                            >
                              {formatDuration(item.video_duration_seconds)}
                            </span>
                          )}
                        </div>
                      </Link>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </div>
  )
}
