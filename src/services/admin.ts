import { createClient } from '@/lib/supabase/server'
import { isDemoContentEnabled, isSupabaseConfigured } from '@/lib/env'
import { DEMO_BLOG_POSTS, DEMO_COURSES, DEMO_QUIZZES, DEMO_TESTIMONIALS } from '@/lib/demo-data'
import { DEFAULT_SITE_SETTINGS } from '@/services/catalog'
import type { CourseRow, LessonRow, ModuleRow, QuizRow } from '@/types/models'

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

function isOfflineDemo(): boolean {
  return !isSupabaseConfigured() && isDemoContentEnabled()
}

export const PAGE_SIZE = 20

export function pageRange(page: number) {
  const p = Math.max(1, Math.floor(page) || 1)
  return { from: (p - 1) * PAGE_SIZE, to: p * PAGE_SIZE - 1, page: p }
}

async function count(table: string, apply?: (q: any) => any): Promise<number> {
  const supabase = await createClient()
  let q = supabase.from(table).select('*', { count: 'exact', head: true })
  if (apply) q = apply(q)
  const { count: c } = await q
  return c ?? 0
}

export interface AdminApplicationRow {
  id: string
  full_name: string
  email: string
  phone: string | null
  interested_course: string | null
  course_id: string | null
  english_level: string | null
  message: string | null
  status: 'pending' | 'reviewed' | 'accepted' | 'rejected'
  admin_notes: string | null
  created_at: string
  reviewed_at: string | null
}

const DEMO_APPLICATIONS: AdminApplicationRow[] = [
  {
    id: 'demo-app-1',
    full_name: 'Selin Kaya',
    email: 'selin.kaya@ornek.com',
    phone: '+90 532 111 22 33',
    interested_course: 'Akıcı Konuşma ve Düşünme: B1 Speaking Masterclass',
    course_id: 'c2-speaking-b1',
    english_level: 'B1',
    message: 'İş mülakatları için konuşma akıcılığımı geliştirmek istiyorum.',
    status: 'pending',
    admin_notes: null,
    created_at: '2026-03-21T09:30:00Z',
    reviewed_at: null,
  },
  {
    id: 'demo-app-2',
    full_name: 'Mert Aydın',
    email: 'mert.aydin@ornek.com',
    phone: '+90 541 222 33 44',
    interested_course: 'İleri Seviye Gramer ve Kusursuz Cümle Yapıları (B2-C1)',
    course_id: 'c3-grammar-b2',
    english_level: 'B2',
    message: 'IELTS hazırlığı için ileri gramer yapılarını pekiştirmek istiyorum.',
    status: 'reviewed',
    admin_notes: 'Ön görüşme planlandı.',
    created_at: '2026-03-19T14:15:00Z',
    reviewed_at: '2026-03-20T10:00:00Z',
  },
]

const DEMO_STUDENTS = [
  {
    id: 'demo-stu-1',
    email: 'ahmet.yilmaz@ornek.com',
    full_name: 'Ahmet Yılmaz',
    phone: '+90 555 123 45 67',
    bio: 'Yazılım mühendisi, yurt dışı mülakatlara hazırlanıyor.',
    english_level: 'B1',
    status: 'active',
    created_at: '2026-02-12T10:00:00Z',
    deletion_requested_at: null as string | null,
    roles: ['student'],
    enrollment_count: 2,
  },
  {
    id: 'demo-stu-2',
    email: 'elif.demir@ornek.com',
    full_name: 'Elif Demir',
    phone: '+90 555 234 56 78',
    bio: 'Mimarlık öğrencisi.',
    english_level: 'A2',
    status: 'active',
    created_at: '2026-03-04T11:20:00Z',
    deletion_requested_at: null as string | null,
    roles: ['student'],
    enrollment_count: 1,
  },
  {
    id: 'demo-stu-3',
    email: 'can.ozturk@ornek.com',
    full_name: 'Can Öztürk',
    phone: null,
    bio: null,
    english_level: 'A1',
    status: 'active',
    created_at: '2026-03-18T16:40:00Z',
    deletion_requested_at: null as string | null,
    roles: ['student'],
    enrollment_count: 1,
  },
]

