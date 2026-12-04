'use server'

import { revalidatePath, revalidateTag } from 'next/cache'
import { z } from 'zod'
import { createAdminClient } from '@/lib/supabase/admin'
import { fail, guard, audit, rateLimit, safeDbError, type ActionResult } from '@/lib/server-action'
import { profileSchema, notificationPrefsSchema, fieldErrors } from '@/lib/validation'
import type { AttemptReview, StudentQuizPayload } from '@/types/models'

const uuid = z.string().uuid()

/* ----------------------------- Lesson progress ----------------------------- */

async function lessonCourse(
  supabase: Awaited<ReturnType<typeof import('@/lib/supabase/server').createClient>>,
  lessonId: string
) {
  const { data } = await supabase.from('lessons').select('course_id').eq('id', lessonId).maybeSingle()
  return (data as { course_id: string } | null)?.course_id ?? null
}

export async function saveLessonPosition(lessonId: string, seconds: number): Promise<ActionResult> {
  const g = await guard()
  if (!g.ok) return g.result
  if (!uuid.safeParse(lessonId).success) return fail('Geçersiz ders.')
  const courseId = await lessonCourse(g.supabase, lessonId)
  if (!courseId) return fail('Ders bulunamadı.')
  const pos = Math.max(0, Math.min(36000, Math.floor(seconds)))
  const { error } = await g.supabase.from('lesson_progress').upsert(
    {
      student_id: g.session.user.id,
      lesson_id: lessonId,
      course_id: courseId,
      progress_seconds: pos,
    },
    { onConflict: 'student_id,lesson_id' }
  )
  if (error) return fail(safeDbError(error))
  return { ok: true }
}

export async function setLessonCompleted(lessonId: string, completed: boolean): Promise<ActionResult> {
  const g = await guard()
  if (!g.ok) return g.result
  if (!uuid.safeParse(lessonId).success) return fail('Geçersiz ders.')
  const courseId = await lessonCourse(g.supabase, lessonId)
  if (!courseId) return fail('Ders bulunamadı.')
  const { error } = await g.supabase.from('lesson_progress').upsert(
    {
      student_id: g.session.user.id,
      lesson_id: lessonId,
      course_id: courseId,
      is_completed: completed,
      completed_at: completed ? new Date().toISOString() : null,
    },
    { onConflict: 'student_id,lesson_id' }
  )
  if (error) {
    return fail(error.code === '42501' ? 'İlerleme kaydı için kursa kayıtlı olmalısınız.' : safeDbError(error))
  }
  revalidatePath('/ogrenci', 'layout')
  return {
    ok: true,
    message: completed ? 'Ders tamamlandı olarak işaretlendi.' : 'Tamamlanma işareti kaldırıldı.',
  }
}

export async function saveLessonNotes(lessonId: string, notes: string): Promise<ActionResult> {
  const g = await guard()
  if (!g.ok) return g.result
  if (!uuid.safeParse(lessonId).success) return fail('Geçersiz ders.')
  const courseId = await lessonCourse(g.supabase, lessonId)
  if (!courseId) return fail('Ders bulunamadı.')
  const { error } = await g.supabase.from('lesson_progress').upsert(
    {
      student_id: g.session.user.id,
      lesson_id: lessonId,
      course_id: courseId,
      notes: notes.slice(0, 10000),
    },
    { onConflict: 'student_id,lesson_id' }
  )
  if (error) {
    return fail(error.code === '42501' ? 'Not kaydetmek için kursa kayıtlı olmalısınız.' : safeDbError(error))
  }
  revalidatePath(`/ogrenci/ders/${lessonId}`)
  return { ok: true, message: 'Notlarınız kaydedildi.' }
}

/** Short-lived signed URL for a private resource. RLS on lesson_resources enforces enrollment. */
export async function getResourceUrl(resourceId: string): Promise<ActionResult<{ url: string }>> {
  const g = await guard()
  if (!g.ok) return g.result
  if (!uuid.safeParse(resourceId).success) return fail('Geçersiz kaynak.')
  const { data } = await g.supabase
    .from('lesson_resources')
    .select('file_url,storage_path')
    .eq('id', resourceId)
    .maybeSingle()
  const r = data as { file_url: string; storage_path: string | null } | null
  if (!r) return fail('Bu kaynağa erişiminiz yok.')
  if (!r.storage_path) {
    if (!r.file_url || !/^https:\/\/|^\//.test(r.file_url)) {
      return fail('Geçersiz kaynak bağlantısı.')
    }
    return { ok: true, data: { url: r.file_url } }
  }
  const admin = createAdminClient()
  if (!admin) return fail('Depolama yapılandırılmamış.')
  const { data: signed } = await admin.storage
    .from('lesson-resources')
    .createSignedUrl(r.storage_path, 300, { download: true })
  if (!signed?.signedUrl) return fail('Dosya bulunamadı.')
  return { ok: true, data: { url: signed.signedUrl } }
}

