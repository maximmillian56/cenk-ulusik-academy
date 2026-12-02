'use client'

import * as React from 'react'
import { Save } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { updateProfile } from '@/features/learning/actions'
import { CEFR } from '@/lib/validation'
import { formatDate } from '@/lib/utils'
import { toast } from '@/hooks/use-toast'

interface ProfileFormClientProps {
  profile: {
    email: string
    full_name: string | null
    phone: string | null
    bio: string | null
    english_level: string | null
    preferred_language: string | null
    created_at: string | null
  }
  isDemo: boolean
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return 'ÖĞ'
  return parts
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('')
}

export function ProfileFormClient({ profile, isDemo }: ProfileFormClientProps) {
  const [fullName, setFullName] = React.useState(profile.full_name ?? '')
  const [phone, setPhone] = React.useState(profile.phone ?? '')
  const [bio, setBio] = React.useState(profile.bio ?? '')
  const [englishLevel, setEnglishLevel] = React.useState(profile.english_level ?? '')
  const [preferredLanguage, setPreferredLanguage] = React.useState<'tr' | 'en'>(
    profile.preferred_language === 'en' ? 'en' : 'tr'
  )
  const [saving, setSaving] = React.useState(false)
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string[]>>({})

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setFieldErrors({})
    if (isDemo) {
      toast({
        title: 'Profil Güncellendi (Demo)',
        description: 'Canlı veritabanı kurulduğunda bilgileriniz kalıcı olarak kaydedilir.',
      })
      return
    }
    setSaving(true)
    const res = await updateProfile({
      full_name: fullName,
      phone,
      bio,
      english_level: englishLevel ? englishLevel : null,
      preferred_language: preferredLanguage,
    })
    setSaving(false)
    if (!res.ok) {
      setFieldErrors(res.fieldErrors ?? {})
      toast({ title: 'Profil Güncellenemedi', description: res.error, variant: 'destructive' })
      return
    }
    toast({ title: 'Profiliniz Güncellendi', description: res.message })
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="p-6 rounded-3xl border border-border/80 bg-card shadow-sm flex flex-col sm:flex-row sm:items-center gap-5">
        <div className="w-16 h-16 rounded-2xl bg-royal-600 text-white font-display font-extrabold text-xl flex items-center justify-center shrink-0 shadow-md">
          {getInitials(fullName || profile.email)}
        </div>
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-display font-bold text-xl text-foreground">
              {fullName || 'Öğrenci'}
            </h2>
            {englishLevel && <Badge variant="gold">CEFR {englishLevel}</Badge>}
          </div>
          <p className="text-xs text-muted-foreground">{profile.email}</p>
          {profile.created_at && (
            <p className="text-[11px] text-muted-foreground">
              Kayıt tarihi: {formatDate(profile.created_at)}
            </p>
          )}
        </div>
      </div>

      <div className="p-6 sm:p-8 rounded-3xl border border-border/80 bg-card shadow-sm space-y-5">
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="prof-name">Ad Soyad *</Label>
            <Input
              id="prof-name"
              required
              minLength={2}
              maxLength={80}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="rounded-xl"
            />
            {fieldErrors.full_name && (
              <p className="text-xs text-destructive">{fieldErrors.full_name[0]}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="prof-email">E-posta (Değiştirilemez)</Label>
            <Input id="prof-email" value={profile.email} disabled className="rounded-xl bg-muted/50" />
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label htmlFor="prof-phone">Telefon</Label>
            <Input
              id="prof-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+90 555 000 00 00"
              className="rounded-xl"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="prof-level">İngilizce Seviyesi</Label>
            <select
              id="prof-level"
              value={englishLevel}
              onChange={(e) => setEnglishLevel(e.target.value)}
              className="flex h-10 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm"
            >
              <option value="">Belirtilmedi</option>
              {CEFR.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="prof-lang">Tercih Edilen Dil</Label>
            <select
              id="prof-lang"
              value={preferredLanguage}
              onChange={(e) => setPreferredLanguage(e.target.value === 'en' ? 'en' : 'tr')}
              className="flex h-10 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm"
            >
              <option value="tr">Türkçe</option>
              <option value="en">English</option>
            </select>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="prof-bio">Kısa Biyografi / Öğrenme Hedefi</Label>
          <Textarea
            id="prof-bio"
            rows={4}
            maxLength={500}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="İngilizce öğrenme hedeflerinizi yazabilirsiniz..."
            className="rounded-xl"
          />
          <p className="text-[11px] text-muted-foreground">{bio.length} / 500 karakter</p>
        </div>

        <div className="flex justify-end pt-2">
          <Button
            type="submit"
            isLoading={saving}
            className="bg-royal-600 hover:bg-royal-700 text-white rounded-xl font-bold px-6"
          >
            {!saving && <Save className="h-4 w-4 mr-1.5" />}
            Değişiklikleri Kaydet
          </Button>
        </div>
      </div>
    </form>
  )
}
