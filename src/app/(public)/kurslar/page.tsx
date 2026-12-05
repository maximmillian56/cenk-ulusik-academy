import * as React from 'react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { GraduationCap, Sparkles } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { CourseCardSkeleton } from '@/components/course/course-card-skeleton'
import { DemoBanner } from '@/components/shared/demo-banner'
import { CourseCatalogClient } from '@/features/public/course-catalog-client'
import { listPublishedCourses } from '@/services/catalog'

export const metadata: Metadata = {
  title: 'Online İngilizce Kursları (A1–C1)',
  description:
    'A1 başlangıçtan B1 speaking masterclass ve B2–C1 ileri gramer seviyesine kadar CEFR uyumlu online İngilizce kursları, video dersler ve sertifikalı eğitimler.',
  keywords: [
    'online İngilizce kursu',
    'A1 İngilizce kursu',
    'B1 speaking kursu',
    'B2 C1 ileri İngilizce gramer',
    'sertifikalı İngilizce kursu',
    'Cenk English kurslar',
  ],
  alternates: {
    canonical: '/kurslar',
  },
}

export default async function CoursesPage() {
  const { items: courses, isDemo } = await listPublishedCourses()

  return (
    <div className="py-12 md:py-20 bg-background">
      <div className="container-custom space-y-10">
        {isDemo && <DemoBanner />}

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <Badge variant="royal" className="px-3.5 py-1">
              <GraduationCap className="h-3.5 w-3.5 mr-1.5" /> CEFR Uyumlu Müfredat
            </Badge>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-foreground">
              İngilizce Kurslarımız
            </h1>
            <p className="text-muted-foreground text-base leading-relaxed">
              Seviyenize ve hedefinize uygun programı seçin; yapılandırılmış video dersler,
              interaktif testler ve başarı sertifikasıyla ilerleyin.
            </p>
          </div>
          <Button asChild variant="gold" className="text-navy-900 font-bold rounded-xl shrink-0">
            <Link href="/seviye-testi">
              <Sparkles className="h-4 w-4 mr-1.5" /> Seviyeni Öğren (Ücretsiz Test)
            </Link>
          </Button>
        </div>

        <React.Suspense
          fallback={
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3].map((i) => (
                <CourseCardSkeleton key={i} />
              ))}
            </div>
          }
        >
          <CourseCatalogClient courses={courses} />
        </React.Suspense>
      </div>
    </div>
  )
}
