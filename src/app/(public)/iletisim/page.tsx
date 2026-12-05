import * as React from 'react'
import type { Metadata } from 'next'
import { MessageSquare } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { ContactFormClient } from '@/features/public/contact-form-client'
import { getPublicSiteSettings, listPublishedCourses } from '@/services/catalog'

export const metadata: Metadata = {
  title: 'İletişim & Online İngilizce Kurs Başvurusu',
  description:
    'Cenk Uluşık English Academy (Cenk English) ile iletişime geçin, online İngilizce kurs başvurusu veya özel ders talebi oluşturun.',
  keywords: [
    'İngilizce kurs başvurusu',
    'online İngilizce özel ders iletişim',
    'Cenk Uluşık iletişim',
    'Cenk English',
  ],
  alternates: {
    canonical: '/iletisim',
  },
}

export default async function ContactPage() {
  const [coursesRes, settings] = await Promise.all([
    listPublishedCourses(),
    getPublicSiteSettings(),
  ])

  return (
    <div className="py-12 md:py-20 bg-background">
      <div className="container-custom space-y-10">
        <div className="max-w-2xl space-y-3">
          <Badge variant="royal" className="px-3.5 py-1">
            <MessageSquare className="h-3.5 w-3.5 mr-1.5" /> İletişim & Başvuru
          </Badge>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-foreground">
            Bizimle İletişime Geçin
          </h1>
          <p className="text-muted-foreground text-base leading-relaxed">
            Kurs kayıt talebi oluşturun veya İngilizce öğrenme hedefleriniz hakkında danışın.
          </p>
        </div>

        <React.Suspense fallback={<Skeleton className="h-96 w-full rounded-3xl" />}>
          <ContactFormClient
            courses={coursesRes.items.map((c) => ({ id: c.id, title: c.title }))}
            contact={settings.contact}
          />
        </React.Suspense>
      </div>
    </div>
  )
}