export async function getAdminStats() {
  if (!isSupabaseConfigured()) {
    if (!isOfflineDemo()) {
      return {
        students: 0,
        activeEnrollments: 0,
        publishedCourses: 0,
        lessons: 0,
        attempts: 0,
        pendingApps: 0,
        completionRate: null as number | null,
        growth: [] as { label: string; key: string; students: number }[],
        engagement: [] as { name: string; enrollments: number; completed: number }[],
        activity: [] as { id: string; action: string; entity_type: string | null; created_at: string }[],
        recentApplications: [] as AdminApplicationRow[],
      }
    }
    return {
      students: DEMO_STUDENTS.length,
      activeEnrollments: 4,
      publishedCourses: DEMO_COURSES.length,
      lessons: DEMO_COURSES.reduce((n, c) => n + c.modules.reduce((m, mod) => m + mod.lessons.length, 0), 0),
      attempts: 12,
      pendingApps: DEMO_APPLICATIONS.filter((a) => a.status === 'pending').length,
      completionRate: 68,
      growth: [
        { key: '2025-11', label: 'Kas', students: 4 },
        { key: '2025-12', label: 'Ara', students: 7 },
        { key: '2026-01', label: 'Oca', students: 11 },
        { key: '2026-02', label: 'Şub', students: 15 },
        { key: '2026-03', label: 'Mar', students: 19 },
        { key: '2026-04', label: 'Nis', students: 24 },
      ],
      engagement: DEMO_COURSES.map((c, i) => ({
        name: c.title.length > 22 ? c.title.slice(0, 22) + '…' : c.title,
        enrollments: 12 - i * 3,
        completed: 6 - i,
      })),
      activity: [
        { id: 'act-1', action: 'course.published', entity_type: 'course', created_at: new Date(Date.now() - 3600000).toISOString() },
        { id: 'act-2', action: 'enrollment.created', entity_type: 'enrollment', created_at: new Date(Date.now() - 7200000).toISOString() },
        { id: 'act-3', action: 'quiz.submitted', entity_type: 'quiz_attempt', created_at: new Date(Date.now() - 86400000).toISOString() },
      ],
      recentApplications: DEMO_APPLICATIONS,
    }
  }

  const supabase = await createClient()
  const [students, activeEnrollments, completedEnrollments, totalEnrollments, publishedCourses, lessons, attempts, pendingApps] =
    await Promise.all([
      count('user_roles', (q) => q.eq('role', 'student')),
      count('enrollments', (q) => q.eq('status', 'active')),
      count('enrollments', (q) => q.eq('status', 'completed')),
      count('enrollments'),
      count('courses', (q) => q.eq('status', 'published')),
      count('lessons'),
      count('quiz_attempts', (q) => q.eq('status', 'submitted')),
      count('course_applications', (q) => q.eq('status', 'pending')),
    ])

  const since = new Date(Date.now() - 180 * 86400000).toISOString()
  const [{ data: profiles }, { data: activity }, { data: courses }, { data: enrollments }, { data: recentApps }] =
    await Promise.all([
      supabase.from('profiles').select('created_at').gte('created_at', since),
      supabase.from('audit_logs').select('id,action,entity_type,created_at').order('created_at', { ascending: false }).limit(8),
      supabase.from('courses').select('id,title').eq('status', 'published'),
      supabase.from('enrollments').select('course_id,status'),
      supabase.from('course_applications').select('*').order('created_at', { ascending: false }).limit(5),
    ])

  const months: { label: string; key: string; students: number }[] = []
  for (let i = 5; i >= 0; i--) {
    const d = new Date()
    d.setDate(1)
    d.setMonth(d.getMonth() - i)
    months.push({ key: d.toISOString().slice(0, 7), label: d.toLocaleDateString('tr-TR', { month: 'short' }), students: 0 })
  }
  for (const p of (profiles ?? []) as { created_at: string }[]) {
    const m = months.find((x) => x.key === p.created_at.slice(0, 7))
    if (m) m.students++
  }

  const en = (enrollments ?? []) as { course_id: string; status: string }[]
  const engagement = ((courses ?? []) as { id: string; title: string }[]).map((c) => ({
    name: c.title.length > 22 ? c.title.slice(0, 22) + '…' : c.title,
    enrollments: en.filter((e) => e.course_id === c.id).length,
    completed: en.filter((e) => e.course_id === c.id && e.status === 'completed').length,
  }))

  return {
    students,
    activeEnrollments,
    publishedCourses,
    lessons,
    attempts,
    pendingApps,
    completionRate: totalEnrollments ? Math.round((completedEnrollments / totalEnrollments) * 100) : null,
    growth: months,
    engagement,
    activity: (activity ?? []) as { id: string; action: string; entity_type: string | null; created_at: string }[],
    recentApplications: (recentApps ?? []) as AdminApplicationRow[],
  }
}

export async function listCoursesAdmin(opts: { status?: string; q?: string } = {}) {
  if (!isSupabaseConfigured()) {
    if (!isOfflineDemo()) return []
    return DEMO_COURSES.map((c, i) => ({
      id: c.id,
      title: c.title,
      slug: c.slug,
      description: c.description,
      short_description: c.short_description,
      cover_image_url: c.cover_image_url,
      cefr_level: c.cefr_level,
      category: c.category as CourseRow['category'],
      teacher_id: null,
      duration_hours: c.duration_hours,
      status: c.status as CourseRow['status'],
      visibility: 'public' as const,
      enrollment_open: true,
      certificate_enabled: true,
      is_featured: c.is_featured,
      is_free: c.is_free,
      prerequisites: c.prerequisites,
      meta_title: null,
      meta_description: null,
      created_at: '2026-03-01T10:00:00Z',
      updated_at: '2026-03-15T10:00:00Z',
      published_at: '2026-03-01T10:00:00Z',
      enrollment_count: 10 - i * 2,
      completion_rate: 70 - i * 10,
      module_count: c.modules.length,
      lesson_count: c.modules.reduce((n, m) => n + m.lessons.length, 0),
    }))
  }

  const supabase = await createClient()
  let q = supabase.from('courses').select('*').order('updated_at', { ascending: false })
  if (opts.status) q = q.eq('status', opts.status)
  if (opts.q) q = q.ilike('title', `%${opts.q.replace(/[%_]/g, '')}%`)
  const [{ data: courses }, { data: enr }, { data: mods }, { data: les }] = await Promise.all([
    q,
    supabase.from('enrollments').select('course_id,status'),
    supabase.from('course_modules').select('course_id'),
    supabase.from('lessons').select('course_id'),
  ])
  const e = (enr ?? []) as { course_id: string; status: string }[]
  const m = (mods ?? []) as { course_id: string }[]
  const l = (les ?? []) as { course_id: string }[]
  return ((courses ?? []) as CourseRow[]).map((c) => {
    const ce = e.filter((x) => x.course_id === c.id)
    return {
      ...c,
      enrollment_count: ce.length,
      completion_rate: ce.length ? Math.round((ce.filter((x) => x.status === 'completed').length / ce.length) * 100) : null,
      module_count: m.filter((x) => x.course_id === c.id).length,
      lesson_count: l.filter((x) => x.course_id === c.id).length,
    }
  })
}

