'use client'

import * as React from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  LayoutDashboard,
  BookOpen,
  TrendingUp,
  HelpCircle,
  ClipboardCheck,
  Award,
  Bell,
  User,
  Settings,
  LogOut,
  GraduationCap,
  Menu,
  X,
  ShieldCheck,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { createClient } from '@/lib/supabase/client'
import { isSupabaseConfigured } from '@/lib/env'
import { toast } from '@/hooks/use-toast'
import type { UserRole } from '@/types'

const studentNavItems = [
  { href: '/ogrenci/panel', label: 'Ana Panel', icon: LayoutDashboard, match: ['/ogrenci/panel'] },
  {
    href: '/ogrenci/kurslarim',
    label: 'Kurslarım',
    icon: BookOpen,
    match: ['/ogrenci/kurslarim', '/ogrenci/kurs', '/ogrenci/ders'],
  },
  { href: '/ogrenci/ilerlemem', label: 'İlerlemem', icon: TrendingUp, match: ['/ogrenci/ilerlemem'] },
  {
    href: '/ogrenci/testlerim',
    label: 'Testlerim',
    icon: HelpCircle,
    match: ['/ogrenci/testlerim', '/ogrenci/test'],
  },
  {
    href: '/ogrenci/sonuclarim',
    label: 'Sonuçlarım',
    icon: ClipboardCheck,
    match: ['/ogrenci/sonuclarim'],
  },
  {
    href: '/ogrenci/sertifikalarim',
    label: 'Sertifikalarım',
    icon: Award,
    match: ['/ogrenci/sertifikalarim'],
  },
  {
    href: '/ogrenci/bildirimler',
    label: 'Bildirimler',
    icon: Bell,
    match: ['/ogrenci/bildirimler'],
  },
  { href: '/ogrenci/profil', label: 'Profilim', icon: User, match: ['/ogrenci/profil'] },
  { href: '/ogrenci/ayarlar', label: 'Ayarlar', icon: Settings, match: ['/ogrenci/ayarlar'] },
]

interface StudentSidebarProps {
  role?: UserRole
}

export function StudentSidebar({ role = 'student' }: StudentSidebarProps) {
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
      toast({ title: 'Çıkış Yapıldı', description: 'Tekrar görüşmek üzere!' })
      router.push('/')
      router.refresh()
    } catch {
      toast({ title: 'Çıkış yapılamadı', variant: 'destructive' })
    } finally {
      setSigningOut(false)
    }
  }

  const isStaff = role === 'admin' || role === 'teacher'

  return (
    <>
      {/* Mobile Sidebar FAB */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="lg:hidden fixed bottom-5 right-5 z-50 h-14 w-14 rounded-full bg-royal-600 text-white shadow-2xl flex items-center justify-center hover:bg-royal-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal-400"
        aria-label={isOpen ? 'Menüyü kapat' : 'Menüyü aç'}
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
          'fixed lg:sticky top-0 left-0 z-40 h-screen w-64 bg-card border-r border-border flex flex-col transition-transform duration-300',
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        {/* Brand */}
        <div className="p-6 border-b border-border/60">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="h-10 w-10 rounded-xl bg-royal-600 text-white flex items-center justify-center shadow-md">
              <GraduationCap className="h-6 w-6" />
            </div>
            <div>
              <span className="font-display font-bold text-base text-foreground block leading-tight">
                Cenk Uluşık
              </span>
              <span className="text-[11px] font-semibold text-gold-600 dark:text-gold-400 uppercase tracking-wider">
                Öğrenci Portalı
              </span>
            </div>
          </Link>
        </div>

        {/* Navigation Links */}
        <nav aria-label="Öğrenci menüsü" className="flex-1 overflow-y-auto p-4 space-y-1">
          {studentNavItems.map((item) => {
            const isActive = item.match.some(
              (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
            )
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200',
                  isActive
                    ? 'bg-royal-600 text-white shadow-sm font-semibold'
                    : 'text-foreground/75 hover:bg-muted hover:text-foreground'
                )}
              >
                <item.icon className={cn('h-4 w-4', isActive ? 'text-white' : 'text-muted-foreground')} />
                <span>{item.label}</span>
              </Link>
            )
          })}

          {isStaff && (
            <div className="pt-4 mt-4 border-t border-border/60">
              <Link
                href="/admin/panel"
                className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-gold-700 dark:text-gold-400 bg-gold-50 dark:bg-gold-950/60 hover:opacity-90 transition-opacity"
              >
                <ShieldCheck className="h-4 w-4" />
                <span>Yönetici Paneline Geç</span>
              </Link>
            </div>
          )}
        </nav>

        {/* Bottom Actions */}
        <div className="p-4 border-t border-border/60 space-y-1.5">
          <Link
            href="/"
            className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            ← Siteye Dön
          </Link>
          <button
            type="button"
            disabled={signingOut}
            onClick={handleSignOut}
            className="flex items-center gap-3 w-full px-3.5 py-2.5 rounded-xl text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors disabled:opacity-50"
          >
            <LogOut className="h-4 w-4" />
            <span>{signingOut ? 'Çıkış yapılıyor...' : 'Çıkış Yap'}</span>
          </button>
        </div>
      </aside>
    </>
  )
}