/* ---------------------------- Free Enrollment ------------------------------ */

export async function enrollFreeCourse(courseId: string): Promise<ActionResult<{ course_id: string }>> {
  const g = await guard()
  if (!g.ok) return g.result
  if (!uuid.safeParse(courseId).success) return fail('Geçersiz kurs.')
  const { error } = await g.supabase.rpc('enroll_free_course', { p_course_id: courseId })
  if (error) return fail(safeDbError(error))
  await audit(g.session.user.id, 'enrollment.self_free', 'course', courseId)
  revalidatePath('/ogrenci', 'layout')
  return { ok: true, data: { course_id: courseId }, message: 'Kursa kaydınız oluşturuldu.' }
}

/* --------------------------------- Quizzes --------------------------------- */

export async function startQuiz(quizId: string): Promise<ActionResult<StudentQuizPayload>> {
  const g = await guard()
  if (!g.ok) return g.result
  if (!uuid.safeParse(quizId).success) return fail('Geçersiz test.')
  if (!(await rateLimit(`quiz-start:${g.session.user.id}`, 30, 600))) {
    return fail('Çok fazla istek. Lütfen biraz bekleyin.')
  }
  const { data, error } = await g.supabase.rpc('start_quiz_attempt', { p_quiz_id: quizId })
  if (error) return fail(safeDbError(error))
  return { ok: true, data: data as StudentQuizPayload }
}

export async function saveQuizAnswer(
  attemptId: string,
  questionId: string,
  optionId: string | null
): Promise<ActionResult> {
  const g = await guard()
  if (!g.ok) return g.result
  if (
    !uuid.safeParse(attemptId).success ||
    !uuid.safeParse(questionId).success ||
    (optionId && !uuid.safeParse(optionId).success)
  ) {
    return fail('Geçersiz yanıt.')
  }
  const { error } = await g.supabase.rpc('save_quiz_answer', {
    p_attempt_id: attemptId,
    p_question_id: questionId,
    p_option_id: optionId,
  })
  if (error) return fail(safeDbError(error))
  return { ok: true }
}

export interface SubmitQuizPayload {
  attempt_id: string
  score: number
  passed: boolean
  correct_answers: number
  total_questions: number
  show_results: boolean
}

export async function submitQuiz(attemptId: string): Promise<ActionResult<SubmitQuizPayload>> {
  const g = await guard()
  if (!g.ok) return g.result
  if (!uuid.safeParse(attemptId).success) return fail('Geçersiz deneme.')
  const { data, error } = await g.supabase.rpc('submit_quiz_attempt', { p_attempt_id: attemptId })
  if (error) return fail(safeDbError(error))
  const payload = data as SubmitQuizPayload
  await audit(g.session.user.id, 'quiz.submitted', 'quiz_attempt', attemptId, { score: payload?.score })
  revalidatePath('/ogrenci', 'layout')
  return { ok: true, data: payload }
}

export async function getAttemptReview(attemptId: string): Promise<ActionResult<AttemptReview>> {
  const g = await guard()
  if (!g.ok) return g.result
  if (!uuid.safeParse(attemptId).success) return fail('Geçersiz deneme.')
  const { data, error } = await g.supabase.rpc('get_attempt_review', { p_attempt_id: attemptId })
  if (error) return fail(safeDbError(error))
  return { ok: true, data: data as AttemptReview }
}

/* ------------------------------ Certificates ------------------------------- */

export async function claimCertificate(courseId: string): Promise<ActionResult<{ verification_id: string }>> {
  const g = await guard()
  if (!g.ok) return g.result
  if (!uuid.safeParse(courseId).success) return fail('Geçersiz kurs.')
  const { data, error } = await g.supabase.rpc('claim_certificate', { p_course_id: courseId })
  if (error) return fail(safeDbError(error))
  await audit(g.session.user.id, 'certificate.issued', 'course', courseId)
  revalidatePath('/ogrenci', 'layout')
  return { ok: true, data: data as { verification_id: string }, message: 'Sertifikanız oluşturuldu.' }
}

/* ----------------------------- Notifications ------------------------------- */

export async function markNotificationRead(id: string): Promise<ActionResult> {
  const g = await guard()
  if (!g.ok) return g.result
  if (!uuid.safeParse(id).success) return fail('Geçersiz bildirim.')
  const { error } = await g.supabase
    .from('notifications')
    .update({ is_read: true })
    .eq('id', id)
    .eq('user_id', g.session.user.id)
  if (error) return fail(safeDbError(error))
  revalidatePath('/ogrenci', 'layout')
  return { ok: true }
}