export async function getCourseForEdit(id: string) {
  if (!isSupabaseConfigured()) {
    if (!isOfflineDemo()) return { course: null, modules: [], lessons: [], resources: [] }
    const c = DEMO_COURSES.find((d) => d.id === id)
    if (!c) return { course: null, modules: [], lessons: [], resources: [] }
    return {
      course: {
        id: c.id,
        title: c.title,
        slug: c.slug,
        description: c.description,
        short_description: c.short_description,
        cover_image_url: c.cover_image_url,
        cefr_level: c.cefr_level,
        category: c.category as CourseRow['category'],
        teacher_id: null,
        duration_hours: c.duration_hours,
        status: 'published' as const,
        visibility: 'public' as const,
        enrollment_open: true,
        certificate_enabled: true,
        is_featured: c.is_featured,
        is_free: c.is_free,
        prerequisites: c.prerequisites,
        meta_title: null,
        meta_description: null,
        created_at: '2026-03-01T10:00:00Z',
        updated_at: '2026-03-15T10:00:00Z',
        published_at: '2026-03-01T10:00:00Z',
      } satisfies CourseRow,
      modules: c.modules.map((m) => ({
        id: m.id,
        course_id: c.id,
        title: m.title,
        description: null,
        order_index: m.order_index,
      })) satisfies ModuleRow[],
      lessons: c.modules.flatMap((m) =>
        m.lessons.map((l) => ({
          id: l.id,
          module_id: l.module_id,
          course_id: l.course_id,
          title: l.title,
          description: l.description,
          lesson_type: l.lesson_type,
          video_url: l.video_url,
          video_provider: l.video_provider,
          video_duration_seconds: l.video_duration_seconds,
          content: l.content,
          order_index: l.order_index,
          is_preview: l.is_preview,
          is_published: true,
          resources_downloadable: true,
        }))
      ) satisfies LessonRow[],
      resources: [] as { id: string; lesson_id: string; title: string; file_size: string | null }[],
    }
  }

  if (!UUID_RE.test(id)) return { course: null, modules: [], lessons: [], resources: [] }
  const supabase = await createClient()
  const [{ data: course }, { data: modules }, { data: lessons }] = await Promise.all([
    supabase.from('courses').select('*').eq('id', id).maybeSingle(),
    supabase.from('course_modules').select('*').eq('course_id', id).order('order_index'),
    supabase.from('lessons').select('*').eq('course_id', id).order('order_index'),
  ])
  const lessonIds = ((lessons ?? []) as LessonRow[]).map((l) => l.id)
  const { data: resources } = lessonIds.length
    ? await supabase.from('lesson_resources').select('id,lesson_id,title,file_size').in('lesson_id', lessonIds)
    : { data: [] }
  return {
    course: course as CourseRow | null,
    modules: (modules ?? []) as ModuleRow[],
    lessons: (lessons ?? []) as LessonRow[],
    resources: (resources ?? []) as { id: string; lesson_id: string; title: string; file_size: string | null }[],
  }
}

export async function listCourseOptions() {
  if (!isSupabaseConfigured()) {
    return isOfflineDemo() ? DEMO_COURSES.map((c) => ({ id: c.id, title: c.title, status: c.status })) : []
  }
  const supabase = await createClient()
  const { data } = await supabase.from('courses').select('id,title,status').neq('status', 'archived').order('title')
  return (data ?? []) as { id: string; title: string; status: string }[]
}

export async function listLessonOptions() {
  if (!isSupabaseConfigured()) {
    return isOfflineDemo()
      ? DEMO_COURSES.flatMap((c) => c.modules.flatMap((m) => m.lessons.map((l) => ({ id: l.id, title: l.title, course_id: c.id }))))
      : []
  }
  const supabase = await createClient()
  const { data } = await supabase.from('lessons').select('id,title,course_id').order('title')
  return (data ?? []) as { id: string; title: string; course_id: string }[]
}

export async function listModulesAdmin() {
  if (!isSupabaseConfigured()) {
    if (!isOfflineDemo()) return []
    return DEMO_COURSES.flatMap((c) =>
      c.modules.map((m) => ({
        id: m.id,
        course_id: c.id,
        course_title: c.title,
        title: m.title,
        description: null as string | null,
        order_index: m.order_index,
        lesson_count: m.lessons.length,
        lessons: m.lessons.map((l) => ({ id: l.id, title: l.title, order_index: l.order_index })),
      }))
    )
  }

  const supabase = await createClient()
  const [{ data: mods }, { data: courses }, { data: lessons }] = await Promise.all([
    supabase.from('course_modules').select('*').order('order_index'),
    supabase.from('courses').select('id,title'),
    supabase.from('lessons').select('id,module_id,title,order_index').order('order_index'),
  ])
  const courseMap = new Map(((courses ?? []) as { id: string; title: string }[]).map((c) => [c.id, c.title]))
  const les = (lessons ?? []) as { id: string; module_id: string; title: string; order_index: number }[]
  return ((mods ?? []) as ModuleRow[]).map((m) => {
    const ml = les.filter((l) => l.module_id === m.id)
    return {
      ...m,
      course_title: courseMap.get(m.course_id) ?? 'Bilinmeyen Kurs',
      lesson_count: ml.length,
      lessons: ml.map((l) => ({ id: l.id, title: l.title, order_index: l.order_index })),
    }
  })
}

