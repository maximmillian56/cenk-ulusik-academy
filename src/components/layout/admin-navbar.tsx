'use client'

import * as React from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { LogOut, Settings, ShieldCheck } from 'lucide-react'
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

interface AdminNavbarProps {
  userName?: string
  role?: UserRole
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return 'CU'
  return parts
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('')
}

export function AdminNavbar({ userName = 'Yönetici', role = 'admin' }: AdminNavbarProps) {
  const router = useRouter()
  const roleLabel = role === 'admin' ? 'Süper Yönetici' : 'Eğitmen'

  const handleSignOut = async () => {
    try {
      if (isSupabaseConfigured()) {
        const supabase = createClient()
        await supabase.auth.signOut()
      }
      toast({ title: 'Oturum Kapatıldı' })
      router.push('/')
      router.refresh()
    } catch {
      toast({ title: 'Çıkış yapılamadı', variant: 'destructive' })
    }
  }

  return (
    <header className="sticky top-0 z-30 h-16 bg-card/90 backdrop-blur-md border-b border-border/80 flex items-center justify-between px-4 sm:px-6 lg:px-8">
      <div className="flex items-center gap-2.5">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-royal-50 dark:bg-royal-950 text-royal-600 dark:text-royal-400">
          <ShieldCheck className="h-3.5 w-3.5" />
          Yönetim Konsolu
        </span>
      </div>

      <div className="flex items-center gap-3">
        <ThemeToggle />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label="Yönetici menüsünü aç"
              className="flex items-center gap-2.5 p-1 pr-2 rounded-full hover:bg-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal-500"
            >
              <Avatar className="h-8 w-8">
                <AvatarFallback className="bg-navy-900 text-gold-400 text-xs font-bold">
                  {getInitials(userName)}
                </AvatarFallback>
              </Avatar>
              <div className="hidden sm:block text-left">
                <p className="text-xs font-bold text-foreground leading-none">{userName}</p>
                <p className="text-[10px] text-muted-foreground mt-0.5">{roleLabel}</p>
              </div>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>{roleLabel}</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {role === 'admin' && (
              <DropdownMenuItem asChild>
                <Link href="/admin/ayarlar" className="cursor-pointer">
                  <Settings className="h-4 w-4 mr-2" />
                  Akademi Ayarları
                </Link>
              </DropdownMenuItem>
            )}
            <DropdownMenuItem asChild>
              <Link href="/ogrenci/panel" className="cursor-pointer">
                Öğrenci Görünümü
              </Link>
            </DropdownMenuItem>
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
