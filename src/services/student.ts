import { createClient } from '@/lib/supabase/server'
import { isDemoContentEnabled, isSupabaseConfigured } from '@/lib/env'
import { DEMO_COURSES, DEMO_QUIZZES } from '@/lib/demo-data'
import { calculateProgress } from '@/lib/utils'
import type { AttemptRow, CourseRow, LessonRow, ModuleRow, NotificationRow, QuizRow } from '@/types/models'

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

function isOfflineDemo(): boolean {
  return !isSupabaseConfigured() && isDemoContentEnabled()
}

function localDateKey(d: Date): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Istanbul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(d)
  const y = parts.find((p) => p.type === 'year')?.value ?? '2026'
  const m = parts.find((p) => p.type === 'month')?.value ?? '01'
  const day = parts.find((p) => p.type === 'day')?.value ?? '01'
  return `${y}-${m}-${day}`
}

export interface EnrolledCourse {
  enrollment_id: string
  status: 'active' | 'completed' | 'suspended'
  enrolled_at: string
  course: Pick<
    CourseRow,
    'id' | 'title' | 'slug' | 'cover_image_url' | 'cefr_level' | 'category' | 'duration_hours' | 'certificate_enabled'
  >
  total_lessons: number
  completed_lessons: number
  progress: number
  next_lesson_id: string | null
  next_lesson_title: string | null
}

export async function getEnrolledCourses(studentId: string): Promise<EnrolledCourse[]> {
  if (!isSupabaseConfigured()) {
    if (!isOfflineDemo()) return []
    return DEMO_COURSES.slice(0, 2).map((c, idx) => {
      const allLessons = c.modules.flatMap((m) => m.lessons)
      const completed = idx === 0 ? Math.min(2, allLessons.length) : 0
      const next = allLessons[completed] ?? allLessons[0] ?? null
      return {
        enrollment_id: `demo-enr-${idx + 1}`,
        status: completed === allLessons.length && allLessons.length > 0 ? 'completed' : 'active',
        enrolled_at: '2026-03-01T10:00:00Z',
        course: {
          id: c.id,
          title: c.title,
          slug: c.slug,
          cover_image_url: c.cover_image_url,
          cefr_level: c.cefr_level,
          category: c.category as CourseRow['category'],
          duration_hours: c.duration_hours,
          certificate_enabled: true,
        },
        total_lessons: allLessons.length,
        completed_lessons: completed,
        progress: calculateProgress(completed, allLessons.length),
        next_lesson_id: next?.id ?? null,
        next_lesson_title: next?.title ?? null,
      }
    })
  }

  const supabase = await createClient()
  const { data: enrollments, error } = await supabase
    .from('enrollments')
    .select(
      'id,status,enrolled_at,course:courses(id,title,slug,cover_image_url,cefr_level,category,duration_hours,certificate_enabled)'
    )
    .eq('student_id', studentId)
    .in('status', ['active', 'completed'])
    .order('enrolled_at', { ascending: false })
  if (error) {
    console.error('[student.getEnrolledCourses]', error.message)
    return []
  }

  const rows = (enrollments ?? []) as unknown as {
    id: string
    status: EnrolledCourse['status']
    enrolled_at: string
    course: EnrolledCourse['course'] | null
  }[]
  const courseIds = rows.map((r) => r.course?.id).filter(Boolean) as string[]
  if (!courseIds.length) return []

  const [{ data: lessons }, { data: progress }, { data: modules }] = await Promise.all([
    supabase
      .from('lessons')
      .select('id,course_id,module_id,title,order_index')
      .in('course_id', courseIds)
      .eq('is_published', true),
    supabase
      .from('lesson_progress')
      .select('lesson_id,course_id,is_completed')
      .eq('student_id', studentId)
      .in('course_id', courseIds),
    supabase.from('course_modules').select('id,order_index').in('course_id', courseIds),
  ])

  const modOrder = new Map(
    ((modules ?? []) as { id: string; order_index: number }[]).map((m) => [m.id, m.order_index])
  )
  const done = new Set(
    ((progress ?? []) as { lesson_id: string; is_completed: boolean }[])
      .filter((p) => p.is_completed)
      .map((p) => p.lesson_id)
  )
  const ls = (
    (lessons ?? []) as { id: string; course_id: string; module_id: string; title: string; order_index: number }[]
  ).sort((a, b) => (modOrder.get(a.module_id) ?? 0) - (modOrder.get(b.module_id) ?? 0) || a.order_index - b.order_index)

  return rows
    .filter((r) => r.course)
    .map((r) => {
      const courseLessons = ls.filter((l) => l.course_id === r.course!.id)
      const completed = courseLessons.filter((l) => done.has(l.id)).length
      const next = courseLessons.find((l) => !done.has(l.id)) ?? null
      return {
        enrollment_id: r.id,
        status: r.status,
        enrolled_at: r.enrolled_at,
        course: r.course!,
        total_lessons: courseLessons.length,
        completed_lessons: completed,
        progress: calculateProgress(completed, courseLessons.length),
        next_lesson_id: next?.id ?? courseLessons[0]?.id ?? null,
        next_lesson_title: next?.title ?? null,
      }
    })
}

