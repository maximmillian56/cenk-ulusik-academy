import { cache } from 'react'
import { redirect } from 'next/navigation'
import type { User } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/server'
import { isDemoContentEnabled, isSupabaseConfigured } from '@/lib/env'
import { resolveHighestRole, canAccessArea, type AppArea } from '@/lib/authz'
import type { UserRole } from '@/types'

export interface NotificationPreferences {
  email_notifications: boolean
  course_reminders: boolean
}

export interface SessionContext {
  user: User
  role: UserRole
  isDemo?: boolean
  profile: {
    id: string
    email: string
    full_name: string | null
    avatar_url: string | null
    preferred_language: string | null
    english_level: string | null
    phone: string | null
    bio: string | null
    created_at: string | null
    deletion_requested_at: string | null
    notification_preferences: NotificationPreferences
  }
}

const DEFAULT_PREFS: NotificationPreferences = {
  email_notifications: true,
  course_reminders: true,
}

function buildDemoSession(role: 'student' | 'admin'): SessionContext {
  const isAdmin = role === 'admin'
  const id = isAdmin ? 'demo-admin-0001' : 'demo-student-0001'
  const email = isAdmin ? 'admin@cenkulusik.com' : 'ogrenci@cenkulusik.com'
  const fullName = isAdmin ? 'Cenk Uluşık (Demo)' : 'Ahmet Yılmaz (Demo)'
  return {
    isDemo: true,
    role,
    user: {
      id,
      email,
      aud: 'authenticated',
      app_metadata: {},
      user_metadata: { full_name: fullName },
      created_at: '2026-03-01T10:00:00Z',
    } as User,
    profile: {
      id,
      email,
      full_name: fullName,
      avatar_url: null,
      preferred_language: 'tr',
      english_level: isAdmin ? 'C2' : 'A2',
      phone: '+90 555 123 45 67',
      bio: isAdmin
        ? 'Cenk Uluşık English Academy Kurucusu & Baş Eğitmen.'
        : 'Kariyerim için akıcı İngilizce konuşmayı hedefliyorum.',
      created_at: '2026-03-01T10:00:00Z',
      deletion_requested_at: null,
      notification_preferences: DEFAULT_PREFS,
    },
  }
}

/**
 * Returns the authenticated session or null.
 * The role is ALWAYS read from the `user_roles` table on the server, never from client input or user_metadata.
 * There is NEVER a demo bypass when Supabase is configured.
 */
export const getSession = cache(async (): Promise<SessionContext | null> => {
  if (!isSupabaseConfigured()) return null
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return null

    const [{ data: profile }, { data: roles }] = await Promise.all([
      supabase
        .from('profiles')
        .select(
          'id,email,full_name,avatar_url,preferred_language,english_level,phone,bio,created_at,status,deletion_requested_at,notification_preferences'
        )
        .eq('id', user.id)
        .maybeSingle(),
      supabase.from('user_roles').select('role').eq('user_id', user.id),
    ])

    const p = profile as
      | (Omit<SessionContext['profile'], 'notification_preferences'> & {
          status?: string
          notification_preferences?: Partial<NotificationPreferences> | null
        })
      | null
    if (p?.status === 'suspended') return null

    const prefs: NotificationPreferences = {
      email_notifications: p?.notification_preferences?.email_notifications ?? true,
      course_reminders: p?.notification_preferences?.course_reminders ?? true,
    }

    return {
      isDemo: false,
      user,
      role: resolveHighestRole((roles ?? []).map((r: { role: string }) => r.role)),
      profile: p
        ? {
            id: p.id,
            email: p.email,
            full_name: p.full_name,
            avatar_url: p.avatar_url,
            preferred_language: p.preferred_language,
            english_level: p.english_level,
            phone: p.phone,
            bio: p.bio,
            created_at: p.created_at,
            deletion_requested_at: p.deletion_requested_at ?? null,
            notification_preferences: prefs,
          }
        : {
            id: user.id,
            email: user.email ?? '',
            full_name: (user.user_metadata?.full_name as string | undefined) ?? null,
            avatar_url: null,
            preferred_language: 'tr',
            english_level: null,
            phone: null,
            bio: null,
            created_at: user.created_at ?? null,
            deletion_requested_at: null,
            notification_preferences: DEFAULT_PREFS,
          },
    }
  } catch {
    return null
  }
})

export async function getUser() {
  return (await getSession())?.user ?? null
}

export async function getUserRole(): Promise<UserRole> {
  return (await getSession())?.role ?? 'guest'
}

/** Redirects to login if there is no session. */
export async function requireAuth(next?: string): Promise<SessionContext> {
  const session = await getSession()
  if (!session) redirect(`/giris${next ? `?redirectedFrom=${encodeURIComponent(next)}` : ''}`)
  return session
}

/**
 * Server-side area guard used by layouts and pages.
 * When Supabase is configured: strictly enforces auth + DB role.
 * When Supabase is NOT configured:
 *  - If NEXT_PUBLIC_DEMO_MODE=true: returns clearly labeled offline demo session.
 *  - Otherwise: redirects to /kurulum setup guide.
 */
export async function requireArea(area: AppArea, next?: string): Promise<SessionContext> {
  if (!isSupabaseConfigured()) {
    if (isDemoContentEnabled()) {
      return buildDemoSession(area === 'admin' ? 'admin' : 'student')
    }
    redirect('/kurulum')
  }
  const session = await requireAuth(next)
  if (!canAccessArea(session.role, area)) {
    redirect(session.role === 'student' ? '/ogrenci/panel' : '/')
  }
  return session
}

export async function requireAdmin(next = '/admin/panel') {
  return requireArea('admin', next)
}

export async function requireStudent(next = '/ogrenci/panel') {
  return requireArea('student', next)
}
