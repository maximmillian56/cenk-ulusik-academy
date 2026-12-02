import type { Metadata } from 'next'
import Link from 'next/link'
import { CertificateLookupForm, CertificateLookupHero } from '@/features/public/certificate-lookup-form'
import { isDemoContentEnabled, isSupabaseConfigured } from '@/lib/env'

export const metadata: Metadata = {
  title: 'Sertifika Doğrulama',
  description: 'Cenk Uluşık English Academy başarı sertifikalarını doğrulama kodu ile sorgulayın.',
}

export default function CertificateLookupPage() {
  const showDemoHint = !isSupabaseConfigured() && isDemoContentEnabled()

  return (
    <div className="container-custom py-16 md:py-24 max-w-2xl mx-auto space-y-8">
      <CertificateLookupHero />

      <div className="p-8 sm:p-10 rounded-3xl border border-border/60 bg-card shadow-lg space-y-6">
        <CertificateLookupForm />

        {showDemoHint && (
          <div className="p-4 rounded-2xl bg-muted/50 border border-border/50 text-xs text-muted-foreground">
            Demo modunda örnek doğrulama kodu:{' '}
            <Link
              href="/sertifika/CU-A1-94821"
              className="font-mono font-bold text-royal-600 dark:text-royal-400 underline"
            >
              CU-A1-94821
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
