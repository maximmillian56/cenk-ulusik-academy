import Link from 'next/link'
import { Info } from 'lucide-react'

interface DemoBannerProps {
  message?: string
}

export function DemoBanner({
  message = 'Çevrimdışı Demo Modu aktif. Görüntülenen veriler örnek amaçlıdır; canlı veritabanı işlemleri için Supabase kurulumunu tamamlayın.',
}: DemoBannerProps) {
  return (
    <div
      role="status"
      className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-4 py-3 rounded-2xl border border-gold-300 dark:border-gold-800 bg-gold-50 dark:bg-gold-950/60 text-gold-900 dark:text-gold-200 text-xs sm:text-sm"
    >
      <div className="flex items-start sm:items-center gap-2.5">
        <Info className="h-4 w-4 text-gold-600 dark:text-gold-400 shrink-0 mt-0.5 sm:mt-0" />
        <span>{message}</span>
      </div>
      <Link
        href="/kurulum"
        className="text-xs font-bold underline underline-offset-4 hover:text-gold-700 dark:hover:text-gold-100 shrink-0"
      >
        Kurulum Rehberi →
      </Link>
    </div>
  )
}
