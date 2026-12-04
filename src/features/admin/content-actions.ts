'use server'

import { revalidatePath, revalidateTag } from 'next/cache'
import { CACHE_TAGS } from '@/services/catalog'
import { z } from 'zod'
import { fail, guard, audit, safeDbError, type ActionResult } from '@/lib/server-action'
import {
  announcementSchema,
  blogSchema,
  fieldErrors,
  questionSchema,
  quizSchema,
  siteSettingsSchema,
  sniffImage,
  testimonialSchema,
  validateImageFile,
} from '@/lib/validation'

const uuid = z.string().uuid()

/* --------------------------------- Quizzes --------------------------------- */

export async function saveQuiz(id: string | null, input: unknown): Promise<ActionResult<{ id: string }>> {
  const g = await guard('quiz:manage')
  if (!g.ok) return g.result
  const parsed = quizSchema.safeParse(input)
  if (!parsed.success) return fail('Test bilgilerini kontrol edin.', fieldErrors(parsed.error))

  if (id) {
    if (!uuid.safeParse(id).success) return fail('Geçersiz test.')
    const { error } = await g.supabase.from('quizzes').update(parsed.data).eq('id', id)
    if (error) return fail(safeDbError(error))
    await audit(g.session.user.id, 'quiz.updated', 'quiz', id)
    revalidatePath('/admin/testler')
    revalidatePath(`/admin/testler/${id}`)
    return { ok: true, data: { id }, message: 'Test güncellendi.' }
  }

  const { data, error } = await g.supabase.from('quizzes').insert(parsed.data).select('id').single()
  if (error) return fail(safeDbError(error))
  const newId = (data as { id: string }).id
  await audit(g.session.user.id, 'quiz.created', 'quiz', newId)
  revalidatePath('/admin/testler')
  return { ok: true, data: { id: newId }, message: 'Test oluşturuldu.' }
}

export async function toggleQuizPublished(id: string, isPublished: boolean): Promise<ActionResult> {
  const g = await guard('quiz:manage')
  if (!g.ok) return g.result
  if (!uuid.safeParse(id).success) return fail('Geçersiz test.')
  const { error } = await g.supabase.from('quizzes').update({ is_published: isPublished }).eq('id', id)
  if (error) return fail(safeDbError(error))
  revalidatePath('/admin/testler')
  return { ok: true, message: isPublished ? 'Test yayınlandı.' : 'Test taslağa alındı.' }
}

export async function deleteQuiz(id: string): Promise<ActionResult> {
  const g = await guard('quiz:manage')
  if (!g.ok) return g.result
  if (!uuid.safeParse(id).success) return fail('Geçersiz test.')
  const { error } = await g.supabase.from('quizzes').delete().eq('id', id)
  if (error) return fail(safeDbError(error))
  await audit(g.session.user.id, 'quiz.deleted', 'quiz', id)
  revalidatePath('/admin/testler')
  return { ok: true, message: 'Test silindi.' }
}

/* -------------------------------- Questions -------------------------------- */

export async function saveQuestion(
  questionId: string | null,
  input: unknown
): Promise<ActionResult<{ id: string }>> {
  const g = await guard('quiz:manage')
  if (!g.ok) return g.result
  const parsed = questionSchema.safeParse(input)
  if (!parsed.success) return fail('Soru ve seçenekleri kontrol edin.', fieldErrors(parsed.error))
  const { quiz_id, question_text, explanation, options, correct_index } = parsed.data

  if (questionId) {
    if (!uuid.safeParse(questionId).success) return fail('Geçersiz soru.')
    const { error } = await g.supabase
      .from('quiz_questions')
      .update({ question_text, explanation })
      .eq('id', questionId)
    if (error) return fail(safeDbError(error))
    await g.supabase.from('quiz_options').delete().eq('question_id', questionId)
    const { error: optErr } = await g.supabase.from('quiz_options').insert(
      options.map((text, idx) => ({
        question_id: questionId,
        option_text: text,
        is_correct: idx === correct_index,
        order_index: idx + 1,
      }))
    )
    if (optErr) return fail(safeDbError(optErr))
    revalidatePath('/admin/sorular')
    revalidatePath(`/admin/testler/${quiz_id}`)
    return { ok: true, data: { id: questionId }, message: 'Soru güncellendi.' }
  }

  const { count } = await g.supabase
    .from('quiz_questions')
    .select('*', { count: 'exact', head: true })
    .eq('quiz_id', quiz_id)
  const { data, error } = await g.supabase
    .from('quiz_questions')
    .insert({ quiz_id, question_text, explanation, order_index: (count ?? 0) + 1 })
    .select('id')
    .single()
  if (error) return fail(safeDbError(error))
  const newId = (data as { id: string }).id
  const { error: optErr } = await g.supabase.from('quiz_options').insert(
    options.map((text, idx) => ({
      question_id: newId,
      option_text: text,
      is_correct: idx === correct_index,
      order_index: idx + 1,
    }))
  )
  if (optErr) return fail(safeDbError(optErr))
  revalidatePath('/admin/sorular')
  revalidatePath('/admin/testler')
  return { ok: true, data: { id: newId }, message: 'Soru eklendi.' }
}