export interface StudentAttemptItem extends AttemptRow {
  quiz: { title: string; difficulty: string | null } | null
}

export async function getRecentAttempts(studentId: string, limit = 50): Promise<StudentAttemptItem[]> {
  if (!isSupabaseConfigured()) {
    if (!isOfflineDemo()) return []
    const demoAttempts: StudentAttemptItem[] = [
      {
        id: 'demo-att-1',
        quiz_id: 'q-a1-1',
        student_id: studentId,
        score: 100,
        passed: true,
        status: 'submitted',
        started_at: '2026-03-18T14:00:00Z',
        completed_at: '2026-03-18T14:06:30Z',
        correct_answers: 3,
        total_questions: 3,
        time_spent_seconds: 390,
        quiz: { title: 'A1 Modül 1 Değerlendirme Testi', difficulty: 'A1' },
      },
      {
        id: 'demo-att-2',
        quiz_id: 'q-a1-1',
        student_id: studentId,
        score: 66.67,
        passed: false,
        status: 'submitted',
        started_at: '2026-03-15T11:00:00Z',
        completed_at: '2026-03-15T11:08:15Z',
        correct_answers: 2,
        total_questions: 3,
        time_spent_seconds: 495,
        quiz: { title: 'A1 Modül 1 Değerlendirme Testi', difficulty: 'A1' },
      },
    ]
    return demoAttempts.slice(0, limit)
  }

  const supabase = await createClient()
  const { data } = await supabase
    .from('quiz_attempts')
    .select(
      'id,quiz_id,student_id,score,passed,status,started_at,completed_at,correct_answers,total_questions,time_spent_seconds,quiz:quizzes(title,difficulty)'
    )
    .eq('student_id', studentId)
    .eq('status', 'submitted')
    .order('completed_at', { ascending: false })
    .limit(limit)
  return (data ?? []) as unknown as StudentAttemptItem[]
}

export async function getNotifications(userId: string, limit = 50): Promise<NotificationRow[]> {
  if (!isSupabaseConfigured()) {
    if (!isOfflineDemo()) return []
    const demoNotifs: NotificationRow[] = [
      {
        id: 'demo-notif-1',
        title: 'Yeni Ders Eklendi: Günlük Rutinler',
        message: 'A1 Başlangıç İngilizcesi kursuna Modül 2 dersi eklendi.',
        type: 'info',
        is_read: false,
        link: '/ogrenci/ders/les-3',
        created_at: new Date(Date.now() - 3600 * 1000 * 4).toISOString(),
      },
      {
        id: 'demo-notif-2',
        title: 'Modül Testinde Yüksek Başarı!',
        message: 'A1 Modül 1 Değerlendirme Testini başarıyla tamamladınız.',
        type: 'success',
        is_read: false,
        link: '/ogrenci/sonuclarim',
        created_at: new Date(Date.now() - 86400 * 1000 * 2).toISOString(),
      },
      {
        id: 'demo-notif-3',
        title: 'Akademiye Hoş Geldiniz',
        message: 'İlk dersinizi izleyerek öğrenme serinize bugün başlayabilirsiniz.',
        type: 'info',
        is_read: true,
        link: '/ogrenci/kurslarim',
        created_at: new Date(Date.now() - 86400 * 1000 * 6).toISOString(),
      },
    ]
    return demoNotifs.slice(0, limit)
  }

  const supabase = await createClient()
  const { data } = await supabase
    .from('notifications')
    .select('id,title,message,type,is_read,link,created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(limit)
  return (data ?? []) as NotificationRow[]
}

export async function getUnreadNotificationCount(userId: string): Promise<number> {
  if (!isSupabaseConfigured()) {
    return isOfflineDemo() ? 2 : 0
  }
  const supabase = await createClient()
  const { count } = await supabase
    .from('notifications')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId)
    .eq('is_read', false)
  return count ?? 0
}

