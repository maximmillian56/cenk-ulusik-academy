import { notFound } from 'next/navigation'
import { requireStudent } from '@/lib/auth'
import { getLessonPageData } from '@/services/student'
import { resolvePlayback } from '@/lib/video'
import { LessonPlayerClient } from '@/features/learning/lesson-player-client'

interface PageProps {
  params: Promise<{ lessonId: string }>
}

export default async function StudentLessonPage({ params }: PageProps) {
  const { lessonId } = await params
  const session = await requireStudent(`/ogrenci/ders/${lessonId}`)
  const data = await getLessonPageData(lessonId, session.user.id)

  if (!data) notFound()

  const playback = await resolvePlayback(data.lesson.video_provider, data.lesson.video_url)

  return <LessonPlayerClient data={data} playback={playback} isDemo={Boolean(session.isDemo)} />
}