export async function deleteQuestion(id: string): Promise<ActionResult> {
  const g = await guard('quiz:manage')
  if (!g.ok) return g.result
  if (!uuid.safeParse(id).success) return fail('Geçersiz soru.')
  const { error } = await g.supabase.from('quiz_questions').delete().eq('id', id)
  if (error) return fail(safeDbError(error))
  revalidatePath('/admin/sorular')
  revalidatePath('/admin/testler')
  return { ok: true, message: 'Soru silindi.' }
}

/* ------------------------------ Announcements ------------------------------ */

export async function saveAnnouncement(id: string | null, input: unknown): Promise<ActionResult> {
  const g = await guard('announcement:publish')
  if (!g.ok) return g.result
  const parsed = announcementSchema.safeParse(input)
  if (!parsed.success) return fail('Duyuru alanlarını kontrol edin.', fieldErrors(parsed.error))

  if (id) {
    if (!uuid.safeParse(id).success) return fail('Geçersiz duyuru.')
    const { error } = await g.supabase.from('announcements').update(parsed.data).eq('id', id)
    if (error) return fail(safeDbError(error))
    revalidatePath('/admin/duyurular')
    return { ok: true, message: 'Duyuru güncellendi.' }
  }

  const { error } = await g.supabase.from('announcements').insert({
    ...parsed.data,
    created_by: g.session.user.id,
    published_at: parsed.data.is_published ? new Date().toISOString() : null,
  })
  if (error) return fail(safeDbError(error))
  await audit(g.session.user.id, 'announcement.created', 'announcement')
  revalidatePath('/admin/duyurular')
  return {
    ok: true,
    message: parsed.data.is_published
      ? 'Duyuru yayınlandı ve öğrencilere bildirim gönderildi.'
      : 'Duyuru taslak olarak kaydedildi.',
  }
}

export async function deleteAnnouncement(id: string): Promise<ActionResult> {
  const g = await guard('announcement:publish')
  if (!g.ok) return g.result
  if (!uuid.safeParse(id).success) return fail('Geçersiz duyuru.')
  const { error } = await g.supabase.from('announcements').delete().eq('id', id)
  if (error) return fail(safeDbError(error))
  revalidatePath('/admin/duyurular')
  return { ok: true, message: 'Duyuru silindi.' }
}

/* ---------------------------------- Blog ----------------------------------- */

export async function saveBlogPost(id: string | null, input: unknown): Promise<ActionResult<{ id: string }>> {
  const g = await guard('blog:manage')
  if (!g.ok) return g.result
  const parsed = blogSchema.safeParse(input)
  if (!parsed.success) return fail('Blog alanlarını kontrol edin.', fieldErrors(parsed.error))
  const row = {
    ...parsed.data,
    published_at: parsed.data.is_published ? parsed.data.published_at || new Date().toISOString() : null,
  }

  if (id) {
    if (!uuid.safeParse(id).success) return fail('Geçersiz yazı.')
    const { error } = await g.supabase.from('blog_posts').update(row).eq('id', id)
    if (error) return fail(safeDbError(error))
    await audit(g.session.user.id, 'blog.updated', 'blog_post', id)
    revalidatePath('/admin/blog')
    revalidatePath('/blog')
    revalidatePath(`/blog/${row.slug}`)
    revalidateTag(CACHE_TAGS.blog)
    return { ok: true, data: { id }, message: 'Blog yazısı güncellendi.' }
  }

  const { data, error } = await g.supabase
    .from('blog_posts')
    .insert({ ...row, author_id: g.session.user.id })
    .select('id')
    .single()
  if (error) return fail(safeDbError(error))
  const newId = (data as { id: string }).id
  await audit(g.session.user.id, 'blog.created', 'blog_post', newId)
  revalidatePath('/admin/blog')
  revalidatePath('/blog')
  revalidateTag(CACHE_TAGS.blog)
  return { ok: true, data: { id: newId }, message: 'Blog yazısı oluşturuldu.' }
}

export async function deleteBlogPost(id: string): Promise<ActionResult> {
  const g = await guard('blog:manage')
  if (!g.ok) return g.result
  if (!uuid.safeParse(id).success) return fail('Geçersiz yazı.')
  const { error } = await g.supabase.from('blog_posts').delete().eq('id', id)
  if (error) return fail(safeDbError(error))
  revalidatePath('/admin/blog')
  revalidatePath('/blog')
  revalidateTag(CACHE_TAGS.blog)
  return { ok: true, message: 'Blog yazısı silindi.' }
}