export async function getActivitySeries(studentId: string, days = 14) {
  const buckets: { date: string; label: string; lessons: number }[] = []
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000)
    buckets.push({
      date: localDateKey(d),
      label: d.toLocaleDateString('tr-TR', {
        timeZone: 'Europe/Istanbul',
        day: '2-digit',
        month: 'short',
      }),
      lessons: 0,
    })
  }

  if (!isSupabaseConfigured()) {
    if (!isOfflineDemo()) return buckets
    const sample = [0, 1, 0, 2, 1, 0, 1, 2, 0, 1, 1, 3, 2, 1]
    return buckets.map((b, i) => ({ ...b, lessons: sample[i % sample.length] }))
  }

  const supabase = await createClient()
  const since = new Date(Date.now() - days * 86400000)
  const { data } = await supabase
    .from('lesson_progress')
    .select('completed_at')
    .eq('student_id', studentId)
    .eq('is_completed', true)
    .gte('completed_at', since.toISOString())

  for (const r of (data ?? []) as { completed_at: string | null }[]) {
    if (!r.completed_at) continue
    const key = localDateKey(new Date(r.completed_at))
    const b = buckets.find((x) => x.date === key)
    if (b) b.lessons++
  }
  return buckets
}

export interface AvailableQuizItem extends QuizRow {
  course: { title: string } | null
  attempts_used: number
  in_progress: boolean
  best_score: number | null
  passed: boolean
  latest_submitted_attempt_id: string | null
}

export async function getAvailableQuizzes(studentId: string): Promise<AvailableQuizItem[]> {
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
        attempts_used: 1,
        in_progress: false,
        best_score: 100,
        passed: true,
        latest_submitted_attempt_id: 'demo-att-1',
      },
    ]
  }

  const supabase = await createClient()
  const [{ data: quizzes }, { data: attempts }] = await Promise.all([
    supabase
      .from('quizzes')
      .select(
        'id,title,description,difficulty,time_limit_minutes,passing_percentage,max_attempts,randomize_questions,is_published,show_results_immediately,created_at,course_id,lesson_id,course:courses(title)'
      )
      .eq('is_published', true)
      .order('created_at'),
    supabase
      .from('quiz_attempts')
      .select('id,quiz_id,score,passed,status,completed_at')
      .eq('student_id', studentId)
      .order('completed_at', { ascending: false }),
  ])
  const at = (attempts ?? []) as {
    id: string
    quiz_id: string
    score: number | null
    passed: boolean | null
    status: string
    completed_at: string | null
  }[]
  return ((quizzes ?? []) as unknown as (QuizRow & { course: { title: string } | null })[]).map((q) => {
    const mine = at.filter((a) => a.quiz_id === q.id)
    const submitted = mine.filter((a) => a.status === 'submitted')
    return {
      ...q,
      attempts_used: mine.length,
      in_progress: mine.some((a) => a.status === 'in_progress'),
      best_score: submitted.length ? Math.max(...submitted.map((a) => Number(a.score ?? 0))) : null,
      passed: submitted.some((a) => a.passed),
      latest_submitted_attempt_id: submitted[0]?.id ?? null,
    }
  })
}

