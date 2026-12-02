'use client'

import * as React from 'react'
import { KeyRound, Bell, Trash2, CheckCircle2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { createClient } from '@/lib/supabase/client'
import {
  requestAccountDeletion,
  updateNotificationPreferences,
} from '@/features/learning/actions'
import { formatDate } from '@/lib/utils'
import { toast } from '@/hooks/use-toast'
import type { NotificationPreferences } from '@/lib/auth'

interface SettingsClientProps {
  initialPrefs: NotificationPreferences
  deletionRequestedAt: string | null
  isDemo: boolean
}

export function SettingsClient({
  initialPrefs,
  deletionRequestedAt,
  isDemo,
}: SettingsClientProps) {
  const [newPassword, setNewPassword] = React.useState('')
  const [confirmPassword, setConfirmPassword] = React.useState('')
  const [pwLoading, setPwLoading] = React.useState(false)
  const [pwError, setPwError] = React.useState<string | null>(null)

  const [emailNotifications, setEmailNotifications] = React.useState(initialPrefs.email_notifications)
  const [courseReminders, setCourseReminders] = React.useState(initialPrefs.course_reminders)
  const [savingPrefs, setSavingPrefs] = React.useState(false)

  const [deleteOpen, setDeleteOpen] = React.useState(false)
  const [deleting, setDeleting] = React.useState(false)
  const [requestedAt, setRequestedAt] = React.useState<string | null>(deletionRequestedAt)

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault()
    setPwError(null)
    if (newPassword.length < 8 || !/[A-Z]/.test(newPassword) || !/[0-9]/.test(newPassword)) {
      setPwError('Yeni şifre en az 8 karakter, 1 büyük harf ve 1 rakam içermelidir.')
      return
    }
    if (newPassword !== confirmPassword) {
      setPwError('Şifreler eşleşmiyor.')
      return
    }
    if (isDemo) {
      setNewPassword('')
      setConfirmPassword('')
      toast({ title: 'Demo Modu', description: 'Canlı ortamda şifreniz Supabase Auth üzerinden güncellenir.' })
      return
    }
    setPwLoading(true)
    const supabase = createClient()
    const { error } = await supabase.auth.updateUser({ password: newPassword })
    setPwLoading(false)
    if (error) {
      setPwError('Şifre güncellenemedi. Lütfen tekrar giriş yapıp deneyin.')
      return
    }
    setNewPassword('')
    setConfirmPassword('')
    toast({ title: 'Şifreniz Güncellendi', description: 'Yeni şifreniz kaydedildi.' })
  }

  const handleSavePrefs = async (nextEmail: boolean, nextReminders: boolean) => {
    setEmailNotifications(nextEmail)
    setCourseReminders(nextReminders)
    if (isDemo) {
      toast({ title: 'Tercihler Güncellendi (Demo)' })
      return
    }
    setSavingPrefs(true)
    const res = await updateNotificationPreferences({
      email_notifications: nextEmail,
      course_reminders: nextReminders,
    })
    setSavingPrefs(false)
    if (!res.ok) {
      toast({ title: 'Tercih Kaydedilemedi', description: res.error, variant: 'destructive' })
      return
    }
    toast({ title: 'Bildirim Tercihleri Kaydedildi' })
  }

  const handleDeletion = async () => {
    if (isDemo) {
      setDeleteOpen(false)
      setRequestedAt(new Date().toISOString())
      toast({ title: 'Demo Modu', description: 'KVKK silme talebi simüle edildi.' })
      return
    }
    setDeleting(true)
    const res = await requestAccountDeletion()
    setDeleting(false)
    setDeleteOpen(false)
    if (!res.ok) {
      toast({ title: 'Talep Gönderilemedi', description: res.error, variant: 'destructive' })
      return
    }
    setRequestedAt(new Date().toISOString())
    toast({ title: 'Hesap Silme Talebi Alındı', description: res.message })
  }

  return (
    <div className="space-y-8">
      {/* Password Update */}
      <form
        onSubmit={handlePasswordChange}
        className="p-6 sm:p-8 rounded-3xl border border-border/80 bg-card shadow-sm space-y-5"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-royal-50 dark:bg-royal-950 text-royal-600 dark:text-royal-400 flex items-center justify-center">
            <KeyRound className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display font-bold text-lg text-foreground">Şifre Değiştir</h2>
            <p className="text-xs text-muted-foreground">
              Hesap güvenliğiniz için güçlü bir şifre belirleyin.
            </p>
          </div>
        </div>

        {pwError && <p className="text-xs text-destructive font-medium">{pwError}</p>}

        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="settings-new-pw">Yeni Şifre</Label>
            <Input
              id="settings-new-pw"
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="En az 8 karakter, 1 büyük harf, 1 rakam"
              className="rounded-xl"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="settings-confirm-pw">Yeni Şifre (Tekrar)</Label>
            <Input
              id="settings-confirm-pw"
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Şifrenizi tekrar girin"
              className="rounded-xl"
            />
          </div>
        </div>

        <Button
          type="submit"
          isLoading={pwLoading}
          className="bg-royal-600 hover:bg-royal-700 text-white rounded-xl font-bold"
        >
          Şifreyi Güncelle
        </Button>
      </form>

      {/* Notification Preferences */}
      <div className="p-6 sm:p-8 rounded-3xl border border-border/80 bg-card shadow-sm space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gold-50 dark:bg-gold-950 text-gold-600 dark:text-gold-400 flex items-center justify-center">
            <Bell className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display font-bold text-lg text-foreground">Bildirim Tercihleri</h2>
            <p className="text-xs text-muted-foreground">
              Hangi durumlarda bilgilendirilmek istediğinizi seçin.
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between gap-4 p-4 rounded-2xl bg-muted/40">
            <div>
              <Label htmlFor="pref-email" className="font-semibold text-sm cursor-pointer">
                E-posta Bildirimleri
              </Label>
              <p className="text-xs text-muted-foreground">
                Yeni duyuru, kurs kayıt onayı ve sertifika bildirimleri.
              </p>
            </div>
            <Switch
              id="pref-email"
              disabled={savingPrefs}
              checked={emailNotifications}
              onCheckedChange={(v) => void handleSavePrefs(v, courseReminders)}
            />
          </div>

          <div className="flex items-center justify-between gap-4 p-4 rounded-2xl bg-muted/40">
            <div>
              <Label htmlFor="pref-remind" className="font-semibold text-sm cursor-pointer">
                Haftalık Çalışma Hatırlatıcıları
              </Label>
              <p className="text-xs text-muted-foreground">
                Ders tamamlama hedefinizi korumanız için hatırlatmalar.
              </p>
            </div>
            <Switch
              id="pref-remind"
              disabled={savingPrefs}
              checked={courseReminders}
              onCheckedChange={(v) => void handleSavePrefs(emailNotifications, v)}
            />
          </div>
        </div>
      </div>

      {/* KVKK Account Deletion */}
      <div className="p-6 sm:p-8 rounded-3xl border border-destructive/30 bg-destructive/5 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-destructive/10 text-destructive flex items-center justify-center">
            <Trash2 className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display font-bold text-lg text-foreground">
              KVKK Hesap & Veri Silme Talebi
            </h2>
            <p className="text-xs text-muted-foreground">
              6698 sayılı KVKK kapsamında tüm kişisel verilerinizin silinmesini talep edebilirsiniz.
            </p>
          </div>
        </div>

        {requestedAt ? (
          <div className="p-4 rounded-2xl bg-card border border-border flex items-center gap-3 text-xs sm:text-sm text-foreground">
            <CheckCircle2 className="h-5 w-5 text-green-600 shrink-0" />
            <span>
              Hesap silme talebiniz <strong>{formatDate(requestedAt)}</strong> tarihinde kaydedildi.
              En geç 30 gün içinde yönetici tarafından işleme alınacaktır.
            </span>
          </div>
        ) : (
          <Button
            type="button"
            variant="destructive"
            onClick={() => setDeleteOpen(true)}
            className="rounded-xl font-bold"
          >
            <Trash2 className="h-4 w-4 mr-1.5" /> Hesap Silme Talebi Oluştur
          </Button>
        )}
      </div>

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Hesabınızı Silmek İstediğinize Emin misiniz?"
        description="Bu işlem KVKK kapsamında hesap silme talebinizi kaydeder. Yönetici onayının ardından tüm kurs ilerlemeniz, sınav sonuçlarınız ve kişisel verileriniz kalıcı olarak silinir."
        confirmLabel="Evet, Silme Talebi Oluştur"
        destructive
        loading={deleting}
        onConfirm={handleDeletion}
      />
    </div>
  )
}
