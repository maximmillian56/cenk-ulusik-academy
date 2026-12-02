'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { Award, Search, ShieldCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'

export function CertificateLookupForm() {
  const router = useRouter()
  const [code, setCode] = React.useState('')
  const [error, setError] = React.useState<string | null>(null)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const clean = code.trim().toUpperCase()
    if (clean.length < 6) {
      setError('Lütfen en az 6 karakterli geçerli bir doğrulama kodu girin.')
      return
    }
    setError(null)
    router.push(`/sertifika/${encodeURIComponent(clean)}`)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="cert-code">Sertifika Doğrulama Kodu</Label>
        <div className="flex flex-col sm:flex-row gap-3">
          <Input
            id="cert-code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Örn: CU-A1-94821 veya 12 haneli kod"
            className="rounded-xl font-mono uppercase tracking-wider h-12"
          />
          <Button
            type="submit"
            className="bg-royal-600 hover:bg-royal-700 text-white rounded-xl font-bold h-12 px-6 shrink-0"
          >
            <Search className="h-4 w-4 mr-1.5" />
            Sorgula
          </Button>
        </div>
        {error && <p className="text-xs text-destructive">{error}</p>}
      </div>
      <div className="flex items-center gap-2 text-xs text-muted-foreground pt-2">
        <ShieldCheck className="h-4 w-4 text-green-600 shrink-0" />
        <span>Sertifikalar akademi veritabanı üzerinden anlık olarak doğrulanır.</span>
      </div>
    </form>
  )
}

export function CertificateLookupHero() {
  return (
    <div className="text-center space-y-3">
      <Badge variant="gold" className="px-3.5 py-1">
        <Award className="h-3.5 w-3.5 mr-1.5" /> Dijital Sertifika Doğrulama
      </Badge>
      <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-foreground">
        Başarı Belgesi Sorgula
      </h1>
      <p className="text-sm sm:text-base text-muted-foreground max-w-xl mx-auto">
        Cenk Uluşık English Academy tarafından verilen başarı sertifikalarının gerçekliğini doğrulama kodu ile kontrol edin.
      </p>
    </div>
  )
}
