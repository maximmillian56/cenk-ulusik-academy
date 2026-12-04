import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, CheckCircle2, BookOpen, Clock, GraduationCap } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { DemoBanner } from '@/components/shared/demo-banner'
import {
  CourseCurriculumClient,
  CourseEnrollmentCard,
} from '@/features/public/course-detail-client'
import { getCourseBySlug } from '@/services/catalog'
import { getSession } from '@/lib/auth'
import { createClient } from '@/lib/supabase/server'
import { isSupabaseConfigured } from '@/lib/env'
import { COURSE_CATEGORIES } from '@/lib/utils'

interface PageProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const { items: outline } = await getCourseBySlug(slug)
  if (!outline) return { title: 'Kurs Bulunamadı' }
  const { course } = outline
  return {
    title: course.meta_title || course.title,
    description: course.meta_description || course.short_description || course.description || undefined,
    alternates: {
      canonical: `/kurslar/${slug}`,
    },
    openGraph: {
      title: course.meta_title || course.title,
      description: course.meta_description || course.short_description || undefined,
      images: course.cover_image_url ? [{ url: course.cover_image_url }] : undefined,
    },
  }
}

export default async function CourseDetailPage({ params }: PageProps) {
  const { slug } = await params
  const [{ items: outline, isDemo }, session] = await Promise.all([
    getCourseBySlug(slug),
    getSession(),
  ])

  if (!outline) notFound()

  let isEnrolled = false
  if (session && isSupabaseConfigured() && !isDemo) {
    const supabase = await createClient()
    const { data } = await supabase
      .from('enrollments')
      .select('status')
      .eq('student_id', session.user.id)
      .eq('course_id', outline.course.id)
      .maybeSingle()
    const status = (data as { status?: string } | null)?.status
    isEnrolled = status === 'active' || status === 'completed'
  }

  const { course } = outline
  const appUrl = (process.env.NEXT_PUBLIC_APP_URL || 'https://cenkenglish.com').replace(/\/$/, '')
  const courseJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: course.title,
    description: course.short_description || course.description || undefined,
    url: `${appUrl}/kurslar/${course.slug}`,
    image: course.cover_image_url || `${appUrl}/og-image.png`,
    inLanguage: ['tr', 'en'],
    educationalLevel: course.cefr_level || undefined,
    isAccessibleForFree: course.is_free,
    provider: {
      '@type': 'EducationalOrganization',
      name: 'Cenk Uluşık English Academy',
      sameAs: appUrl,
    },
  }

  return (
    <div className="bg-background pb-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(courseJsonLd) }}
      />
      {/* Hero Banner */}
      <section className="gradient-navy text-white py-14 md:py-20">
        <div className="container-custom space-y-6">
          <Link
            href="/kurslar"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-gold-400 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" /> Tüm Kurslara Dön
          </Link>

          <div className="max-w-3xl space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              {course.cefr_level && (
                <Badge variant="gold" className="font-bold">
                  CEFR {course.cefr_level}
                </Badge>
              )}
              <Badge variant="outline" className="border-white/25 text-white">
                {COURSE_CATEGORIES[course.category] || course.category}
              </Badge>
              {course.is_free && <Badge variant="success">Ücretsiz</Badge>}
            </div>

            <h1 className="font-display text-3xl sm:text-5xl font-extrabold leading-tight">
              {course.title}
            </h1>

            {course.short_description && (
              <p className="text-slate-300 text-base sm:text-lg leading-relaxed">
                {course.short_description}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-6 pt-2 text-xs sm:text-sm text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <GraduationCap className="h-4 w-4 text-gold-400" />
                Eğitmen: <strong className="text-white">{course.teacher_name}</strong>
              </span>
              {course.duration_hours ? (
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-gold-400" />
                  {course.duration_hours} Saat İçerik
                </span>
              ) : null}
              <span className="inline-flex items-center gap-1.5">
                <BookOpen className="h-4 w-4 text-gold-400" />
                {course.lesson_count} Ders
              </span>
            </div>
          </div>
        </div>
      </section>

      <div className="container-custom pt-10 space-y-8">
        {isDemo && <DemoBanner />}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Main Column */}
          <div className="lg:col-span-8 space-y-10">
            {course.description && (
              <section className="space-y-3">
                <h2 className="font-display text-2xl font-bold text-foreground">Kurs Hakkında</h2>
                <p className="text-muted-foreground leading-relaxed whitespace-pre-line">
                  {course.description}
                </p>
              </section>
            )}

            {course.prerequisites.length > 0 && (
              <section className="p-6 rounded-3xl border border-border/70 bg-card space-y-3">
                <h2 className="font-display text-lg font-bold text-foreground">
                  Ön Koşullar & Kimler İçin Uygun?
                </h2>
                <ul className="space-y-2">
                  {course.prerequisites.map((req, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-sm text-muted-foreground">
                      <CheckCircle2 className="h-4 w-4 text-royal-600 shrink-0 mt-0.5" />
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl font-bold text-foreground">Kurs Müfredatı</h2>
                <span className="text-xs font-semibold text-muted-foreground">
                  {outline.modules.length} Modül • {course.lesson_count} Ders
                </span>
              </div>
              <CourseCurriculumClient outline={outline} isEnrolled={isEnrolled} isDemo={isDemo} />
            </section>
          </div>

          {/* Sticky Enrollment Sidebar */}
          <aside className="lg:col-span-4">
            <CourseEnrollmentCard
              outline={outline}
              isSignedIn={Boolean(session)}
              isEnrolled={isEnrolled}
              isDemo={isDemo}
            />
          </aside>
        </div>
      </div>
    </div>
  )
}
