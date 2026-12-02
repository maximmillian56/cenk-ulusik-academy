import { createClient } from '@/lib/supabase/server'
import { isDemoContentEnabled, isSupabaseConfigured } from '@/lib/env'
import { DEMO_COURSES, DEMO_BLOG_POSTS, DEMO_TESTIMONIALS } from '@/lib/demo-data'
import { CONTACT_EMAIL, WHATSAPP_NUMBER } from '@/lib/constants'
import type { CatalogLesson, CourseRow, ModuleRow } from '@/types/models'

/**
 * Public catalog reads. When Supabase is not configured AND demo mode is on,
 * clearly labeled demo content is returned with `isDemo: true` so the UI can show a banner.
 */
export interface PublicCourse {
  id: string
  title: string
  slug: string
  short_description: string | null
  description: string | null
  cover_image_url: string | null
  cefr_level: string | null
  category: string
  duration_hours: number | null
  prerequisites: string[]
  enrollment_open: boolean
  is_free: boolean
  teacher_name: string
  lesson_count: number
  meta_title?: string | null
  meta_description?: string | null
}

export interface CatalogResult<T> {
  items: T
  isDemo: boolean
}

export interface PublicSiteSettings {
  contact: {
    email: string
    phone: string
    whatsapp: string
    location: string
  }
  teacher: {
    name: string
    title: string
    bio: string
  }
  features: {
    certificates_enabled: boolean
    placement_test_enabled: boolean
    registrations_open: boolean
  }
}

export const DEFAULT_SITE_SETTINGS: PublicSiteSettings = {
  contact: {
    email: CONTACT_EMAIL,
    phone: WHATSAPP_NUMBER,
    whatsapp: WHATSAPP_NUMBER,
    location: 'İstanbul, Türkiye (Online Eğitim)',
  },
  teacher: {
    name: 'Cenk Uluşık',
    title: 'İngilizce Öğretmeni & Akademi Kurucusu',
    bio: '10+ yıllık tecrübesiyle binlerce öğrencinin İngilizce konuşma bariyerini aşmasına rehberlik eden Cenk Uluşık, öğrencilerin ezber yapmadan dili doğal reflekslerle konuşmasına odaklanır.',
  },
  features: {
    certificates_enabled: true,
    placement_test_enabled: true,
    registrations_open: true,
  },
}

function demoToPublic(c: (typeof DEMO_COURSES)[number]): PublicCourse {
  return {
    id: c.id,
    title: c.title,
    slug: c.slug,
    short_description: c.short_description,
    description: c.description,
    cover_image_url: c.cover_image_url,
    cefr_level: c.cefr_level,
    category: c.category,
    duration_hours: c.duration_hours,
    prerequisites: c.prerequisites,
    enrollment_open: true,
    is_free: c.is_free,
    teacher_name: c.teacher_name,
    lesson_count: c.modules.reduce((n, m) => n + m.lessons.length, 0),
  }
}

export async function listPublishedCourses(opts: { level?: string; category?: string; q?: string } = {}): Promise<
  CatalogResult<PublicCourse[]>
> {
  if (!isSupabaseConfigured()) {
    if (!isDemoContentEnabled()) return { items: [], isDemo: false }
    let items = DEMO_COURSES.map(demoToPublic)
    if (opts.level) items = items.filter((c) => c.cefr_level === opts.level)
    if (opts.category) items = items.filter((c) => c.category === opts.category)
    if (opts.q) {
      const needle = opts.q.toLocaleLowerCase('tr')
      items = items.filter(
        (c) =>
          c.title.toLocaleLowerCase('tr').includes(needle) ||
          (c.short_description ?? '').toLocaleLowerCase('tr').includes(needle)
      )
    }
    return { items, isDemo: true }
  }
  const supabase = await createClient()
  let query = supabase
    .from('courses')
    .select('*')
    .eq('status', 'published')
    .eq('visibility', 'public')
    .order('is_featured', { ascending: false })
    .order('created_at', { ascending: false })
  if (opts.level) query = query.eq('cefr_level', opts.level)
  if (opts.category) query = query.eq('category', opts.category)
  if (opts.q) query = query.ilike('title', `%${opts.q.replace(/[%_]/g, '')}%`)
  const { data: courses } = await query
  const rows = (courses ?? []) as CourseRow[]
  const counts = await lessonCounts(rows.map((r) => r.id))
  return {
    items: rows.map((r) => ({
      id: r.id,
      title: r.title,
      slug: r.slug,
      short_description: r.short_description,
      description: r.description,
      cover_image_url: r.cover_image_url,
      cefr_level: r.cefr_level,
      category: r.category,
      duration_hours: r.duration_hours,
      prerequisites: r.prerequisites ?? [],
      enrollment_open: r.enrollment_open,
      is_free: r.is_free,
      teacher_name: 'Cenk Uluşık',
      lesson_count: counts[r.id] ?? 0,
      meta_title: r.meta_title,
      meta_description: r.meta_description,
    })),
    isDemo: false,
  }
}

