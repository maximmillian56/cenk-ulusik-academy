'use client'

import * as React from 'react'
import Link from 'next/link'
import { AlertTriangle, RefreshCw, Home } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  React.useEffect(() => {
    console.error('[app-error]', error)
  }, [error])

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-16 bg-background">
      <div className="max-w-md w-full text-center space-y-5 p-8 rounded-3xl border border-border/60 bg-card shadow-lg">
        <div className="w-14 h-14 rounded-2xl bg-destructive/10 text-destructive flex items-center justify-center mx-auto">
          <AlertTriangle className="h-7 w-7" />
        </div>
        <div className="space-y-2">
          <h1 className="font-display text-2xl font-extrabold text-foreground">
            Beklenmeyen Bir Hata Oluştu
          </h1>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Sayfa yüklenirken bir sorun yaşandı. Lütfen tekrar deneyin veya ana sayfaya dönün.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
          <Button
            type="button"
            onClick={reset}
            className="bg-royal-600 hover:bg-royal-700 text-white rounded-xl font-bold"
          >
            <RefreshCw className="h-4 w-4 mr-1.5" />
            Tekrar Dene
          </Button>
          <Button asChild variant="outline" className="rounded-xl font-bold">
            <Link href="/">
              <Home className="h-4 w-4 mr-1.5" />
              Ana Sayfa
            </Link>
          </Button>
        </div>
      </div>
    </div>
  )
}