export async function listLessonsAdmin() {
  if (!isSupabaseConfigured()) {
    if (!isOfflineDemo()) return []
    return DEMO_COURSES.flatMap((c) =>
      c.modules.flatMap((m) =>
        m.lessons.map((l) => ({
          id: l.id,
          module_id: m.id,
          course_id: c.id,
          course_title: c.title,
          module_title: m.title,
          title: l.title,
          description: l.description,
          lesson_type: l.lesson_type as LessonRow['lesson_type'],
          video_url: l.video_url,
          video_provider: l.video_provider as LessonRow['video_provider'],
          video_duration_seconds: l.video_duration_seconds,
          content: l.content,
          order_index: l.order_index,
          is_preview: l.is_preview,
          is_published: true,
          resources_downloadable: true,
          resources: (l.resources ?? []).map((r, idx) => ({
            id: `demo-res-${l.id}-${idx}`,
            title: r.title,
            file_size: r.size,
          })),
        }))
      )
    )
  }

  const supabase = await createClient()
  const [{ data: lessons }, { data: courses }, { data: mods }, { data: resources }] = await Promise.all([
    supabase.from('lessons').select('*').order('course_id').order('order_index'),
    supabase.from('courses').select('id,title'),
    supabase.from('course_modules').select('id,title'),
    supabase.from('lesson_resources').select('id,lesson_id,title,file_size'),
  ])
  const courseMap = new Map(((courses ?? []) as { id: string; title: string }[]).map((c) => [c.id, c.title]))
  const modMap = new Map(((mods ?? []) as { id: string; title: string }[]).map((m) => [m.id, m.title]))
  const resList = (resources ?? []) as { id: string; lesson_id: string; title: string; file_size: string | null }[]

  return ((lessons ?? []) as LessonRow[]).map((l) => ({
    ...l,
    course_title: courseMap.get(l.course_id) ?? 'Kurs',
    module_title: modMap.get(l.module_id) ?? 'Modül',
    resources: resList.filter((r) => r.lesson_id === l.id).map((r) => ({ id: r.id, title: r.title, file_size: r.file_size })),
  }))
}

