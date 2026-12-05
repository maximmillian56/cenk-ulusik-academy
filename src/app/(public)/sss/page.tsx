import type { Metadata } from 'next'
import { FAQSection, FAQ_ITEMS } from '@/components/sections/faq-section'

export const metadata: Metadata = {
  title: 'Sıkça Sorulan Sorular (SSS) — Online İngilizce Eğitimi',
  description:
    'Online İngilizce kursları, ücretsiz seviye tespit sınavı, kayıt süreçleri, sertifika doğrulama ve konuşma pratiği hakkında sıkça sorulan soruların yanıtları.',
  keywords: [
    'online İngilizce kursu SSS',
    'İngilizce kursu sertifika',
    'İngilizce konuşma korkusu nasıl yenilir',
    'Cenk English',
    'Cenk Uluşık',
  ],
  alternates: {
    canonical: '/sss',
  },
}

export default function FAQPage() {
  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ_ITEMS.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a,
      },
    })),
  }

  return (
    <div className="py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <FAQSection asPage />
    </div>
  )
}
