'use client'

import * as React from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  LayoutDashboard,
  Users,
  BookOpen,
  Layers,
  Video,
  HelpCircle,
  ListChecks,
  UserCheck,
  FileText,
  Megaphone,
  BookMarked,
  MessageSquare,
  BarChart3,
  Settings,
  LogOut,
  ShieldCheck,
  Menu,
  X,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { createClient } from '@/lib/supabase/client'
import { isSupabaseConfigured } from '@/lib/env'
import { toast } from '@/hooks/use-toast'
import type { UserRole } from '@/types'

const adminNavItems = [
  { href: '/admin/panel', label: 'Genel Bakış', icon: LayoutDashboard, adminOnly: false },
  { href: '/admin/ogrenciler', label: 'Öğrenciler', icon: Users, adminOnly: false },
  { href: '/admin/kurslar', label: 'Kurs Yönetimi', icon: BookOpen, adminOnly: false },
  { href: '/admin/moduller', label: 'Modüller', icon: Layers, adminOnly: false },
  { href: '/admin/dersler', label: 'Dersler', icon: Video, adminOnly: false },
  { href: '/admin/testler', label: 'Testler / Quiz', icon: HelpCircle, adminOnly: false },
  { href: '/admin/sorular', label: 'Soru Bankası', icon: ListChecks, adminOnly: false },
  { href: '/admin/kayitlar', label: 'Kayıt Atamaları', icon: UserCheck, adminOnly: false },
  { href: '/admin/basvurular', label: 'Kurs Başvuruları', icon: FileText, adminOnly: false },
  { href: '/admin/duyurular', label: 'Duyurular', icon: Megaphone, adminOnly: false },
  { href: '/admin/blog', label: 'Blog Yönetimi', icon: BookMarked, adminOnly: false },
  { href: '/admin/yorumlar', label: 'Yorum Onayları', icon: MessageSquare, adminOnly: false },
  { href: '/admin/raporlar', label: 'Raporlar & Analiz', icon: BarChart3, adminOnly: false },
  { href: '/admin/ayarlar', label: 'Akademi Ayarları', icon: Settings, adminOnly: true },
]

interface AdminSidebarProps {
  role?: UserRole
}

export function AdminSidebar({ role = 'admin' }: AdminSidebarProps) {
  const pathname = usePathname()
  const router = useRouter()
  const [isOpen, setIsOpen] = React.useState(false)
  const [signingOut, setSigningOut] = React.useState(false)

  React.useEffect(() => {
    setIsOpen(false)
  }, [pathname])

  React.useEffect(() => {
    if (!isOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isOpen])

  const handleSignOut = async () => {
    setSigningOut(true)
    try {
      if (isSupabaseConfigured()) {
        const supabase = createClient()
        await supabase.auth.signOut()
      }
      toast({ title: 'Yönetici Oturumu Kapatıldı' })
      router.push('/')
      router.refresh()
    } catch {
      toast({ title: 'Çıkış yapılamadı', variant: 'destructive' })
    } finally {
      setSigningOut(false)
    }
  }

  const visibleItems = adminNavItems.filter((item) => !item.adminOnly || role === 'admin')

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="lg:hidden fixed bottom-5 right-5 z-50 h-14 w-14 rounded-full bg-navy-900 text-gold-400 shadow-2xl flex items-center justify-center border border-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400"
        aria-label={isOpen ? 'Admin menüsünü kapat' : 'Admin menüsünü aç'}
        aria-expanded={isOpen}
      >
        {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
      </button>

      {isOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
          onClick={() => setIsOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          'fixed lg:sticky top-0 left-0 z-40 h-screen w-64 bg-[#0B1530] text-slate-200 border-r border-slate-800 flex flex-col transition-transform duration-300',
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        <div className="p-6 border-b border-slate-800">
          <Link href="/admin/panel" className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-royal-600 text-white flex items-center justify-center shadow-lg">
              <ShieldCheck className="h-6 w-6 text-gold-400" />
            </div>
            <div>
              <span className="font-display font-bold text-base text-white block leading-tight">
                Cenk Uluşık
              </span>
              <span className="text-[11px] font-semibold text-gold-400 uppercase tracking-wider">
                Yönetim Konsolu
              </span>
            </div>
          </Link>
        </div>

        <nav aria-label="Yönetici menüsü" className="flex-1 overflow-y-auto p-3.5 space-y-1">
          {visibleItems.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`)
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200',
                  isActive
                    ? 'bg-royal-600 text-white shadow-md font-semibold'
                    : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                )}
              >
                <item.icon className={cn('h-4 w-4', isActive ? 'text-gold-400' : 'text-slate-400')} />
                <span>{item.label}</span>
              </Link>
            )
          })}
        </nav>

        <div className="p-4 border-t border-slate-800 space-y-1.5">
          <Link
            href="/ogrenci/panel"
            className="flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-400 hover:text-gold-400 transition-colors"
          >
            → Öğrenci Görünümü
          </Link>
          <Link
            href="/"
            className="flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-400 hover:text-white transition-colors"
          >
            ← Siteye Dön
          </Link>
          <button
            type="button"
            disabled={signingOut}
            onClick={handleSignOut}
            className="flex items-center gap-3 w-full px-3.5 py-2.5 rounded-xl text-sm font-medium text-rose-400 hover:bg-rose-500/10 transition-colors disabled:opacity-50"
          >
            <LogOut className="h-4 w-4" />
            <span>{signingOut ? 'Çıkış yapılıyor...' : 'Güvenli Çıkış'}</span>
          </button>
        </div>
      </aside>
    </>
  )
}