export interface CourseOverviewData {
  course: Pick<
    CourseRow,
    | 'id'
    | 'title'
    | 'slug'
    | 'description'
    | 'short_description'
    | 'cover_image_url'
    | 'cefr_level'
    | 'category'
    | 'duration_hours'
    | 'certificate_enabled'
  >
  modules: (ModuleRow & {
    lessons: Pick<
      LessonRow,
      'id' | 'title' | 'description' | 'order_index' | 'video_duration_seconds' | 'lesson_type' | 'is_preview'
    >[]
  })[]
  completedIds: string[]
  quizzes: Pick<QuizRow, 'id' | 'title' | 'difficulty' | 'time_limit_minutes' | 'passing_percentage'>[]
  enrolled: boolean
  enrollmentStatus: 'active' | 'completed' | 'suspended' | null
  certificateVerificationId: string | null
  nextLessonId: string | null
  progress: number
}

export async function getCourseOverview(
  courseId: string,
  studentId: string
): Promise<CourseOverviewData | null> {
  if (!isSupabaseConfigured()) {
    if (!isOfflineDemo()) return null
    const c = DEMO_COURSES.find((d) => d.id === courseId)
    if (!c) return null
    const completedIds = c.id === 'c1-beginner-a1' ? ['les-1', 'les-2'] : []
    const allLessons = c.modules.flatMap((m) => m.lessons)
    const next = allLessons.find((l) => !completedIds.includes(l.id)) ?? allLessons[0] ?? null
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
        duration_hours: c.duration_hours,
        certificate_enabled: true,
      },
      modules: c.modules.map((m) => ({
        id: m.id,
        course_id: c.id,
        title: m.title,
        description: null,
        order_index: m.order_index,
        lessons: m.lessons.map((l) => ({
          id: l.id,
          title: l.title,
          description: l.description,
          order_index: l.order_index,
          video_duration_seconds: l.video_duration_seconds,
          lesson_type: l.lesson_type,
          is_preview: l.is_preview,
        })),
      })),
      completedIds,
      quizzes:
        c.id === 'c1-beginner-a1'
          ? [
              {
                id: 'q-a1-1',
                title: DEMO_QUIZZES['q-a1-1'].title,
                difficulty: 'A1',
                time_limit_minutes: DEMO_QUIZZES['q-a1-1'].time_limit_minutes,
                passing_percentage: DEMO_QUIZZES['q-a1-1'].passing_percentage,
              },
            ]
          : [],
      enrolled: true,
      enrollmentStatus: 'active',
      certificateVerificationId: c.id === 'c1-beginner-a1' ? 'CU-A1-94821' : null,
      nextLessonId: next?.id ?? null,
      progress: calculateProgress(completedIds.length, allLessons.length),
    }
  }

  if (!UUID_RE.test(courseId)) return null
  const supabase = await createClient()
  const { data: course } = await supabase
    .from('courses')
    .select(
      'id,title,slug,description,short_description,cover_image_url,cefr_level,category,duration_hours,certificate_enabled'
    )
    .eq('id', courseId)
    .maybeSingle()
  if (!course) return null

  const [{ data: modules }, { data: lessons }, { data: progress }, { data: quizzes }, { data: enr }, { data: cert }] =
    await Promise.all([
      supabase.from('course_modules').select('*').eq('course_id', courseId).order('order_index'),
      supabase
        .from('lessons')
        .select('id,module_id,title,description,order_index,video_duration_seconds,lesson_type,is_preview')
        .eq('course_id', courseId)
        .eq('is_published', true)
        .order('order_index'),
      supabase
        .from('lesson_progress')
        .select('lesson_id,is_completed')
        .eq('student_id', studentId)
        .eq('course_id', courseId),
      supabase
        .from('quizzes')
        .select('id,title,difficulty,time_limit_minutes,passing_percentage')
        .eq('course_id', courseId)
        .eq('is_published', true),
      supabase
        .from('enrollments')
        .select('status')
        .eq('student_id', studentId)
        .eq('course_id', courseId)
        .maybeSingle(),
      supabase
        .from('certificates')
        .select('verification_id')
        .eq('student_id', studentId)
        .eq('course_id', courseId)
        .maybeSingle(),
    ])

  const mods = ((modules ?? []) as ModuleRow[]).map((m) => ({
    ...m,
    lessons: (
      (lessons ?? []) as (CourseOverviewData['modules'][number]['lessons'][number] & { module_id: string })[]
    ).filter((x) => x.module_id === m.id),
  }))
  const flat = mods.flatMap((m) => m.lessons)
  const completedIds = ((progress ?? []) as { lesson_id: string; is_completed: boolean }[])
    .filter((p) => p.is_completed)
    .map((p) => p.lesson_id)
  const next = flat.find((l) => !completedIds.includes(l.id)) ?? flat[0] ?? null
  const enrStatus = ((enr as { status?: CourseOverviewData['enrollmentStatus'] } | null)?.status ?? null)

  return {
    course: course as CourseOverviewData['course'],
    modules: mods,
    completedIds,
    quizzes: (quizzes ?? []) as CourseOverviewData['quizzes'],
    enrolled: enrStatus === 'active' || enrStatus === 'completed',
    enrollmentStatus: enrStatus,
    certificateVerificationId: (cert as { verification_id?: string } | null)?.verification_id ?? null,
    nextLessonId: next?.id ?? null,
    progress: calculateProgress(completedIds.length, flat.length),
  }
}