export async function markAllNotificationsRead(): Promise<ActionResult> {
  const g = await guard()
  if (!g.ok) return g.result
  const { error } = await g.supabase
    .from('notifications')
    .update({ is_read: true })
    .eq('user_id', g.session.user.id)
    .eq('is_read', false)
  if (error) return fail(safeDbError(error))
  revalidatePath('/ogrenci', 'layout')
  return { ok: true, message: 'Tüm bildirimler okundu olarak işaretlendi.' }
}

export async function deleteNotification(id: string): Promise<ActionResult> {
  const g = await guard()
  if (!g.ok) return g.result
  if (!uuid.safeParse(id).success) return fail('Geçersiz bildirim.')
  const { error } = await g.supabase
    .from('notifications')
    .delete()
    .eq('id', id)
    .eq('user_id', g.session.user.id)
  if (error) return fail(safeDbError(error))
  revalidatePath('/ogrenci', 'layout')
  return { ok: true, message: 'Bildirim silindi.' }
}

/* ----------------------------- Testimonials -------------------------------- */

const studentTestimonialSchema = z.object({
  student_name: z.string().trim().min(2, 'Ad soyad en az 2 karakter olmalıdır.').max(80),
  student_title: z.string().trim().max(80).optional(),
  course_id: uuid.nullable().optional(),
  rating: z.coerce.number().int().min(1).max(5),
  content: z.string().trim().min(10, 'Yorum en az 10 karakter olmalıdır.').max(1500),
})

export async function submitTestimonial(input: unknown): Promise<ActionResult> {
  const g = await guard()
  if (!g.ok) return g.result
  const parsed = studentTestimonialSchema.safeParse(input)
  if (!parsed.success) return fail('Lütfen yorum alanlarını kontrol edin.', fieldErrors(parsed.error))
  if (!(await rateLimit(`testimonial:${g.session.user.id}`, 3, 86400))) {
    return fail('Günde en fazla 3 yorum gönderebilirsiniz.')
  }
  const { error } = await g.supabase.from('testimonials').insert({
    student_name: parsed.data.student_name,
    student_title: parsed.data.student_title || null,
    course_id: parsed.data.course_id || null,
    rating: parsed.data.rating,
    content: parsed.data.content,
    is_approved: false,
  })
  if (error) return fail(safeDbError(error))
  await audit(g.session.user.id, 'testimonial.submitted', 'testimonial')
  return { ok: true, message: 'Yorumunuz alındı. Yönetici onayı sonrası yayınlanacaktır.' }
}

/* -------------------------------- Profile ---------------------------------- */

export async function updateProfile(input: unknown): Promise<ActionResult> {
  const g = await guard()
  if (!g.ok) return g.result
  const parsed = profileSchema.safeParse(input)
  if (!parsed.success) return fail('Lütfen alanları kontrol edin.', fieldErrors(parsed.error))
  const { error } = await g.supabase.from('profiles').update(parsed.data).eq('id', g.session.user.id)
  if (error) return fail(safeDbError(error))
  revalidatePath('/ogrenci', 'layout')
  revalidateTag(`user-session-${g.session.user.id}`)
  return { ok: true, message: 'Profiliniz güncellendi.' }
}

export async function updateNotificationPreferences(input: unknown): Promise<ActionResult> {
  const g = await guard()
  if (!g.ok) return g.result
  const parsed = notificationPrefsSchema.safeParse(input)
  if (!parsed.success) return fail('Geçersiz tercih.')
  const { error } = await g.supabase
    .from('profiles')
    .update({ notification_preferences: parsed.data })
    .eq('id', g.session.user.id)
  if (error) return fail(safeDbError(error))
  revalidatePath('/ogrenci/ayarlar')
  revalidateTag(`user-session-${g.session.user.id}`)
  return { ok: true, message: 'Bildirim tercihleriniz kaydedildi.' }
}

/** KVKK: records a deletion request; an admin completes it via the documented workflow. */
export async function requestAccountDeletion(): Promise<ActionResult> {
  const g = await guard()
  if (!g.ok) return g.result
  const { error } = await g.supabase
    .from('profiles')
    .update({ deletion_requested_at: new Date().toISOString() })
    .eq('id', g.session.user.id)
  if (error) return fail(safeDbError(error))
  await audit(g.session.user.id, 'account.deletion_requested', 'profile', g.session.user.id)
  revalidatePath('/ogrenci/ayarlar')
  revalidateTag(`user-session-${g.session.user.id}`)
  return { ok: true, message: 'Hesap silme talebiniz alındı. 30 gün içinde işleme alınacaktır.' }
}