export async function listStudents(opts: { q?: string; level?: string; status?: string; from?: string; page?: number } = {}) {
  const { from, to, page } = pageRange(opts.page ?? 1)
  if (!isSupabaseConfigured()) {
    if (!isOfflineDemo()) return { rows: [], total: 0, page }
    let rows = [...DEMO_STUDENTS]
    if (opts.q) {
      const needle = opts.q.toLocaleLowerCase('tr')
      rows = rows.filter(
        (s) =>
          (s.full_name ?? '').toLocaleLowerCase('tr').includes(needle) ||
          s.email.toLocaleLowerCase('tr').includes(needle)
      )
    }
    if (opts.level) rows = rows.filter((s) => s.english_level === opts.level)
    if (opts.status) rows = rows.filter((s) => s.status === opts.status)
    return { rows, total: rows.length, page }
  }

  const supabase = await createClient()
  let q = supabase
    .from('profiles')
    .select('id,email,full_name,english_level,status,created_at,deletion_requested_at', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(from, to)
  if (opts.q) {
    const s = opts.q.replace(/[%_,()]/g, '')
    q = q.or(`full_name.ilike.%${s}%,email.ilike.%${s}%`)
  }
  if (opts.level) q = q.eq('english_level', opts.level)
  if (opts.status) q = q.eq('status', opts.status)
  if (opts.from) {
    const d = new Date(opts.from)
    if (!Number.isNaN(d.getTime())) q = q.gte('created_at', d.toISOString())
  }
  const { data, count: total } = await q
  const profiles = (data ?? []) as {
    id: string
    email: string
    full_name: string | null
    english_level: string | null
    status: string
    created_at: string
    deletion_requested_at: string | null
  }[]
  const ids = profiles.map((p) => p.id)
  const [{ data: roleRows }, { data: enrRows }] = ids.length
    ? await Promise.all([
        supabase.from('user_roles').select('user_id,role').in('user_id', ids),
        supabase.from('enrollments').select('student_id').in('student_id', ids),
      ])
    : [{ data: [] }, { data: [] }]

  const rolesMap = new Map<string, string[]>()
  for (const r of (roleRows ?? []) as { user_id: string; role: string }[]) {
    rolesMap.set(r.user_id, [...(rolesMap.get(r.user_id) ?? []), r.role])
  }
  const enrCount = new Map<string, number>()
  for (const e of (enrRows ?? []) as { student_id: string }[]) {
    enrCount.set(e.student_id, (enrCount.get(e.student_id) ?? 0) + 1)
  }

  return {
    rows: profiles.map((p) => ({
      ...p,
      roles: rolesMap.get(p.id) ?? ['student'],
      enrollment_count: enrCount.get(p.id) ?? 0,
    })),
    total: total ?? 0,
    page,
  }
}

export async function getStudentDetail(id: string) {
  if (!isSupabaseConfigured()) {
    if (!isOfflineDemo()) return null
    const s = DEMO_STUDENTS.find((d) => d.id === id)
    if (!s) return null
    return {
      profile: {
        id: s.id,
        email: s.email,
        full_name: s.full_name,
        phone: s.phone,
        bio: s.bio,
        english_level: s.english_level,
        status: s.status as 'active' | 'suspended',
        created_at: s.created_at,
        deletion_requested_at: s.deletion_requested_at,
      },
      enrollments: [
        {
          id: 'demo-enr-1',
          status: 'active',
          enrolled_at: '2026-03-01T10:00:00Z',
          course_id: DEMO_COURSES[0].id,
          course: { title: DEMO_COURSES[0].title },
          completed_lessons: 2,
          total_lessons: 3,
        },
      ],
      attempts: [
        {
          id: 'demo-att-1',
          score: 100,
          passed: true,
          status: 'submitted',
          completed_at: '2026-03-18T14:06:30Z',
          quiz: { title: 'A1 Modül 1 Değerlendirme Testi' },
        },
      ],
      certificates: [
        {
          id: 'demo-cert-1',
          verification_id: 'CU-A1-94821',
          issued_at: '2026-03-20T10:00:00Z',
          course: { title: DEMO_COURSES[0].title },
        },
      ],
      roles: s.roles,
    }
  }

  if (!UUID_RE.test(id)) return null
  const supabase = await createClient()
  const [{ data: profile }, { data: enrollments }, { data: attempts }, { data: progress }, { data: roles }, { data: certs }] =
    await Promise.all([
      supabase
        .from('profiles')
        .select('id,email,full_name,phone,bio,english_level,status,created_at,deletion_requested_at')
        .eq('id', id)
        .maybeSingle(),
      supabase.from('enrollments').select('id,status,enrolled_at,course_id,course:courses(title)').eq('student_id', id),
      supabase
        .from('quiz_attempts')
        .select('id,score,passed,status,completed_at,quiz:quizzes(title)')
        .eq('student_id', id)
        .order('started_at', { ascending: false })
        .limit(20),
      supabase.from('lesson_progress').select('course_id,is_completed').eq('student_id', id),
      supabase.from('user_roles').select('role').eq('user_id', id),
      supabase.from('certificates').select('id,verification_id,issued_at,course:courses(title)').eq('student_id', id),
    ])
  if (!profile) return null

  const enrRows = (enrollments ?? []) as unknown as {
    id: string
    status: string
    enrolled_at: string
    course_id: string
    course: { title: string } | null
  }[]
  const courseIds = enrRows.map((e) => e.course_id)
  const { data: lessonRows } = courseIds.length
    ? await supabase.from('lessons').select('course_id').in('course_id', courseIds).eq('is_published', true)
    : { data: [] }

  const progRows = (progress ?? []) as { course_id: string; is_completed: boolean }[]
  const lesRows = (lessonRows ?? []) as { course_id: string }[]

  return {
    profile: profile as {
      id: string
      email: string
      full_name: string | null
      phone: string | null
      bio: string | null
      english_level: string | null
      status: 'active' | 'suspended'
      created_at: string
      deletion_requested_at: string | null
    },
    enrollments: enrRows.map((e) => ({
      ...e,
      completed_lessons: progRows.filter((p) => p.course_id === e.course_id && p.is_completed).length,
      total_lessons: lesRows.filter((l) => l.course_id === e.course_id).length,
    })),
    attempts: (attempts ?? []) as unknown as {
      id: string
      score: number | null
      passed: boolean | null
      status: string
      completed_at: string | null
      quiz: { title: string } | null
    }[],
    certificates: (certs ?? []) as unknown as {
      id: string
      verification_id: string
      issued_at: string
      course: { title: string } | null
    }[],
    roles: ((roles ?? []) as { role: string }[]).map((r) => r.role),
  }
}

export async function listEnrollmentsAdmin() {
  if (!isSupabaseConfigured()) {
    if (!isOfflineDemo()) return []
    return [
      {
        id: 'demo-enr-1',
        student_id: 'demo-stu-1',
        course_id: DEMO_COURSES[0].id,
        status: 'active' as const,
        enrolled_at: '2026-03-01T10:00:00Z',
        student: { full_name: 'Ahmet Yılmaz', email: 'ahmet.yilmaz@ornek.com' },
        course: { title: DEMO_COURSES[0].title },
      },
      {
        id: 'demo-enr-2',
        student_id: 'demo-stu-2',
        course_id: DEMO_COURSES[1].id,
        status: 'completed' as const,
        enrolled_at: '2026-02-20T09:00:00Z',
        student: { full_name: 'Elif Demir', email: 'elif.demir@ornek.com' },
        course: { title: DEMO_COURSES[1].title },
      },
    ]
  }

  const supabase = await createClient()
  const { data } = await supabase
    .from('enrollments')
    .select('id,student_id,course_id,status,enrolled_at,student:profiles!enrollments_student_id_fkey(full_name,email),course:courses(title)')
    .order('enrolled_at', { ascending: false })
    .limit(200)
  return (data ?? []) as unknown as {
    id: string
    student_id: string
    course_id: string
    status: 'active' | 'completed' | 'suspended'
    enrolled_at: string
    student: { full_name: string | null; email: string } | null
    course: { title: string } | null
  }[]
}

export async function listApplicationsAdmin(): Promise<AdminApplicationRow[]> {
  if (!isSupabaseConfigured()) {
    return isOfflineDemo() ? DEMO_APPLICATIONS : []
  }
  const supabase = await createClient()
  const { data } = await supabase
    .from('course_applications')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(200)
  return (data ?? []) as AdminApplicationRow[]
}

export async function listQuizzesAdmin() {
  if (!isSupabaseConfigured()) {
    if (!isOfflineDemo()) return []
    const dq = DEMO_QUIZZES['q-a1-1']
    return [
      {
        id: dq.id,
        course_id: 'c1-beginner-a1',
        lesson_id: 'les-1',
        title: dq.title,
        description: dq.description,
        difficulty: dq.difficulty as QuizRow['difficulty'],
        time_limit_minutes: dq.time_limit_minutes,
        passing_percentage: dq.passing_percentage,
        max_attempts: 3,
        randomize_questions: true,
        is_published: true,
        show_results_immediately: true,
        created_at: '2026-03-01T10:00:00Z',
        course: { title: DEMO_COURSES[0].title },
        lesson: { title: DEMO_COURSES[0].modules[0].lessons[0].title },
        question_count: dq.questions.length,
        attempt_count: 5,
        avg_score: 86,
        pass_rate: 80,
      },
    ]
  }

  const supabase = await createClient()
  const [{ data: quizzes }, { data: qs }, { data: at }] = await Promise.all([
    supabase.from('quizzes').select('*, course:courses(title), lesson:lessons(title)').order('created_at', { ascending: false }),
    supabase.from('quiz_questions').select('quiz_id'),
    supabase.from('quiz_attempts').select('quiz_id,score,passed').eq('status', 'submitted'),
  ])
  const q = (qs ?? []) as { quiz_id: string }[]
  const a = (at ?? []) as { quiz_id: string; score: number; passed: boolean }[]
  return ((quizzes ?? []) as unknown as (QuizRow & { course: { title: string } | null; lesson: { title: string } | null })[]).map((z) => {
    const za = a.filter((x) => x.quiz_id === z.id)
    return {
      ...z,
      question_count: q.filter((x) => x.quiz_id === z.id).length,
      attempt_count: za.length,
      avg_score: za.length ? Math.round(za.reduce((s, x) => s + Number(x.score), 0) / za.length) : null,
      pass_rate: za.length ? Math.round((za.filter((x) => x.passed).length / za.length) * 100) : null,
    }
  })
}

export async function getQuizWithQuestions(quizId: string) {
  if (!isSupabaseConfigured()) {
    if (!isOfflineDemo()) return { quiz: null, questions: [] }
    const dq = DEMO_QUIZZES[quizId] || DEMO_QUIZZES['q-a1-1']
    if (!dq) return { quiz: null, questions: [] }
    return {
      quiz: {
        id: dq.id,
        course_id: 'c1-beginner-a1',
        lesson_id: 'les-1',
        title: dq.title,
        description: dq.description,
        difficulty: dq.difficulty as QuizRow['difficulty'],
        time_limit_minutes: dq.time_limit_minutes,
        passing_percentage: dq.passing_percentage,
        max_attempts: 3,
        randomize_questions: true,
        is_published: true,
        show_results_immediately: true,
        created_at: '2026-03-01T10:00:00Z',
      } satisfies QuizRow,
      questions: dq.questions.map((q, idx) => ({
        id: q.id,
        question_text: q.question_text,
        explanation: q.explanation,
        order_index: idx + 1,
        options: q.options.map((o, oIdx) => ({
          id: o.id,
          option_text: o.option_text,
          is_correct: o.id === q.correct_option_id,
          order_index: oIdx + 1,
        })),
      })),
    }
  }

  if (!UUID_RE.test(quizId)) return { quiz: null, questions: [] }
  const supabase = await createClient()
  const [{ data: quiz }, { data: questions }] = await Promise.all([
    supabase.from('quizzes').select('*').eq('id', quizId).maybeSingle(),
    supabase
      .from('quiz_questions')
      .select('id,question_text,explanation,order_index,options:quiz_options(id,option_text,is_correct,order_index)')
      .eq('quiz_id', quizId)
      .order('order_index'),
  ])
  return {
    quiz: quiz as QuizRow | null,
    questions: (questions ?? []) as unknown as {
      id: string
      question_text: string
      explanation: string | null
      order_index: number
      options: { id: string; option_text: string; is_correct: boolean; order_index: number }[]
    }[],
  }
}

export async function listQuizAttempts(quizId?: string) {
  if (!isSupabaseConfigured()) {
    if (!isOfflineDemo()) return []
    return [
      {
        id: 'demo-att-1',
        score: 100,
        passed: true,
        completed_at: '2026-03-18T14:06:30Z',
        time_spent_seconds: 390,
        quiz: { title: 'A1 Modül 1 Değerlendirme Testi' },
        student: { full_name: 'Ahmet Yılmaz', email: 'ahmet.yilmaz@ornek.com' },
      },
      {
        id: 'demo-att-2',
        score: 66.7,
        passed: false,
        completed_at: '2026-03-15T11:08:15Z',
        time_spent_seconds: 495,
        quiz: { title: 'A1 Modül 1 Değerlendirme Testi' },
        student: { full_name: 'Elif Demir', email: 'elif.demir@ornek.com' },
      },
    ]
  }

  const supabase = await createClient()
  let q = supabase
    .from('quiz_attempts')
    .select('id,score,passed,completed_at,time_spent_seconds,quiz:quizzes(title),student:profiles(full_name,email)')
    .eq('status', 'submitted')
    .order('completed_at', { ascending: false })
    .limit(100)
  if (quizId && UUID_RE.test(quizId)) q = q.eq('quiz_id', quizId)
  const { data } = await q
  return (data ?? []) as unknown as {
    id: string
    score: number
    passed: boolean
    completed_at: string
    time_spent_seconds: number
    quiz: { title: string } | null
    student: { full_name: string | null; email: string } | null
  }[]
}

export async function listAnnouncementsAdmin() {
  if (!isSupabaseConfigured()) {
    if (!isOfflineDemo()) return []
    return [
      {
        id: 'demo-ann-1',
        title: 'Yeni Kurs Yayında: B1 Speaking Masterclass!',
        content: 'Konuşma odaklı yeni kursumuz kayıtlarınıza açıldı. Hemen inceleyin!',
        target_audience: 'all' as const,
        course_id: null as string | null,
        is_published: true,
        created_at: '2026-03-18T10:00:00Z',
        course: null as { title: string } | null,
      },
      {
        id: 'demo-ann-2',
        title: 'Seviye Tespit Sınavı Güncellendi',
        content: 'A1-B2 arası yeni sorularla seviyenizi daha isabetli ölçebilirsiniz.',
        target_audience: 'students' as const,
        course_id: null as string | null,
        is_published: true,
        created_at: '2026-03-10T10:00:00Z',
        course: null as { title: string } | null,
      },
    ]
  }

  const supabase = await createClient()
  const { data } = await supabase
    .from('announcements')
    .select('id,title,content,target_audience,course_id,is_published,created_at,course:courses(title)')
    .order('created_at', { ascending: false })
    .limit(100)
  return (data ?? []) as unknown as {
    id: string
    title: string
    content: string
    target_audience: 'all' | 'students' | 'specific'
    course_id: string | null
    is_published: boolean
    created_at: string
    course: { title: string } | null
  }[]
}

export interface AdminBlogPostRow {
  id: string
  title: string
  slug: string
  excerpt: string | null
  content: string | null
  cover_image_url: string | null
  category: string | null
  tags: string[]
  is_published: boolean
  meta_title: string | null
  meta_description: string | null
  published_at: string | null
  created_at: string
}

export async function listBlogPostsAdmin(): Promise<AdminBlogPostRow[]> {
  if (!isSupabaseConfigured()) {
    if (!isOfflineDemo()) return []
    return DEMO_BLOG_POSTS.map((p) => ({
      id: p.id,
      title: p.title,
      slug: p.slug,
      excerpt: p.excerpt,
      content: p.content,
      cover_image_url: p.cover_image_url,
      category: p.category,
      tags: p.tags,
      is_published: true,
      meta_title: null,
      meta_description: null,
      published_at: p.published_at,
      created_at: p.published_at,
    }))
  }

  const supabase = await createClient()
  const { data } = await supabase.from('blog_posts').select('*').order('created_at', { ascending: false })
  return ((data ?? []) as AdminBlogPostRow[]).map((p) => ({ ...p, tags: p.tags ?? [] }))
}

export async function getBlogPostForEdit(id: string): Promise<AdminBlogPostRow | null> {
  if (!isSupabaseConfigured()) {
    if (!isOfflineDemo()) return null
    const p = DEMO_BLOG_POSTS.find((b) => b.id === id)
    if (!p) return null
    return {
      id: p.id,
      title: p.title,
      slug: p.slug,
      excerpt: p.excerpt,
      content: p.content,
      cover_image_url: p.cover_image_url,
      category: p.category,
      tags: p.tags,
      is_published: true,
      meta_title: null,
      meta_description: null,
      published_at: p.published_at,
      created_at: p.published_at,
    }
  }
  if (!UUID_RE.test(id)) return null
  const supabase = await createClient()
  const { data } = await supabase.from('blog_posts').select('*').eq('id', id).maybeSingle()
  if (!data) return null
  const row = data as AdminBlogPostRow
  return { ...row, tags: row.tags ?? [] }
}

export async function listTestimonialsAdmin() {
  if (!isSupabaseConfigured()) {
    if (!isOfflineDemo()) return []
    return [
      ...DEMO_TESTIMONIALS.map((t) => ({
        id: t.id,
        student_name: t.student_name,
        student_title: t.student_title,
        content: t.content,
        rating: t.rating,
        course_id: null as string | null,
        course_title: t.course_title,
        is_approved: true,
        created_at: t.created_at,
      })),
      {
        id: 'demo-t-pending',
        student_name: 'Zeynep Arslan',
        student_title: 'Endüstri Mühendisi',
        content: 'Seviye testi ve ders akışı çok düzenli. Kısa sürede özgüvenle konuşmaya başladım.',
        rating: 5,
        course_id: null as string | null,
        course_title: 'B1 Speaking Masterclass',
        is_approved: false,
        created_at: '2026-03-22T10:00:00Z',
      },
    ]
  }

  const supabase = await createClient()
  const { data } = await supabase
    .from('testimonials')
    .select('id,student_name,student_title,content,rating,course_id,is_approved,created_at,course:courses(title)')
    .order('is_approved', { ascending: true })
    .order('created_at', { ascending: false })
  return ((data ?? []) as unknown as {
    id: string
    student_name: string
    student_title: string | null
    content: string
    rating: number
    course_id: string | null
    is_approved: boolean
    created_at: string
    course: { title: string } | null
  }[]).map((t) => ({
    id: t.id,
    student_name: t.student_name,
    student_title: t.student_title,
    content: t.content,
    rating: t.rating,
    course_id: t.course_id,
    course_title: t.course?.title ?? null,
    is_approved: t.is_approved,
    created_at: t.created_at,
  }))
}

export async function getAdminReports() {
  const levels = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const
  if (!isSupabaseConfigured()) {
    const stats = await getAdminStats()
    const recentAttempts = await listQuizAttempts()
    return {
      stats,
      levelDistribution: [
        { level: 'A1', count: 10 },
        { level: 'A2', count: 7 },
        { level: 'B1', count: 5 },
        { level: 'B2', count: 2 },
        { level: 'C1', count: 0 },
        { level: 'C2', count: 0 },
      ],
      avgQuizScore: 84,
      certificatesCount: 6,
      totalWatchHours: 42.5,
      placementCount: 18,
      recentAttempts,
    }
  }

  const supabase = await createClient()
  const [stats, recentAttempts, { data: profs }, { data: attempts }, { count: certsCount }, { data: progressSecs }, { count: placementCount }] =
    await Promise.all([
      getAdminStats(),
      listQuizAttempts(),
      supabase.from('profiles').select('english_level'),
      supabase.from('quiz_attempts').select('score').eq('status', 'submitted'),
      supabase.from('certificates').select('*', { count: 'exact', head: true }),
      supabase.from('lesson_progress').select('progress_seconds'),
      supabase.from('placement_attempts').select('*', { count: 'exact', head: true }),
    ])

  const levelCounts = new Map<string, number>()
  for (const p of (profs ?? []) as { english_level: string | null }[]) {
    if (p.english_level) levelCounts.set(p.english_level, (levelCounts.get(p.english_level) ?? 0) + 1)
  }
  const scores = ((attempts ?? []) as { score: number | null }[]).map((a) => Number(a.score ?? 0))
  const avgQuizScore = scores.length ? Math.round(scores.reduce((s, x) => s + x, 0) / scores.length) : null
  const totalSeconds = ((progressSecs ?? []) as { progress_seconds: number | null }[]).reduce(
    (s, r) => s + Number(r.progress_seconds ?? 0),
    0
  )

  return {
    stats,
    levelDistribution: levels.map((level) => ({ level, count: levelCounts.get(level) ?? 0 })),
    avgQuizScore,
    certificatesCount: certsCount ?? 0,
    totalWatchHours: Math.round((totalSeconds / 3600) * 10) / 10,
    placementCount: placementCount ?? 0,
    recentAttempts,
  }
}

export async function getAllSiteSettings() {
  const defaults = {
    email: DEFAULT_SITE_SETTINGS.contact.email,
    phone: DEFAULT_SITE_SETTINGS.contact.phone,
    whatsapp: DEFAULT_SITE_SETTINGS.contact.whatsapp,
    location: DEFAULT_SITE_SETTINGS.contact.location,
    teacher_name: DEFAULT_SITE_SETTINGS.teacher.name,
    teacher_title: DEFAULT_SITE_SETTINGS.teacher.title,
    teacher_bio: DEFAULT_SITE_SETTINGS.teacher.bio,
    video_provider: (process.env.NEXT_PUBLIC_VIDEO_PROVIDER as 'demo' | 'mux' | 'cloudflare' | 'external') || 'demo',
    certificates_enabled: DEFAULT_SITE_SETTINGS.features.certificates_enabled,
    placement_test_enabled: DEFAULT_SITE_SETTINGS.features.placement_test_enabled,
    registrations_open: DEFAULT_SITE_SETTINGS.features.registrations_open,
  }
  if (!isSupabaseConfigured()) return defaults

  const supabase = await createClient()
  const { data } = await supabase.from('site_settings').select('key,value')
  const map = new Map(((data ?? []) as { key: string; value: Record<string, any> }[]).map((r) => [r.key, r.value]))
  const contact = map.get('contact') ?? {}
  const teacher = map.get('teacher') ?? {}
  const features = map.get('features') ?? {}
  const video = map.get('video') ?? {}

  return {
    email: String(contact.email ?? defaults.email),
    phone: String(contact.phone ?? defaults.phone),
    whatsapp: String(contact.whatsapp ?? defaults.whatsapp),
    location: String(contact.location ?? defaults.location),
    teacher_name: String(teacher.name ?? defaults.teacher_name),
    teacher_title: String(teacher.title ?? defaults.teacher_title),
    teacher_bio: String(teacher.bio ?? defaults.teacher_bio),
    video_provider: (video.provider as typeof defaults.video_provider) || defaults.video_provider,
    certificates_enabled: Boolean(features.certificates_enabled ?? defaults.certificates_enabled),
    placement_test_enabled: Boolean(features.placement_test_enabled ?? defaults.placement_test_enabled),
    registrations_open: Boolean(features.registrations_open ?? defaults.registrations_open),
  }
}
