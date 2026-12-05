import * as React from 'react'
import type { Metadata, Viewport } from 'next'
import { Inter, Plus_Jakarta_Sans } from 'next/font/google'
import { ThemeProvider } from '@/components/providers/theme-provider'
import { Toaster } from '@/components/ui/toaster'
import { NavigationProgress } from '@/components/shared/navigation-progress'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-plus-jakarta',
  display: 'swap',
})

const appUrl = (process.env.NEXT_PUBLIC_APP_URL || 'https://cenkenglish.com').replace(/\/$/, '')

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  alternates: {
    canonical: '/',
  },
  title: {
    default: 'Cenk Uluşık English Academy (Cenk English) — Online İngilizce Kursu',
    template: '%s | Cenk Uluşık English Academy',
  },
  description:
    'Cenk Uluşık ile online İngilizce kursu, speaking (konuşma) masterclass, gramer eğitimi ve ücretsiz A1–C1 İngilizce seviye tespit sınavı. İngilizceyi ezberlemeden özgüvenle konuşun.',
  keywords: [
    'Cenk Uluşık',
    'Cenk English',
    'Cenk Uluşık English Academy',
    'online İngilizce kursu',
    'İngilizce konuşma kursu',
    'İngilizce speaking kursu',
    'İngilizce özel ders',
    'ücretsiz İngilizce seviye tespit sınavı',
    'İngilizce seviye testi',
    'İngilizce öğren',
    'İngilizce gramer kursu',
    'A1 İngilizce kursu',
    'B1 speaking',
    'B2 C1 ileri İngilizce',
    'IELTS gramer',
    'TOEFL hazırlık',
    'iş İngilizcesi',
    'CEFR İngilizce',
  ],
  authors: [{ name: 'Cenk Uluşık' }],
  creator: 'Cenk Uluşık',
  openGraph: {
    type: 'website',
    locale: 'tr_TR',
    alternateLocale: 'en_US',
    url: appUrl,
    siteName: 'Cenk Uluşık English Academy',
    title: 'Cenk Uluşık English Academy — İngilizceyi Özgüvenle Konuş',
    description:
      'Cenk Uluşık ile profesyonel İngilizce eğitimi. A1\'den C1\'e kadar kapsamlı kurslar.',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        type: 'image/png',
        alt: 'Cenk Uluşık English Academy',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Cenk Uluşık English Academy',
    description: 'İngilizceyi Sadece Öğrenme, Özgüvenle Konuş!',
    images: ['/og-image.png'],
  },
  robots: {
    index: true,
    follow: true,
  },
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#F8FAFC' },
    { media: '(prefers-color-scheme: dark)', color: '#0B1530' },
  ],
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const organizationJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'EducationalOrganization',
        '@id': `${appUrl}/#organization`,
        name: 'Cenk Uluşık English Academy',
        alternateName: ['Cenk English', 'Cenk Uluşık İngilizce'],
        url: appUrl,
        logo: `${appUrl}/og-image.png`,
        description:
          'Cenk Uluşık ile profesyonel online İngilizce kursu. A1–C1 CEFR seviyelerinde konuşma (speaking), gramer ve pratik odaklı eğitimler.',
        founder: {
          '@type': 'Person',
          name: 'Cenk Uluşık',
          jobTitle: 'İngilizce Öğretmeni & Akademi Kurucusu',
        },
        email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || 'info@cenkenglish.com',
      },
      {
        '@type': 'WebSite',
        '@id': `${appUrl}/#website`,
        url: appUrl,
        name: 'Cenk Uluşık English Academy',
        alternateName: 'Cenk English',
        inLanguage: 'tr-TR',
        publisher: { '@id': `${appUrl}/#organization` },
      },
    ],
  }

  return (
    <html lang="tr" suppressHydrationWarning>
      <body className={`${inter.variable} ${plusJakarta.variable} font-sans antialiased min-h-screen bg-background text-foreground`}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          <React.Suspense fallback={null}>
            <NavigationProgress />
          </React.Suspense>
          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  )
}
