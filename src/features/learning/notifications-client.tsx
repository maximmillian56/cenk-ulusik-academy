'use client'

import * as React from 'react'
import Link from 'next/link'
import {
  Bell,
  CheckCircle2,
  Info,
  AlertTriangle,
  AlertCircle,
  CheckCheck,
  Trash2,
  ExternalLink,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  deleteNotification,
  markAllNotificationsRead,
  markNotificationRead,
} from '@/features/learning/actions'
import { formatRelativeTime } from '@/lib/utils'
import { toast } from '@/hooks/use-toast'
import type { NotificationRow } from '@/types/models'

interface NotificationsClientProps {
  initialItems: NotificationRow[]
  isDemo: boolean
}

export function NotificationsClient({ initialItems, isDemo }: NotificationsClientProps) {
  const [items, setItems] = React.useState(initialItems)
  const [onlyUnread, setOnlyUnread] = React.useState(false)
  const [markingAll, setMarkingAll] = React.useState(false)

  const unreadCount = items.filter((n) => !n.is_read).length
  const visible = onlyUnread ? items.filter((n) => !n.is_read) : items

  const handleMarkRead = async (id: string) => {
    if (!isDemo) {
      const res = await markNotificationRead(id)
      if (!res.ok) {
        toast({ title: 'İşlem Başarısız', description: res.error, variant: 'destructive' })
        return
      }
    }
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)))
  }

  const handleMarkAll = async () => {
    setMarkingAll(true)
    if (!isDemo) {
      const res = await markAllNotificationsRead()
      if (!res.ok) {
        setMarkingAll(false)
        toast({ title: 'İşlem Başarısız', description: res.error, variant: 'destructive' })
        return
      }
    }
    setItems((prev) => prev.map((n) => ({ ...n, is_read: true })))
    setMarkingAll(false)
    toast({ title: 'Tüm Bildirimler Okundu' })
  }

  const handleDelete = async (id: string) => {
    if (!isDemo) {
      const res = await deleteNotification(id)
      if (!res.ok) {
        toast({ title: 'Silinemedi', description: res.error, variant: 'destructive' })
        return
      }
    }
    setItems((prev) => prev.filter((n) => n.id !== id))
    toast({ title: 'Bildirim silindi' })
  }

  const typeIcon = (type: NotificationRow['type']) => {
    switch (type) {
      case 'success':
        return <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400" />
      case 'warning':
        return <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400" />
      case 'error':
        return <AlertCircle className="h-5 w-5 text-destructive" />
      default:
        return <Info className="h-5 w-5 text-royal-600 dark:text-royal-400" />
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setOnlyUnread(false)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors ${
              !onlyUnread ? 'bg-royal-600 text-white' : 'bg-muted text-muted-foreground'
            }`}
          >
            Tümü ({items.length})
          </button>
          <button
            type="button"
            onClick={() => setOnlyUnread(true)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors ${
              onlyUnread ? 'bg-royal-600 text-white' : 'bg-muted text-muted-foreground'
            }`}
          >
            Okunmamış ({unreadCount})
          </button>
        </div>

        {unreadCount > 0 && (
          <Button
            type="button"
            size="sm"
            variant="outline"
            isLoading={markingAll}
            onClick={handleMarkAll}
            className="rounded-xl"
          >
            <CheckCheck className="h-4 w-4 mr-1.5" /> Tümünü Okundu İşaretle
          </Button>
        )}
      </div>

      {visible.length === 0 ? (
        <div className="p-12 rounded-3xl border border-border/70 bg-card text-center space-y-3">
          <Bell className="h-10 w-10 text-muted-foreground mx-auto" />
          <h2 className="font-display font-bold text-lg text-foreground">
            {onlyUnread ? 'Okunmamış Bildiriminiz Yok' : 'Henüz Bildiriminiz Yok'}
          </h2>
          <p className="text-sm text-muted-foreground">
            Yeni dersler, duyurular ve sınav güncellemeleri burada görüntülenecektir.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {visible.map((n) => (
            <div
              key={n.id}
              className={`p-5 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                n.is_read
                  ? 'border-border/60 bg-card/70'
                  : 'border-royal-500/40 bg-royal-50/40 dark:bg-royal-950/30 shadow-sm'
              }`}
            >
              <div className="flex items-start gap-3.5">
                <div className="mt-0.5 shrink-0">{typeIcon(n.type)}</div>
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-display font-bold text-sm sm:text-base text-foreground">
                      {n.title}
                    </h2>
                    {!n.is_read && <Badge variant="royal">Yeni</Badge>}
                  </div>
                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                    {n.message}
                  </p>
                  <span className="text-[11px] text-muted-foreground block">
                    {formatRelativeTime(n.created_at)}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {n.link && (
                  <Button asChild size="sm" variant="outline" className="rounded-xl text-xs">
                    <Link href={n.link} onClick={() => !n.is_read && void handleMarkRead(n.id)}>
                      <ExternalLink className="h-3.5 w-3.5 mr-1" /> Git
                    </Link>
                  </Button>
                )}
                {!n.is_read && (
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => void handleMarkRead(n.id)}
                    className="rounded-xl text-xs"
                  >
                    Okundu
                  </Button>
                )}
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  aria-label="Bildirimi sil"
                  onClick={() => void handleDelete(n.id)}
                  className="h-8 w-8 text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
