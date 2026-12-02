import { requireAdmin } from '@/lib/auth'
import { getAllSiteSettings } from '@/services/admin'
import { AdminSettingsClient } from '@/features/admin/settings-client'

export default async function AdminSettingsPage() {
  const session = await requireAdmin('/admin/ayarlar')
  const settings = await getAllSiteSettings()

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-foreground">
          Akademi Ayarları
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Eğitmen profili, iletişim kanalları, video sağlayıcı ve platform özelliklerini yapılandırın.
        </p>
      </div>

      <AdminSettingsClient
        initial={settings}
        canEdit={session.role === 'admin'}
        isDemo={Boolean(session.isDemo)}
      />
    </div>
  )
}