export async function uploadBlogImage(formData: FormData): Promise<ActionResult<{ url: string }>> {
  const g = await guard('blog:manage')
  if (!g.ok) return g.result
  const file = formData.get('file') as File | null
  const err = validateImageFile(file)
  if (err) return fail(err)
  if (!(await sniffImage(file!))) return fail('Dosya içeriği geçerli bir görsel değil.')
  const ext = file!.type === 'image/png' ? 'png' : file!.type === 'image/webp' ? 'webp' : 'jpg'
  const path = `posts/${Date.now()}.${ext}`
  const { error } = await g.supabase.storage
    .from('blog-images')
    .upload(path, file!, { contentType: file!.type })
  if (error) return fail('Görsel yüklenemedi. Storage bucket kurulumunu kontrol edin.')
  const { data } = g.supabase.storage.from('blog-images').getPublicUrl(path)
  return { ok: true, data: { url: data.publicUrl }, message: 'Kapak görseli yüklendi.' }
}

/* ------------------------------ Testimonials ------------------------------- */

export async function saveTestimonial(id: string | null, input: unknown): Promise<ActionResult> {
  const g = await guard('testimonial:moderate')
  if (!g.ok) return g.result
  const parsed = testimonialSchema.safeParse(input)
  if (!parsed.success) return fail('Yorum bilgilerini kontrol edin.', fieldErrors(parsed.error))

  if (id) {
    if (!uuid.safeParse(id).success) return fail('Geçersiz yorum.')
    const { error } = await g.supabase.from('testimonials').update(parsed.data).eq('id', id)
    if (error) return fail(safeDbError(error))
  } else {
    const { error } = await g.supabase.from('testimonials').insert(parsed.data)
    if (error) return fail(safeDbError(error))
  }
  revalidatePath('/admin/yorumlar')
  revalidatePath('/yorumlar')
  revalidatePath('/')
  revalidateTag(CACHE_TAGS.testimonials)
  return { ok: true, message: id ? 'Yorum güncellendi.' : 'Yorum eklendi.' }
}

export async function setTestimonialApproval(id: string, approved: boolean): Promise<ActionResult> {
  const g = await guard('testimonial:moderate')
  if (!g.ok) return g.result
  if (!uuid.safeParse(id).success) return fail('Geçersiz yorum.')
  const { error } = await g.supabase.from('testimonials').update({ is_approved: approved }).eq('id', id)
  if (error) return fail(safeDbError(error))
  revalidatePath('/admin/yorumlar')
  revalidatePath('/yorumlar')
  revalidatePath('/')
  revalidateTag(CACHE_TAGS.testimonials)
  return { ok: true, message: approved ? 'Yorum onaylandı ve yayınlandı.' : 'Yorum yayından kaldırıldı.' }
}

export async function deleteTestimonial(id: string): Promise<ActionResult> {
  const g = await guard('testimonial:moderate')
  if (!g.ok) return g.result
  if (!uuid.safeParse(id).success) return fail('Geçersiz yorum.')
  const { error } = await g.supabase.from('testimonials').delete().eq('id', id)
  if (error) return fail(safeDbError(error))
  revalidatePath('/admin/yorumlar')
  revalidatePath('/yorumlar')
  revalidatePath('/')
  revalidateTag(CACHE_TAGS.testimonials)
  return { ok: true, message: 'Yorum silindi.' }
}

/* ------------------------------ Applications ------------------------------- */

export async function deleteApplication(id: string): Promise<ActionResult> {
  const g = await guard('application:review')
  if (!g.ok) return g.result
  if (!uuid.safeParse(id).success) return fail('Geçersiz başvuru.')
  const { error } = await g.supabase.from('course_applications').delete().eq('id', id)
  if (error) return fail(safeDbError(error))
  await audit(g.session.user.id, 'application.deleted', 'course_application', id)
  revalidatePath('/admin/basvurular')
  revalidatePath('/admin/panel')
  return { ok: true, message: 'Başvuru silindi.' }
}

/* ------------------------------ Site Settings ------------------------------ */

export async function saveSiteSettings(input: unknown): Promise<ActionResult> {
  const g = await guard('settings:manage')
  if (!g.ok) return g.result
  const parsed = siteSettingsSchema.safeParse(input)
  if (!parsed.success) return fail('Ayar alanlarını kontrol edin.', fieldErrors(parsed.error))
  const v = parsed.data
  const rows = [
    {
      key: 'contact',
      value: { email: v.email, phone: v.phone, whatsapp: v.whatsapp, location: v.location },
      updated_at: new Date().toISOString(),
    },
    {
      key: 'teacher',
      value: { name: v.teacher_name, title: v.teacher_title, bio: v.teacher_bio },
      updated_at: new Date().toISOString(),
    },
    {
      key: 'features',
      value: {
        certificates_enabled: v.certificates_enabled,
        placement_test_enabled: v.placement_test_enabled,
        registrations_open: v.registrations_open,
      },
      updated_at: new Date().toISOString(),
    },
    {
      key: 'video',
      value: { provider: v.video_provider },
      updated_at: new Date().toISOString(),
    },
  ]
  const { error } = await g.supabase.from('site_settings').upsert(rows, { onConflict: 'key' })
  if (error) return fail(safeDbError(error))
  await audit(g.session.user.id, 'settings.updated', 'site_settings')
  revalidatePath('/', 'layout')
  revalidatePath('/admin/ayarlar')
  revalidateTag(CACHE_TAGS.settings)
  return { ok: true, message: 'Platform ayarları kaydedildi.' }
}
