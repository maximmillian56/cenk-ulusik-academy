'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { Save, ShieldAlert } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { saveSiteSettings } from '@/features/admin/content-actions'
import { toast } from '@/hooks/use-toast'

interface SettingsData {
  email: string
  phone: string
  whatsapp: string
  location: string
  teacher_name: string
  teacher_title: string
  teacher_bio: string
  video_provider: 'demo' | 'mux' | 'cloudflare' | 'external'
  certificates_enabled: boolean
  placement_test_enabled: boolean
  registrations_open: boolean
}

export function AdminSettingsClient({
  initial,
  canEdit,
  isDemo,
}: {
  initial: SettingsData
  canEdit: boolean
  isDemo: boolean
}) {
  const router = useRouter()
  const [form, setForm] = React.useState(initial)
  const [saving, setSaving] = React.useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!canEdit) return
    if (isDemo) {
      toast({ title: 'Ayarlar Kaydedildi (Demo)' })
      return
    }
    setSaving(true)
    const res = await saveSiteSettings(form)
    setSaving(false)
    if (!res.ok) {
      toast({ title: 'Ayarlar Kaydedilemedi', description: res.error, variant: 'destructive' })
      return
    }
    toast({ title: 'Ayarlar Güncellendi', description: res.message })
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {!canEdit && (
        <div className="p-4 rounded-2xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 text-xs text-amber-800 dark:text-amber-200 flex items-center gap-2.5">
          <ShieldAlert className="h-4 w-4 shrink-0" />
          <span>Akademi ayarlarını yalnızca süper yönetici (admin) rolüne sahip kullanıcılar değiştirebilir.</span>
        </div>
      )}

      {/* Teacher Profile */}
      <div className="p-6 sm:p-8 rounded-3xl border border-border/80 bg-card shadow-sm space-y-4">
        <div>
          <h2 className="font-display font-bold text-lg text-foreground">Eğitmen & Marka Profili</h2>
          <p className="text-xs text-muted-foreground">
            Bu bilgiler ana sayfadaki &ldquo;Eğitmeninizle Tanışın&rdquo; bölümünde ve Hakkımda sayfasında canlı olarak yayınlanır.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="set-tname">Eğitmen Adı</Label>
            <Input
              id="set-tname"
              disabled={!canEdit}
              value={form.teacher_name}
              onChange={(e) => setForm({ ...form, teacher_name: e.target.value })}
              className="rounded-xl"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="set-ttitle">Ünvan</Label>
            <Input
              id="set-ttitle"
              disabled={!canEdit}
              value={form.teacher_title}
              onChange={(e) => setForm({ ...form, teacher_title: e.target.value })}
              className="rounded-xl"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="set-tbio">Eğitmen Biyografisi</Label>
          <Textarea
            id="set-tbio"
            disabled={!canEdit}
            rows={4}
            value={form.teacher_bio}
            onChange={(e) => setForm({ ...form, teacher_bio: e.target.value })}
            className="rounded-xl"
          />
        </div>
      </div>

      {/* Contact Info */}
      <div className="p-6 sm:p-8 rounded-3xl border border-border/80 bg-card shadow-sm space-y-4">
        <h2 className="font-display font-bold text-lg text-foreground">İletişim Bilgileri</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="set-email">İletişim E-postası *</Label>
            <Input
              id="set-email"
              type="email"
              required
              disabled={!canEdit}
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="rounded-xl"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="set-phone">Telefon</Label>
            <Input
              id="set-phone"
              disabled={!canEdit}
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="rounded-xl"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="set-wa">WhatsApp Numarası</Label>
            <Input
              id="set-wa"
              disabled={!canEdit}
              value={form.whatsapp}
              onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
              className="rounded-xl"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="set-loc">Konum</Label>
            <Input
              id="set-loc"
              disabled={!canEdit}
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="rounded-xl"
            />
          </div>
        </div>
      </div>

      {/* Video & Feature Flags */}
      <div className="p-6 sm:p-8 rounded-3xl border border-border/80 bg-card shadow-sm space-y-5">
        <h2 className="font-display font-bold text-lg text-foreground">Platform & Video Altyapısı</h2>

        <div className="space-y-1.5 max-w-sm">
          <Label htmlFor="set-vp">Varsayılan Video Sağlayıcı</Label>
          <select
            id="set-vp"
            disabled={!canEdit}
            value={form.video_provider}
            onChange={(e) =>
              setForm({
                ...form,
                video_provider: e.target.value as SettingsData['video_provider'],
              })
            }
            className="flex h-10 w-full rounded-xl border border-input bg-background px-3 text-sm"
          >
            <option value="demo">Demo Video Oynatıcı</option>
            <option value="mux">Mux Signed Playback</option>
            <option value="cloudflare">Cloudflare Stream</option>
            <option value="external">Supabase Private Storage</option>
          </select>
        </div>

        <div className="grid sm:grid-cols-3 gap-3 pt-2">
          <div className="p-4 rounded-2xl bg-muted/40 flex items-center justify-between gap-2">
            <Label htmlFor="set-certs" className="text-xs font-semibold cursor-pointer">
              Sertifika Sistemi
            </Label>
            <Switch
              id="set-certs"
              disabled={!canEdit}
              checked={form.certificates_enabled}
              onCheckedChange={(v) => setForm({ ...form, certificates_enabled: v })}
            />
          </div>
          <div className="p-4 rounded-2xl bg-muted/40 flex items-center justify-between gap-2">
            <Label htmlFor="set-place" className="text-xs font-semibold cursor-pointer">
              Seviye Testi Aktif
            </Label>
            <Switch
              id="set-place"
              disabled={!canEdit}
              checked={form.placement_test_enabled}
              onCheckedChange={(v) => setForm({ ...form, placement_test_enabled: v })}
            />
          </div>
          <div className="p-4 rounded-2xl bg-muted/40 flex items-center justify-between gap-2">
            <Label htmlFor="set-reg" className="text-xs font-semibold cursor-pointer">
              Yeni Kayıtlar Açık
            </Label>
            <Switch
              id="set-reg"
              disabled={!canEdit}
              checked={form.registrations_open}
              onCheckedChange={(v) => setForm({ ...form, registrations_open: v })}
            />
          </div>
        </div>

        {canEdit && (
          <div className="flex justify-end pt-2">
            <Button
              type="submit"
              isLoading={saving}
              className="bg-royal-600 hover:bg-royal-700 text-white rounded-xl font-bold px-6"
            >
              {!saving && <Save className="h-4 w-4 mr-1.5" />}
              Ayarları Kaydet
            </Button>
          </div>
        )}
      </div>
    </form>
  )
}
