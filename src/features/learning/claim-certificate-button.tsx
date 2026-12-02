'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { Award } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { claimCertificate } from '@/features/learning/actions'
import { toast } from '@/hooks/use-toast'

export function ClaimCertificateButton({ courseId, isDemo = false }: { courseId: string; isDemo?: boolean }) {
  const router = useRouter()
  const [loading, setLoading] = React.useState(false)

  const handleClaim = async () => {
    if (isDemo) {
      toast({
        title: 'Demo Modu',
        description: 'Gerçek sertifika oluşturma işlemi canlı Supabase bağlantısı ile çalışır.',
      })
      router.push('/sertifika/CU-A1-94821')
      return
    }
    setLoading(true)
    const res = await claimCertificate(courseId)
    setLoading(false)
    if (!res.ok || !res.data) {
      toast({
        title: 'Sertifika Oluşturulamadı',
        description: res.ok ? 'Hata oluştu.' : res.error,
        variant: 'destructive',
      })
      return
    }
    toast({ title: 'Tebrikler! Sertifikanız Hazır', description: `Kod: ${res.data.verification_id}` })
    router.push(`/sertifika/${res.data.verification_id}`)
    router.refresh()
  }

  return (
    <Button
      type="button"
      variant="gold"
      isLoading={loading}
      onClick={handleClaim}
      className="text-navy-900 font-bold rounded-xl"
    >
      {!loading && <Award className="h-4 w-4 mr-1.5" />}
      Sertifikamı Oluştur
    </Button>
  )
}
