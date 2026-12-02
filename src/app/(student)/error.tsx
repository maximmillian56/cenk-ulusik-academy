'use client'

import Link from 'next/link'
import { AlertTriangle, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function StudentError({
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <div className="p-10 rounded-3xl border border-border/70 bg-card text-center max-w-lg mx-auto my-12 space-y-4">
      <AlertTriangle className="h-10 w-10 text-destructive mx-auto" />
      <h1 className="font-display font-bold text-xl text-foreground">Sayfa Yüklenemedi</h1>
      <p className="text-sm text-muted-foreground">
        Öğrenci paneli verileri alınırken bir sorun oluştu. Lütfen tekrar deneyin.
      </p>
      <div className="flex justify-center gap-3 pt-2">
        <Button type="button" onClick={reset} className="bg-royal-600 hover:bg-royal-700 text-white rounded-xl">
          <RefreshCw className="h-4 w-4 mr-1.5" /> Tekrar Dene
        </Button>
        <Button asChild variant="outline" className="rounded-xl">
          <Link href="/ogrenci/panel">Panele Dön</Link>
        </Button>
      </div>
    </div>
  )
}
