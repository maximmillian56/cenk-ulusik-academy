'use client'

import * as React from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  ArrowLeft,
  Plus,
  Trash2,
  Shield,
  Ban,
  CheckCircle2,
  Award,
  ClipboardCheck,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import {
  assignRole,
  deleteUserAccount,
  enrollStudent,
  removeEnrollment,
  setEnrollmentStatus,
  setStudentStatus,
} from '@/features/admin/course-actions'
import { calculateProgress, formatDate } from '@/lib/utils'
import { toast } from '@/hooks/use-toast'
import type { UserRole } from '@/types'

interface StudentDetailData {
  profile: {
    id: string
    email: string
    full_name: string | null
    phone: string | null
    bio: string | null
    english_level: string | null
    status: 'active' | 'suspended'
    created_at: string
    deletion_requested_at: string | null
  }
  enrollments: {
    id: string
    status: string
    enrolled_at: string
    course_id: string
    course: { title: string } | null
    completed_lessons: number
    total_lessons: number
  }[]
  attempts: {
    id: string
    score: number | null
    passed: boolean | null
    status: string
    completed_at: string | null
    quiz: { title: string } | null
  }[]
  certificates: {
    id: string
    verification_id: string
    issued_at: string
    course: { title: string } | null
  }[]
  roles: string[]
}

interface StudentDetailClientProps {
  detail: StudentDetailData
  courseOptions: { id: string; title: string; status: string }[]
  actorRole: UserRole
  isSelf: boolean
  isDemo: boolean
}