async function lessonCounts(courseIds: string[]): Promise<Record<string, number>> {
  if (!courseIds.length) return {}
  const supabase = await createClient()
  const { data } = await supabase.from('lesson_catalog').select('course_id').in('course_id', courseIds)
  const out: Record<string, number> = {}
  for (const r of (data ?? []) as { course_id: string }[]) out[r.course_id] = (out[r.course_id] ?? 0) + 1
  return out
}

export interface CourseOutlineLesson extends CatalogLesson {
  description?: string | null
  video_url?: string | null
}

export interface CourseOutline {
  course: PublicCourse
  modules: (ModuleRow & { lessons: CourseOutlineLesson[] })[]
}

export async function getCourseBySlug(slug: string): Promise<CatalogResult<CourseOutline | null>> {
  if (!isSupabaseConfigured()) {
    if (!isDemoContentEnabled()) return { items: null, isDemo: false }
    const c = DEMO_COURSES.find((d) => d.slug === slug)
    if (!c) return { items: null, isDemo: true }
    return {
      isDemo: true,
      items: {
        course: demoToPublic(c),
        modules: c.modules.map((m) => ({
          id: m.id,
          course_id: c.id,
          title: m.title,
          description: null,
          order_index: m.order_index,
          lessons: m.lessons.map((l) => ({
            id: l.id,
            module_id: m.id,
            course_id: c.id,
            title: l.title,
            description: l.description,
            lesson_type: l.lesson_type,
            video_duration_seconds: l.video_duration_seconds,
            order_index: l.order_index,
            is_preview: l.is_preview,
            video_url: l.is_preview ? l.video_url : null,
          })),
        })),
      },
    }
  }
  const supabase = await createClient()
  const { data: course } = await supabase
    .from('courses')
    .select('*')
    .eq('slug', slug)
    .eq('status', 'published')
    .maybeSingle()
  if (!course) return { items: null, isDemo: false }
  const c = course as CourseRow
  const [{ data: modules }, { data: lessons }, { data: previewLessons }] = await Promise.all([
    supabase.from('course_modules').select('*').eq('course_id', c.id).order('order_index'),
    supabase.from('lesson_catalog').select('*').eq('course_id', c.id).order('order_index'),
    supabase
      .from('lessons')
      .select('id,description,video_url,video_provider')
      .eq('course_id', c.id)
      .eq('is_preview', true)
      .eq('is_published', true),
  ])
  const previewMap = new Map(
    ((previewLessons ?? []) as { id: string; description: string | null; video_url: string | null; video_provider: string | null }[]).map(
      (p) => [p.id, p]
    )
  )
  const ls: CourseOutlineLesson[] = ((lessons ?? []) as CatalogLesson[]).map((l) => {
    const p = previewMap.get(l.id)
    return {
      ...l,
      description: p?.description ?? null,
      video_url: p?.video_provider === 'demo' ? p.video_url : null,
    }
  })
  return {
    isDemo: false,
    items: {
      course: {
        ...c,
        prerequisites: c.prerequisites ?? [],
        teacher_name: 'Cenk Uluşık',
        lesson_count: ls.length,
      },
      modules: ((modules ?? []) as ModuleRow[]).map((m) => ({
        ...m,
        lessons: ls.filter((l) => l.module_id === m.id),
      })),
    },
  }
}

export interface PublicPost {
  id: string
  title: string
  slug: string
  excerpt: string | null
  content: string | null
  cover_image_url: string | null
  category: string | null
  tags: string[]
  published_at: string | null
  author?: string
  meta_title?: string | null
  meta_description?: string | null
}

export async function listPublishedPosts(): Promise<CatalogResult<PublicPost[]>> {
  if (!isSupabaseConfigured()) {
    if (!isDemoContentEnabled()) return { items: [], isDemo: false }
    return { items: DEMO_BLOG_POSTS.map((p) => ({ ...p })), isDemo: true }
  }
  const supabase = await createClient()
  const { data } = await supabase
    .from('blog_posts')
    .select('id,title,slug,excerpt,cover_image_url,category,tags,published_at,content,meta_title,meta_description')
    .eq('is_published', true)
    .lte('published_at', new Date().toISOString())
    .order('published_at', { ascending: false })
  return {
    items: ((data ?? []) as PublicPost[]).map((p) => ({
      ...p,
      tags: p.tags ?? [],
      author: 'Cenk Uluşık',
    })),
    isDemo: false,
  }
}

