'use client'

import * as React from 'react'

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  React.useEffect(() => {
    console.error('[global-error]', error)
  }, [error])

  return (
    <html lang="tr">
      <body className="min-h-screen flex items-center justify-center bg-[#F8FAFC] text-[#0B1530] p-6 font-sans">
        <div className="max-w-md w-full text-center space-y-4 p-8 rounded-3xl bg-white border border-slate-200 shadow-lg">
          <h1 className="text-2xl font-bold">Bir Hata Oluştu</h1>
          <p className="text-sm text-slate-600">
            Uygulama beklenmeyen bir durumla karşılaştı. Lütfen sayfayı yenileyin.
          </p>
          <button
            type="button"
            onClick={reset}
            className="px-5 py-2.5 rounded-xl bg-[#2563EB] text-white text-sm font-semibold hover:bg-[#1D4ED8]"
          >
            Yeniden Dene
          </button>
        </div>
      </body>
    </html>
  )
}
