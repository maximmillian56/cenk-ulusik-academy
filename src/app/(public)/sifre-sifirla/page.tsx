import type { Metadata } from 'next'
import Link from 'next/link'
import { GraduationCap } from 'lucide-react'
import { ResetPasswordForm } from '@/features/auth/reset-password-form'

export const metadata: Metadata = {
  title: 'Yeni Şifre Belirle',
  description: 'Cenk Uluşık English Academy hesabınız için yeni bir şifre belirleyin.',
  robots: { index: false, follow: false },
}

export default function ResetPasswordPage() {
  return (
    <div className="min-h-[85vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-muted/20">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center space-y-2">
          <Link href="/" className="inline-flex items-center gap-2 group mx-auto">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-navy-900 dark:bg-royal-600 text-gold-400 shadow-lg">
              <GraduationCap className="h-6 w-6" />
            </div>
            <div className="text-left leading-tight">
              <span className="font-display text-lg font-extrabold text-foreground block">
                Cenk Uluşık
              </span>
              <span className="text-[10px] font-bold uppercase tracking-widest text-royal-600 dark:text-gold-400">
                English Academy
              </span>
            </div>
          </Link>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-foreground pt-3">
            Yeni Şifre Belirleyin
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Hesabınız için güçlü ve güvenli yeni bir şifre oluşturun.
          </p>
        </div>

        <div className="p-8 sm:p-10 rounded-3xl border border-border/60 bg-card shadow-xl">
          <ResetPasswordForm />
        </div>
      </div>
    </div>
  )
}
