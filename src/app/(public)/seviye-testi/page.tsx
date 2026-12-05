import type { Metadata } from 'next'
import { getPublicPlacementQuestions } from '@/lib/placement'
import { PlacementTestClient } from '@/features/public/placement-test-client'

export const metadata: Metadata = {
  title: 'Ücretsiz Online İngilizce Seviye Tespit Sınavı (A1–B2)',
  description:
    'Ücretsiz online İngilizce seviye tespit testi ile A1, A2, B1 veya B2 CEFR seviyenizi dakikalar içinde ölçün ve size en uygun kurs önerisini alın.',
  keywords: [
    'İngilizce seviye tespit sınavı',
    'ücretsiz İngilizce seviye testi',
    'online İngilizce seviye belirleme',
    'CEFR seviye testi',
    'A1 A2 B1 B2 İngilizce testi',
  ],
  alternates: {
    canonical: '/seviye-testi',
  },
}

export default function PlacementTestPage() {
  const questions = getPublicPlacementQuestions()

  return (
    <div className="py-12 md:py-20 bg-background">
      <div className="container-custom">
        <PlacementTestClient questions={questions} />
      </div>
    </div>
  )
}
