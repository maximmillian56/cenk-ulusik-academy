import { notFound } from 'next/navigation'
import { requireAdmin } from '@/lib/auth'
import { getStudentDetail, listCourseOptions } from '@/services/admin'
import { StudentDetailClient } from '@/features/admin/student-detail-client'

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function AdminStudentDetailPage({ params }: PageProps) {
  const { id } = await params
  const session = await requireAdmin(`/admin/ogrenciler/${id}`)
  const [detail, courseOptions] = await Promise.all([getStudentDetail(id), listCourseOptions()])

  if (!detail) notFound()

  return (
    <StudentDetailClient
      detail={detail}
      courseOptions={courseOptions}
      actorRole={session.role}
      isSelf={session.user.id === detail.profile.id}
      isDemo={Boolean(session.isDemo)}
    />
  )
}
