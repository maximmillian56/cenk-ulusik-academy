import { requireStudent } from '@/lib/auth'
import { SettingsClient } from '@/features/learning/settings-client'

export default async function StudentSettingsPage() {
  const session = await requireStudent('/ogrenci/ayarlar')

  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-foreground">
          Hesap Ayarları
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Şifre güvenliği, bildirim tercihleri ve KVKK veri haklarınızı yönetin.
        </p>
      </div>

      <SettingsClient
        initialPrefs={session.profile.notification_preferences}
        deletionRequestedAt={session.profile.deletion_requested_at}
        isDemo={Boolean(session.isDemo)}
      />
    </div>
  )
}