export function StudentDetailClient({
  detail,
  courseOptions,
  actorRole,
  isSelf,
  isDemo,
}: StudentDetailClientProps) {
  const router = useRouter()
  const [selectedCourse, setSelectedCourse] = React.useState(courseOptions[0]?.id ?? '')
  const [enrolling, setEnrolling] = React.useState(false)
  const [statusLoading, setStatusLoading] = React.useState(false)
  const [roleValue, setRoleValue] = React.useState(detail.roles[0] ?? 'student')
  const [roleLoading, setRoleLoading] = React.useState(false)
  const [deleteOpen, setDeleteOpen] = React.useState(false)
  const [deleting, setDeleting] = React.useState(false)

  const handleEnroll = async () => {
    if (!selectedCourse) return
    if (isDemo) {
      toast({ title: 'Demo Modu', description: 'Öğrenci kursa kaydedildi (simülasyon).' })
      return
    }
    setEnrolling(true)
    const res = await enrollStudent({ student_id: detail.profile.id, course_id: selectedCourse })
    setEnrolling(false)
    if (!res.ok) {
      toast({ title: 'Kayıt Yapılamadı', description: res.error, variant: 'destructive' })
      return
    }
    toast({ title: 'Başarılı', description: res.message })
    router.refresh()
  }

  const handleEnrollmentStatus = async (enrollmentId: string, status: 'active' | 'suspended' | 'completed') => {
    if (isDemo) {
      toast({ title: 'Demo Modu', description: `Durum ${status} olarak güncellendi.` })
      return
    }
    const res = await setEnrollmentStatus(enrollmentId, status)
    if (!res.ok) {
      toast({ title: 'Güncellenemedi', description: res.error, variant: 'destructive' })
      return
    }
    toast({ title: 'Kayıt Durumu Güncellendi' })
    router.refresh()
  }

  const handleRemoveEnrollment = async (enrollmentId: string) => {
    if (isDemo) {
      toast({ title: 'Demo Modu', description: 'Kayıt kaldırıldı.' })
      return
    }
    const res = await removeEnrollment(enrollmentId)
    if (!res.ok) {
      toast({ title: 'Kaldırılamadı', description: res.error, variant: 'destructive' })
      return
    }
    toast({ title: 'Öğrenci Kurstan Çıkarıldı' })
    router.refresh()
  }

  const handleToggleStudentStatus = async () => {
    const next = detail.profile.status === 'active' ? 'suspended' : 'active'
    if (isDemo) {
      toast({ title: 'Demo Modu', description: `Hesap durumu: ${next}` })
      return
    }
    setStatusLoading(true)
    const res = await setStudentStatus(detail.profile.id, next)
    setStatusLoading(false)
    if (!res.ok) {
      toast({ title: 'İşlem Başarısız', description: res.error, variant: 'destructive' })
      return
    }
    toast({ title: res.message || 'Güncellendi' })
    router.refresh()
  }

  const handleRoleUpdate = async () => {
    if (isDemo) {
      toast({ title: 'Demo Modu', description: `Rol ${roleValue} olarak güncellendi.` })
      return
    }
    setRoleLoading(true)
    const res = await assignRole(detail.profile.id, roleValue)
    setRoleLoading(false)
    if (!res.ok) {
      toast({ title: 'Rol Güncellenemedi', description: res.error, variant: 'destructive' })
      return
    }
    toast({ title: 'Rol Güncellendi' })
    router.refresh()
  }

  const handleDeleteAccount = async () => {
    if (isDemo) {
      setDeleteOpen(false)
      toast({ title: 'Demo Modu', description: 'KVKK hesap silme simüle edildi.' })
      return
    }
    setDeleting(true)
    const res = await deleteUserAccount(detail.profile.id)
    setDeleting(false)
    setDeleteOpen(false)
    if (!res.ok) {
      toast({ title: 'Hesap Silinemedi', description: res.error, variant: 'destructive' })
      return
    }
    toast({ title: 'Hesap Silindi', description: res.message })
    router.push('/admin/ogrenciler')
    router.refresh()
  }

  return (
    <div className="space-y-8">
      <Link
        href="/admin/ogrenciler"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-royal-600"
      >
        <ArrowLeft className="h-4 w-4" /> Öğrenci Listesine Dön
      </Link>

      {/* Header Profile Card */}
      <div className="p-6 sm:p-8 rounded-3xl border border-border/80 bg-card shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-foreground">
              {detail.profile.full_name || 'İsimsiz Kullanıcı'}
            </h1>
            <Badge variant={detail.profile.status === 'active' ? 'success' : 'destructive'}>
              {detail.profile.status === 'active' ? 'Aktif' : 'Askıda'}
            </Badge>
            {detail.profile.english_level && (
              <Badge variant="gold">CEFR {detail.profile.english_level}</Badge>
            )}
          </div>
          <p className="text-sm text-muted-foreground">
            {detail.profile.email} {detail.profile.phone ? `• ${detail.profile.phone}` : ''}
          </p>
          {detail.profile.bio && (
            <p className="text-xs text-muted-foreground max-w-xl">{detail.profile.bio}</p>
          )}
          <p className="text-xs text-muted-foreground">
            Üyelik: {formatDate(detail.profile.created_at)}
            {detail.profile.deletion_requested_at && (
              <span className="text-destructive font-bold ml-3">
                • KVKK Silme Talebi: {formatDate(detail.profile.deletion_requested_at)}
              </span>
            )}
          </p>
        </div>

        {!isSelf && (
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Button
              type="button"
              variant="outline"
              isLoading={statusLoading}
              onClick={handleToggleStudentStatus}
              className="rounded-xl"
            >
              {detail.profile.status === 'active' ? (
                <>
                  <Ban className="h-4 w-4 mr-1.5" /> Askıya Al
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4 mr-1.5" /> Yeniden Etkinleştir
                </>
              )}
            </Button>

            {actorRole === 'admin' && (
              <Button
                type="button"
                variant="destructive"
                onClick={() => setDeleteOpen(true)}
                className="rounded-xl"
              >
                <Trash2 className="h-4 w-4 mr-1.5" /> Hesabı Sil (KVKK)
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Role Management (Admin Only) */}
      {actorRole === 'admin' && !isSelf && (
        <div className="p-6 rounded-3xl border border-border/80 bg-card shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Shield className="h-5 w-5 text-royal-600 shrink-0" />
            <div>
              <h2 className="font-display font-bold text-base text-foreground">Kullanıcı Rolü</h2>
              <p className="text-xs text-muted-foreground">Yalnızca yöneticiler rol atayabilir.</p>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <select
              aria-label="Kullanıcı rolü"
              value={roleValue}
              onChange={(e) => setRoleValue(e.target.value)}
              className="h-10 rounded-xl border border-input bg-background px-3 text-sm"
            >
              <option value="student">Öğrenci (student)</option>
              <option value="teacher">Eğitmen (teacher)</option>
              <option value="admin">Yönetici (admin)</option>
            </select>
            <Button
              type="button"
              isLoading={roleLoading}
              onClick={handleRoleUpdate}
              className="bg-royal-600 hover:bg-royal-700 text-white rounded-xl font-bold"
            >
              Rolü Kaydet
            </Button>
          </div>
        </div>
      )}

      {/* Enrollments Section */}
      <div className="p-6 sm:p-8 rounded-3xl border border-border/80 bg-card shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h2 className="font-display font-bold text-xl text-foreground">Kurs Kayıtları</h2>
          <div className="flex flex-wrap items-center gap-2.5">
            <select
              aria-label="Kurs seç"
              value={selectedCourse}
              onChange={(e) => setSelectedCourse(e.target.value)}
              className="h-10 rounded-xl border border-input bg-background px-3 text-sm max-w-xs"
            >
              {courseOptions.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
            <Button
              type="button"
              isLoading={enrolling}
              disabled={!selectedCourse}
              onClick={handleEnroll}
              className="bg-royal-600 hover:bg-royal-700 text-white rounded-xl font-bold"
            >
              <Plus className="h-4 w-4 mr-1" /> Kursa Kaydet
            </Button>
          </div>
        </div>

        {detail.enrollments.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-6">Kayıtlı kurs bulunmuyor.</p>
        ) : (
          <div className="space-y-3">
            {detail.enrollments.map((enr) => {
              const pct = calculateProgress(enr.completed_lessons, enr.total_lessons)
              return (
                <div
                  key={enr.id}
                  className="p-4 rounded-2xl border border-border/60 bg-muted/20 space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <p className="font-bold text-sm text-foreground">
                        {enr.course?.title || 'Kurs'}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Kayıt: {formatDate(enr.enrolled_at)} • {enr.completed_lessons}/{enr.total_lessons} ders (%{pct})
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        aria-label="Kayıt durumu"
                        value={enr.status}
                        onChange={(e) =>
                          void handleEnrollmentStatus(
                            enr.id,
                            e.target.value as 'active' | 'suspended' | 'completed'
                          )
                        }
                        className="h-8 rounded-lg border border-input bg-background px-2 text-xs"
                      >
                        <option value="active">Aktif</option>
                        <option value="completed">Tamamlandı</option>
                        <option value="suspended">Askıda</option>
                      </select>
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        aria-label="Kurstan çıkar"
                        onClick={() => void handleRemoveEnrollment(enr.id)}
                        className="h-8 w-8 text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  <Progress value={pct} className="h-2" />
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Quiz Attempts & Certificates */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-6 rounded-3xl border border-border/80 bg-card shadow-sm space-y-4">
          <h2 className="font-display font-bold text-lg text-foreground flex items-center gap-2">
            <ClipboardCheck className="h-5 w-5 text-royal-600" /> Son Sınav Denemeleri
          </h2>
          {detail.attempts.length === 0 ? (
            <p className="text-xs text-muted-foreground py-6 text-center">Henüz sınav denemesi yok.</p>
          ) : (
            <div className="space-y-2.5">
              {detail.attempts.map((a) => (
                <div key={a.id} className="p-3.5 rounded-2xl bg-muted/30 flex items-center justify-between gap-2 text-xs">
                  <div>
                    <p className="font-bold text-foreground">{a.quiz?.title || 'Test'}</p>
                    {a.completed_at && (
                      <span className="text-muted-foreground">{formatDate(a.completed_at)}</span>
                    )}
                  </div>
                  <Badge variant={a.passed ? 'success' : 'destructive'}>
                    {a.score !== null ? `%${Math.round(Number(a.score))}` : a.status}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="p-6 rounded-3xl border border-border/80 bg-card shadow-sm space-y-4">
          <h2 className="font-display font-bold text-lg text-foreground flex items-center gap-2">
            <Award className="h-5 w-5 text-gold-500" /> Sertifikalar
          </h2>
          {detail.certificates.length === 0 ? (
            <p className="text-xs text-muted-foreground py-6 text-center">Henüz sertifika kazanılmamış.</p>
          ) : (
            <div className="space-y-2.5">
              {detail.certificates.map((c) => (
                <div key={c.id} className="p-3.5 rounded-2xl bg-muted/30 flex items-center justify-between gap-2 text-xs">
                  <div>
                    <p className="font-bold text-foreground">{c.course?.title || 'Kurs'}</p>
                    <span className="font-mono text-muted-foreground">{c.verification_id}</span>
                  </div>
                  <Button asChild size="sm" variant="outline" className="rounded-xl h-7 text-xs">
                    <Link href={`/sertifika/${c.verification_id}`} target="_blank">
                      Görüntüle
                    </Link>
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Kullanıcı Hesabını Kalıcı Olarak Sil?"
        description="Bu işlem geri alınamaz. Kullanıcının tüm oturum, profil, ilerleme ve kişisel verileri KVKK kapsamında kalıcı olarak silinir."
        confirmLabel="Kalıcı Olarak Sil"
        destructive
        loading={deleting}
        onConfirm={handleDeleteAccount}
      />
    </div>
  )
}