export async function getPostBySlug(slug: string): Promise<CatalogResult<PublicPost | null>> {
  if (!isSupabaseConfigured()) {
    if (!isDemoContentEnabled()) return { items: null, isDemo: false }
    return { items: DEMO_BLOG_POSTS.find((p) => p.slug === slug) ?? null, isDemo: true }
  }
  const supabase = await createClient()
  const { data } = await supabase
    .from('blog_posts')
    .select('*')
    .eq('slug', slug)
    .eq('is_published', true)
    .lte('published_at', new Date().toISOString())
    .maybeSingle()
  if (!data) return { items: null, isDemo: false }
  const post = data as PublicPost
  return {
    items: { ...post, tags: post.tags ?? [], author: 'Cenk Uluşık' },
    isDemo: false,
  }
}

export interface PublicTestimonial {
  id: string
  student_name: string
  student_title: string | null
  content: string
  rating: number
  course_title?: string | null
  created_at: string
}

/**
 * Approved student testimonials.
 * In live mode: only admin-approved DB rows are returned (never faked).
 * In offline demo mode: returns labeled demo testimonials.
 */
export async function listApprovedTestimonials(limit = 12): Promise<CatalogResult<PublicTestimonial[]>> {
  if (!isSupabaseConfigured()) {
    if (!isDemoContentEnabled()) return { items: [], isDemo: false }
    return {
      items: DEMO_TESTIMONIALS.slice(0, limit).map((t) => ({
        id: t.id,
        student_name: t.student_name,
        student_title: t.student_title,
        content: t.content,
        rating: t.rating,
        course_title: t.course_title,
        created_at: t.created_at,
      })),
      isDemo: true,
    }
  }
  const supabase = await createClient()
  const { data } = await supabase
    .from('testimonials')
    .select('id,student_name,student_title,content,rating,created_at,course:courses(title)')
    .eq('is_approved', true)
    .order('created_at', { ascending: false })
    .limit(limit)
  return {
    items: ((data ?? []) as unknown as (PublicTestimonial & { course?: { title: string } | null })[]).map((t) => ({
      id: t.id,
      student_name: t.student_name,
      student_title: t.student_title,
      content: t.content,
      rating: t.rating,
      course_title: t.course?.title ?? null,
      created_at: t.created_at,
    })),
    isDemo: false,
  }
}

export async function getSiteSetting<T>(key: string, fallback: T): Promise<T> {
  if (!isSupabaseConfigured()) return fallback
  const supabase = await createClient()
  const { data } = await supabase.from('site_settings').select('value').eq('key', key).maybeSingle()
  return ((data?.value as T) ?? fallback) as T
}

export async function getPublicSiteSettings(): Promise<PublicSiteSettings> {
  if (!isSupabaseConfigured()) return DEFAULT_SITE_SETTINGS
  const supabase = await createClient()
  const { data } = await supabase.from('site_settings').select('key,value').in('key', ['contact', 'teacher', 'features'])
  const map = new Map(((data ?? []) as { key: string; value: Record<string, unknown> }[]).map((r) => [r.key, r.value]))
  return {
    contact: { ...DEFAULT_SITE_SETTINGS.contact, ...(map.get('contact') as Partial<PublicSiteSettings['contact']> | undefined) },
    teacher: { ...DEFAULT_SITE_SETTINGS.teacher, ...(map.get('teacher') as Partial<PublicSiteSettings['teacher']> | undefined) },
    features: { ...DEFAULT_SITE_SETTINGS.features, ...(map.get('features') as Partial<PublicSiteSettings['features']> | undefined) },
  }
}

export interface VerifiedCertificate {
  verification_id: string
  issued_at: string
  student_name: string
  course_title: string
  cefr_level: string | null
  isDemo?: boolean
}

const DEMO_CERTIFICATES: Record<string, VerifiedCertificate> = {
  'CU-A1-94821': {
    verification_id: 'CU-A1-94821',
    issued_at: '2026-03-20T10:00:00Z',
    student_name: 'Ahmet Yılmaz',
    course_title: 'Sıfırdan Zirveye: A1 Başlangıç İngilizcesi',
    cefr_level: 'A1',
    isDemo: true,
  },
}

export async function verifyCertificate(verificationId: string): Promise<VerifiedCertificate | null> {
  const code = verificationId.trim().toUpperCase()
  if (!code) return null
  if (!isSupabaseConfigured()) {
    if (!isDemoContentEnabled()) return null
    return DEMO_CERTIFICATES[code] ?? null
  }
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('verify_certificate', { p_verification_id: code })
  if (error || !data) return null
  return data as VerifiedCertificate
}
