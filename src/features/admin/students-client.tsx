'use client'

import * as React from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Search, UserPlus, Eye, Users } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { inviteStudent } from '@/features/admin/course-actions'
import { CEFR } from '@/lib/validation'
import { formatDate } from '@/lib/utils'
import { toast } from '@/hooks/use-toast'

export interface StudentListItem {
  id: string
  email: string
  full_name: string | null
  english_level: string | null
  status: string
  created_at: string
  deletion_requested_at: string | null
  roles: string[]
  enrollment_count: number
}

interface StudentsClientProps {
  initialRows: StudentListItem[]
  isDemo: boolean
}

export function StudentsClient({ initialRows, isDemo }: StudentsClientProps) {
  const router = useRouter()
  const [rows, setRows] = React.useState(initialRows)
  const [query, setQuery] = React.useState('')
  const [levelFilter, setLevelFilter] = React.useState('Tümü')
  const [statusFilter, setStatusFilter] = React.useState('Tümü')
  const [inviteOpen, setInviteOpen] = React.useState(false)
  const [inviteName, setInviteName] = React.useState('')
  const [inviteEmail, setInviteEmail] = React.useState('')
  const [inviteLevel, setInviteLevel] = React.useState('')
  const [inviting, setInviting] = React.useState(false)

  const filtered = React.useMemo(() => {
    const q = query.trim().toLocaleLowerCase('tr')
    return rows.filter((s) => {
      const matchQ =
        !q ||
        (s.full_name ?? '').toLocaleLowerCase('tr').includes(q) ||
        s.email.toLocaleLowerCase('tr').includes(q)
      const matchL = levelFilter === 'Tümü' || s.english_level === levelFilter
      const matchS = statusFilter === 'Tümü' || s.status === statusFilter
      return matchQ && matchL && matchS
    })
  }, [rows, query, levelFilter, statusFilter])

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault()
    if (isDemo) {
      const fake: StudentListItem = {
        id: `demo-stu-${Date.now()}`,
        full_name: inviteName,
        email: inviteEmail,
        english_level: inviteLevel || null,
        status: 'active',
        created_at: new Date().toISOString(),
        deletion_requested_at: null,
        roles: ['student'],
        enrollment_count: 0,
      }
      setRows((prev) => [fake, ...prev])
      setInviteOpen(false)
      setInviteName('')
      setInviteEmail('')
      setInviteLevel('')
      toast({ title: 'Demo Öğrenci Eklendi' })
      return
    }
    setInviting(true)
    const res = await inviteStudent({
      full_name: inviteName,
      email: inviteEmail,
      english_level: inviteLevel ? inviteLevel : null,
    })
    setInviting(false)
    if (!res.ok) {
      toast({ title: 'Davet Gönderilemedi', description: res.error, variant: 'destructive' })
      return
    }
    setInviteOpen(false)
    setInviteName('')
    setInviteEmail('')
    setInviteLevel('')
    toast({ title: 'Davet Gönderildi', description: res.message })
    router.refresh()
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-foreground">
            Öğrenci Yönetimi
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Toplam {rows.length} kayıtlı kullanıcıyı filtreleyin, kurs atayın veya yetkilerini yönetin.
          </p>
        </div>
        <Button
          type="button"
          onClick={() => setInviteOpen(true)}
          className="bg-royal-600 hover:bg-royal-700 text-white rounded-xl font-bold shrink-0"
        >
          <UserPlus className="h-4 w-4 mr-1.5" /> Öğrenci Davet Et
        </Button>
      </div>

      {/* Filters */}
      <div className="p-4 rounded-2xl border border-border/80 bg-card flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="İsim veya e-posta ile ara..."
            className="pl-10 rounded-xl"
          />
        </div>
        <select
          aria-label="Seviye filtresi"
          value={levelFilter}
          onChange={(e) => setLevelFilter(e.target.value)}
          className="h-10 rounded-xl border border-input bg-background px-3 text-sm"
        >
          <option value="Tümü">Tüm Seviyeler</option>
          {CEFR.map((l) => (
            <option key={l} value={l}>
              {l}
            </option>
          ))}
        </select>
        <select
          aria-label="Durum filtresi"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-10 rounded-xl border border-input bg-background px-3 text-sm"
        >
          <option value="Tümü">Tüm Durumlar</option>
          <option value="active">Aktif</option>
          <option value="suspended">Askıya Alındı</option>
        </select>
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <div className="p-12 rounded-3xl border border-border/70 bg-card text-center space-y-3">
          <Users className="h-9 w-9 text-muted-foreground mx-auto" />
          <p className="text-sm text-muted-foreground">Kriterlere uyan öğrenci bulunamadı.</p>
        </div>
      ) : (
        <div className="rounded-3xl border border-border/80 bg-card overflow-x-auto shadow-sm">
          <table className="w-full text-sm text-left">
            <thead className="bg-muted/40 text-xs uppercase text-muted-foreground border-b border-border/60">
              <tr>
                <th className="px-5 py-3.5">Kullanıcı</th>
                <th className="px-5 py-3.5">Seviye</th>
                <th className="px-5 py-3.5">Rol</th>
                <th className="px-5 py-3.5">Kayıtlı Kurs</th>
                <th className="px-5 py-3.5">Durum</th>
                <th className="px-5 py-3.5">Kayıt Tarihi</th>
                <th className="px-5 py-3.5 text-right">İşlem</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {filtered.map((stu) => (
                <tr key={stu.id} className="hover:bg-muted/20 transition-colors">
                  <td className="px-5 py-4">
                    <p className="font-bold text-foreground">{stu.full_name || 'İsimsiz'}</p>
                    <p className="text-xs text-muted-foreground">{stu.email}</p>
                    {stu.deletion_requested_at && (
                      <Badge variant="destructive" className="mt-1 text-[10px]">
                        KVKK Silme Talebi Var
                      </Badge>
                    )}
                  </td>
                  <td className="px-5 py-4">
                    {stu.english_level ? <Badge variant="gold">{stu.english_level}</Badge> : '—'}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex flex-wrap gap-1">
                      {stu.roles.map((r) => (
                        <Badge key={r} variant={r === 'admin' ? 'royal' : 'outline'}>
                          {r}
                        </Badge>
                      ))}
                    </div>
                  </td>
                  <td className="px-5 py-4 font-semibold">{stu.enrollment_count}</td>
                  <td className="px-5 py-4">
                    <Badge variant={stu.status === 'active' ? 'success' : 'destructive'}>
                      {stu.status === 'active' ? 'Aktif' : 'Askıda'}
                    </Badge>
                  </td>
                  <td className="px-5 py-4 text-xs text-muted-foreground">
                    {formatDate(stu.created_at)}
                  </td>
                  <td className="px-5 py-4 text-right">
                    <Button asChild size="sm" variant="outline" className="rounded-xl">
                      <Link href={`/admin/ogrenciler/${stu.id}`}>
                        <Eye className="h-3.5 w-3.5 mr-1" /> Detay
                      </Link>
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Invite Student Dialog */}
      <Dialog open={inviteOpen} onOpenChange={setInviteOpen}>
        <DialogContent className="rounded-3xl max-w-md">
          <form onSubmit={handleInvite} className="space-y-4">
            <DialogHeader>
              <DialogTitle className="font-display">Yeni Öğrenci Davet Et</DialogTitle>
              <DialogDescription>
                Öğrencinin e-posta adresine şifre belirleme ve giriş davet bağlantısı gönderilir.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="inv-name">Ad Soyad *</Label>
                <Input
                  id="inv-name"
                  required
                  minLength={2}
                  value={inviteName}
                  onChange={(e) => setInviteName(e.target.value)}
                  className="rounded-xl"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="inv-email">E-posta *</Label>
                <Input
                  id="inv-email"
                  type="email"
                  required
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  className="rounded-xl"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="inv-level">Başlangıç Seviyesi (Opsiyonel)</Label>
                <select
                  id="inv-level"
                  value={inviteLevel}
                  onChange={(e) => setInviteLevel(e.target.value)}
                  className="flex h-10 w-full rounded-xl border border-input bg-background px-3 text-sm"
                >
                  <option value="">Belirtilmedi</option>
                  {CEFR.map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setInviteOpen(false)} className="rounded-xl">
                İptal
              </Button>
              <Button type="submit" isLoading={inviting} className="bg-royal-600 hover:bg-royal-700 text-white rounded-xl font-bold">
                Davet Gönder
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