export interface LessonPageData {
  lesson: LessonRow
  course: Pick<CourseRow, 'id' | 'title' | 'slug' | 'cefr_level' | 'certificate_enabled'>
  modules: (ModuleRow & {
    lessons: Pick<
      LessonRow,
      'id' | 'title' | 'order_index' | 'video_duration_seconds' | 'lesson_type' | 'is_preview'
    >[]
  })[]
  completedIds: string[]
  progress: { progress_seconds: number; is_completed: boolean; notes: string | null } | null
  resources: { id: string; title: string; file_url: string; file_size: string | null; storage_path: string | null }[]
  quizzes: Pick<QuizRow, 'id' | 'title' | 'difficulty'>[]
  prevId: string | null
  nextId: string | null
  enrolled: boolean
}

export async function getLessonPageData(lessonId: string, studentId: string): Promise<LessonPageData | null> {
  if (!isSupabaseConfigured()) {
    if (!isOfflineDemo()) return null
    for (const c of DEMO_COURSES) {
      for (const m of c.modules) {
        const found = m.lessons.find((l) => l.id === lessonId)
        if (found) {
          const mods = c.modules.map((mod) => ({
            id: mod.id,
            course_id: c.id,
            title: mod.title,
            description: null,
            order_index: mod.order_index,
            lessons: mod.lessons.map((l) => ({
              id: l.id,
              title: l.title,
              order_index: l.order_index,
              video_duration_seconds: l.video_duration_seconds,
              lesson_type: l.lesson_type,
              is_preview: l.is_preview,
            })),
          }))
          const flat = mods.flatMap((mod) => mod.lessons)
          const idx = flat.findIndex((x) => x.id === found.id)
          const completedIds = c.id === 'c1-beginner-a1' ? ['les-1'] : []
          return {
            lesson: {
              id: found.id,
              module_id: found.module_id,
              course_id: found.course_id,
              title: found.title,
              description: found.description,
              lesson_type: found.lesson_type,
              video_url: found.video_url,
              video_provider: found.video_provider,
              video_duration_seconds: found.video_duration_seconds,
              content: found.content,
              order_index: found.order_index,
              is_preview: found.is_preview,
              is_published: true,
              resources_downloadable: true,
            },
            course: {
              id: c.id,
              title: c.title,
              slug: c.slug,
              cefr_level: c.cefr_level,
              certificate_enabled: true,
            },
            modules: mods,
            completedIds,
            progress: {
              progress_seconds: 0,
              is_completed: completedIds.includes(found.id),
              notes: '',
            },
            resources: (found.resources ?? []).map((r, i) => ({
              id: `demo-res-${found.id}-${i}`,
              title: r.title,
              file_url: r.url,
              file_size: r.size,
              storage_path: null,
            })),
            quizzes: found.quiz_id && DEMO_QUIZZES[found.quiz_id]
              ? [
                  {
                    id: found.quiz_id,
                    title: DEMO_QUIZZES[found.quiz_id].title,
                    difficulty: DEMO_QUIZZES[found.quiz_id].difficulty as QuizRow['difficulty'],
                  },
                ]
              : [],
            prevId: idx > 0 ? flat[idx - 1].id : null,
            nextId: idx >= 0 && idx < flat.length - 1 ? flat[idx + 1].id : null,
            enrolled: true,
          }
        }
      }
    }
    return null
  }

  if (!UUID_RE.test(lessonId)) return null
  const supabase = await createClient()
  const { data: lesson } = await supabase.from('lessons').select('*').eq('id', lessonId).maybeSingle()
  if (!lesson) return null
  const l = lesson as LessonRow

  const [{ data: course }, { data: modules }, { data: lessons }, { data: progress }, { data: resources }, { data: quizzes }, { data: enr }] =
    await Promise.all([
      supabase
        .from('courses')
        .select('id,title,slug,cefr_level,certificate_enabled')
        .eq('id', l.course_id)
        .maybeSingle(),
      supabase.from('course_modules').select('*').eq('course_id', l.course_id).order('order_index'),
      supabase
        .from('lessons')
        .select('id,module_id,title,order_index,video_duration_seconds,lesson_type,is_preview')
        .eq('course_id', l.course_id)
        .eq('is_published', true)
        .order('order_index'),
      supabase
        .from('lesson_progress')
        .select('lesson_id,progress_seconds,is_completed,notes')
        .eq('student_id', studentId)
        .eq('course_id', l.course_id),
      supabase
        .from('lesson_resources')
        .select('id,title,file_url,file_size,storage_path')
        .eq('lesson_id', l.id),
      supabase
        .from('quizzes')
        .select('id,title,difficulty')
        .eq('lesson_id', l.id)
        .eq('is_published', true),
      supabase
        .from('enrollments')
        .select('status')
        .eq('student_id', studentId)
        .eq('course_id', l.course_id)
        .maybeSingle(),
    ])
  if (!course) return null

  const mods = ((modules ?? []) as ModuleRow[]).map((m) => ({
    ...m,
    lessons: (
      (lessons ?? []) as (LessonPageData['modules'][number]['lessons'][number] & { module_id: string })[]
    ).filter((x) => x.module_id === m.id),
  }))
  const flat = mods.flatMap((m) => m.lessons)
  const idx = flat.findIndex((x) => x.id === l.id)
  const prog = (progress ?? []) as {
    lesson_id: string
    progress_seconds: number
    is_completed: boolean
    notes: string | null
  }[]
  const mine = prog.find((p) => p.lesson_id === l.id) ?? null

  return {
    lesson: l,
    course: course as LessonPageData['course'],
    modules: mods,
    completedIds: prog.filter((p) => p.is_completed).map((p) => p.lesson_id),
    progress: mine,
    resources: (resources ?? []) as LessonPageData['resources'],
    quizzes: (quizzes ?? []) as LessonPageData['quizzes'],
    prevId: idx > 0 ? flat[idx - 1].id : null,
    nextId: idx >= 0 && idx < flat.length - 1 ? flat[idx + 1].id : null,
    enrolled: ['active', 'completed'].includes((enr as { status?: string } | null)?.status ?? ''),
  }
}

export interface StudentCertificateItem {
  id: string
  verification_id: string
  issued_at: string
  course: { id: string; title: string; cefr_level: string | null } | null
}

export async function getCertificates(studentId: string): Promise<StudentCertificateItem[]> {
  if (!isSupabaseConfigured()) {
    if (!isOfflineDemo()) return []
    return [
      {
        id: 'demo-cert-1',
        verification_id: 'CU-A1-94821',
        issued_at: '2026-03-20T10:00:00Z',
        course: {
          id: 'c1-beginner-a1',
          title: DEMO_COURSES[0].title,
          cefr_level: 'A1',
        },
      },
    ]
  }

  const supabase = await createClient()
  const { data } = await supabase
    .from('certificates')
    .select('id,verification_id,issued_at,course:courses(id,title,cefr_level)')
    .eq('student_id', studentId)
    .order('issued_at', { ascending: false })
  return (data ?? []) as unknown as StudentCertificateItem[]
}
