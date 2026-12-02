'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { CheckCircle2, XCircle, Eye, Trash2, FileText, Mail, Phone } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { updateApplicationStatus } from '@/features/public/actions'
import { deleteApplication } from '@/features/admin/content-actions'
import { formatDate } from '@/lib/utils'
import { toast } from '@/hooks/use-toast'
import type { AdminApplicationRow } from '@/services/admin'

const STATUS_META: Record<
  AdminApplicationRow['status'],
  { label: string; variant: 'gold' | 'royal' | 'success' | 'destructive' }
> = {
  pending: { label: 'Bekliyor', variant: 'gold' },
  reviewed: { label: 'İncelendi', variant: 'royal' },
  accepted: { label: 'Onaylandı', variant: 'success' },
  rejected: { label: 'Reddedildi', variant: 'destructive' },
}

export function ApplicationsClient({
  initialApps,
  isDemo,
}: {
  initialApps: AdminApplicationRow[]
  isDemo: boolean
}) {
  const router = useRouter()
  const [apps, setApps] = React.useState(initialApps)
  const [filter, setFilter] = React.useState<'all' | AdminApplicationRow['status']>('all')
  const [notesMap, setNotesMap] = React.useState<Record<string, string>>(
    Object.fromEntries(initialApps.map((a) => [a.id, a.admin_notes ?? '']))
  )
  const [busyId, setBusyId] = React.useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = React.useState<AdminApplicationRow | null>(null)
  const [deleting, setDeleting] = React.useState(false)

  const visible = filter === 'all' ? apps : apps.filter((a) => a.status === filter)

  const handleStatus = async (id: string, status: 'reviewed' | 'accepted' | 'rejected') => {
    const notes = notesMap[id] ?? ''
    if (isDemo) {
      setApps((prev) => prev.map((a) => (a.id === id ? { ...a, status, admin_notes: notes || null } : a)))
      toast({ title: `Durum: ${STATUS_META[status].label} (Demo)` })
      return
    }
    setBusyId(id)
    const res = await updateApplicationStatus(id, status, notes)
    setBusyId(null)
    if (!res.ok) {
      toast({ title: 'Güncellenemedi', description: res.error, variant: 'destructive' })
      return
    }
    setApps((prev) => prev.map((a) => (a.id === id ? { ...a, status, admin_notes: notes || null } : a)))
    toast({ title: `Başvuru Durumu: ${STATUS_META[status].label}` })
    router.refresh()
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    if (isDemo) {
      setApps((prev) => prev.filter((a) => a.id !== deleteTarget.id))
      setDeleteTarget(null)
      toast({ title: 'Başvuru Silindi (Demo)' })
      return
    }
    setDeleting(true)
    const res = await deleteApplication(deleteTarget.id)
    setDeleting(false)
    setDeleteTarget(null)
    if (!res.ok) {
      toast({ title: 'Silinemedi', description: res.error, variant: 'destructive' })
      return
    }
    setApps((prev) => prev.filter((a) => a.id !== deleteTarget.id))
    toast({ title: 'Başvuru Silindi' })
    router.refresh()
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-foreground">
          Kurs Başvuruları & İletişim Talepleri
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Ziyaretçilerden gelen kurs başvurularını inceleyin, not ekleyin ve onaylayın.
        </p>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {(['all', 'pending', 'reviewed', 'accepted', 'rejected'] as const).map((st) => {
          const count = st === 'all' ? apps.length : apps.filter((a) => a.status === st).length
          const label = st === 'all' ? 'Tümü' : STATUS_META[st].label
          return (
            <button
              key={st}
              type="button"
              onClick={() => setFilter(st)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors ${
                filter === st ? 'bg-royal-600 text-white' : 'bg-muted text-muted-foreground hover:text-foreground'
              }`}
            >
              {label} ({count})
            </button>
          )
        })}
      </div>

      {visible.length === 0 ? (
        <div className="p-12 rounded-3xl border border-border/70 bg-card text-center space-y-3">
          <FileText className="h-9 w-9 text-muted-foreground mx-auto" />
          <p className="text-sm text-muted-foreground">Bu kategoride başvuru bulunmuyor.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {visible.map((app) => {
            const meta = STATUS_META[app.status]
            return (
              <div
                key={app.id}
                className="p-6 rounded-3xl border border-border/80 bg-card shadow-sm space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-display font-bold text-lg text-foreground">
                        {app.full_name}
                      </h2>
                      <Badge variant={meta.variant}>{meta.label}</Badge>
                      {app.english_level && app.english_level !== 'unknown' && (
                        <Badge variant="outline">Seviye: {app.english_level}</Badge>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                      <a href={`mailto:${app.email}`} className="inline-flex items-center gap-1 hover:text-royal-600">
                        <Mail className="h-3.5 w-3.5" /> {app.email}
                      </a>
                      {app.phone && (
                        <a href={`tel:${app.phone}`} className="inline-flex items-center gap-1 hover:text-royal-600">
                          <Phone className="h-3.5 w-3.5" /> {app.phone}
                        </a>
                      )}
                      <span>{formatDate(app.created_at)}</span>
                    </div>
                    <p className="text-xs font-semibold text-royal-600 dark:text-royal-400 pt-1">
                      İlgilendiği Kurs: {app.interested_course || 'Genel Bilgi'}
                    </p>
                  </div>

                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    aria-label="Başvuruyu sil"
                    onClick={() => setDeleteTarget(app)}
                    className="h-8 w-8 text-muted-foreground hover:text-destructive shrink-0"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>

                {app.message && (
                  <p className="text-sm text-foreground/90 bg-muted/40 p-4 rounded-2xl leading-relaxed">
                    {app.message}
                  </p>
                )}

                <div className="space-y-2">
                  <Textarea
                    rows={2}
                    value={notesMap[app.id] ?? ''}
                    onChange={(e) => setNotesMap((prev) => ({ ...prev, [app.id]: e.target.value }))}
                    placeholder="Yönetici notu (sadece yöneticiler görür)..."
                    className="rounded-xl text-xs"
                  />
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={busyId === app.id}
                    onClick={() => void handleStatus(app.id, 'reviewed')}
                    className="rounded-xl"
                  >
                    <Eye className="h-3.5 w-3.5 mr-1" /> İncelendi
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    disabled={busyId === app.id}
                    onClick={() => void handleStatus(app.id, 'accepted')}
                    className="bg-green-600 hover:bg-green-700 text-white rounded-xl font-bold"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 mr-1" /> Onayla
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="destructive"
                    disabled={busyId === app.id}
                    onClick={() => void handleStatus(app.id, 'rejected')}
                    className="rounded-xl"
                  >
                    <XCircle className="h-3.5 w-3.5 mr-1" /> Reddet
                  </Button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title="Başvuruyu Sil?"
        description={`${deleteTarget?.full_name} adlı kişinin başvurusu kalıcı olarak silinecektir.`}
        confirmLabel="Sil"
        destructive
        loading={deleting}
        onConfirm={handleDelete}
      />
    </div>
  )
}
