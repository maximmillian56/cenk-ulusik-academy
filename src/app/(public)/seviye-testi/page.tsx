import type { Metadata } from 'next'
import { getPublicPlacementQuestions } from '@/lib/placement'
import { PlacementTestClient } from '@/features/public/placement-test-client'

export const metadata: Metadata = {
  title: 'Online Seviye Tespit Sınavı',
  description:
    'A1’den B2’ye ücretsiz 12 soruluk İngilizce seviye testi ile seviyenizi öğrenin ve size uygun kursu keşfedin.',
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
