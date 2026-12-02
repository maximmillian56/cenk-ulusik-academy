'use client'

import * as React from 'react'
import { Printer, Copy, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { toast } from '@/hooks/use-toast'

export function CertificateActionsClient({ verificationId }: { verificationId: string }) {
  const [copied, setCopied] = React.useState(false)

  const handleCopy = async () => {
    try {
      const url = `${window.location.origin}/sertifika/${verificationId}`
      await navigator.clipboard.writeText(url)
      setCopied(true)
      toast({ title: 'Doğrulama Bağlantısı Kopyalandı' })
      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast({ title: 'Bağlantı kopyalanamadı', variant: 'destructive' })
    }
  }

  return (
    <div className="flex flex-wrap items-center justify-center gap-3 print:hidden">
      <Button
        type="button"
        onClick={() => window.print()}
        className="bg-royal-600 hover:bg-royal-700 text-white rounded-xl font-bold"
      >
        <Printer className="h-4 w-4 mr-1.5" /> Yazdır / PDF Kaydet
      </Button>
      <Button type="button" variant="outline" onClick={handleCopy} className="rounded-xl">
        {copied ? <Check className="h-4 w-4 mr-1.5 text-green-600" /> : <Copy className="h-4 w-4 mr-1.5" />}
        {copied ? 'Kopyalandı' : 'Doğrulama Linkini Kopyala'}
      </Button>
    </div>
  )
}
