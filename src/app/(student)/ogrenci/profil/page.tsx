import { requireStudent } from '@/lib/auth'
import { ProfileFormClient } from '@/features/learning/profile-form-client'

export default async function StudentProfilePage() {
  const session = await requireStudent('/ogrenci/profil')

  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-foreground">
          Profilim
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Kişisel bilgilerinizi, dil seviyenizi ve öğrenme hedeflerinizi güncelleyin.
        </p>
      </div>

      <ProfileFormClient profile={session.profile} isDemo={Boolean(session.isDemo)} />
    </div>
  )
}
