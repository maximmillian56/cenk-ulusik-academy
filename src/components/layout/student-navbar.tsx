'use client'

import * as React from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Bell, LogOut, User, Settings, ShieldCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ThemeToggle } from '@/components/layout/theme-toggle'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { createClient } from '@/lib/supabase/client'
import { isSupabaseConfigured } from '@/lib/env'
import { toast } from '@/hooks/use-toast'
import type { UserRole } from '@/types'

interface StudentNavbarProps {
  userName?: string
  userEmail?: string
  role?: UserRole
  unreadCount?: number
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return 'ÖĞ'
  return parts
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('')
}

export function StudentNavbar({
  userName = 'Öğrenci Hesabı',
  userEmail = '',
  role = 'student',
  unreadCount = 0,
}: StudentNavbarProps) {
  const router = useRouter()
  const initials = getInitials(userName)
  const isStaff = role === 'admin' || role === 'teacher'

  const handleSignOut = async () => {
    try {
      if (isSupabaseConfigured()) {
        const supabase = createClient()
        await supabase.auth.signOut()
      }
      toast({ title: 'Çıkış Yapıldı' })
      router.push('/')
      router.refresh()
    } catch {
      toast({ title: 'Çıkış yapılamadı', variant: 'destructive' })
    }
  }

  return (
    <header className="sticky top-0 z-30 h-16 bg-card/90 backdrop-blur-md border-b border-border/80 flex items-center justify-between px-4 sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <span className="text-sm font-semibold text-foreground lg:hidden">Öğrenci Portalı</span>
        <span className="hidden lg:inline-block text-xs font-medium text-muted-foreground">
          Cenk Uluşık English Academy • Öğrenme Portalı
        </span>
      </div>

      <div className="flex items-center gap-3">
        <ThemeToggle />

        <Button
          asChild
          variant="ghost"
          size="icon"
          className="relative h-9 w-9 text-foreground/70 hover:text-foreground"
        >
          <Link
            href="/ogrenci/bildirimler"
            aria-label={
              unreadCount > 0 ? `${unreadCount} okunmamış bildirim` : 'Bildirimler'
            }
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-gold-500 text-navy-900 text-[10px] font-bold flex items-center justify-center">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </Link>
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label="Hesap menüsünü aç"
              className="flex items-center gap-2.5 p-1 pr-2 rounded-full hover:bg-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal-500"
            >
              <Avatar className="h-8 w-8">
                <AvatarFallback className="bg-royal-600 text-white text-xs font-bold">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className="hidden sm:block text-left">
                <p className="text-xs font-bold text-foreground leading-none">{userName}</p>
                {userEmail && (
                  <p className="text-[10px] text-muted-foreground mt-0.5 max-w-[140px] truncate">
                    {userEmail}
                  </p>
                )}
              </div>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>Hesabım</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/ogrenci/profil" className="cursor-pointer">
                <User className="h-4 w-4 mr-2" />
                Profilim
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/ogrenci/ayarlar" className="cursor-pointer">
                <Settings className="h-4 w-4 mr-2" />
                Ayarlar
              </Link>
            </DropdownMenuItem>
            {isStaff && (
              <DropdownMenuItem asChild>
                <Link href="/admin/panel" className="cursor-pointer">
                  <ShieldCheck className="h-4 w-4 mr-2" />
                  Yönetici Paneli
                </Link>
              </DropdownMenuItem>
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={handleSignOut}
              className="text-destructive focus:text-destructive cursor-pointer"
            >
              <LogOut className="h-4 w-4 mr-2" />
              Çıkış Yap
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
