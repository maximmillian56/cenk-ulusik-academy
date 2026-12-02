'use client'

import * as React from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { Eye, EyeOff, LogIn, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { createClient } from '@/lib/supabase/client'
import { isDemoContentEnabled, isSupabaseConfigured, NOT_CONFIGURED_MESSAGE } from '@/lib/env'
import { safeRedirectPath } from '@/lib/authz'
import { toast } from '@/hooks/use-toast'

const loginSchema = z.object({
  email: z.string().email('Geçerli bir e-posta adresi girin.'),
  password: z.string().min(1, 'Şifre zorunludur.'),
})

type LoginFormData = z.infer<typeof loginSchema>

export function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [showPassword, setShowPassword] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  const callbackError = searchParams.get('error')
  const redirectedFrom = searchParams.get('redirectedFrom')
  const supabaseReady = isSupabaseConfigured()
  const showDemoHelper = !supabaseReady && isDemoContentEnabled()

  React.useEffect(() => {
    if (callbackError === 'auth_callback_error') {
      setError('Doğrulama bağlantısı geçersiz veya süresi dolmuş. Lütfen tekrar deneyin.')
    } else if (callbackError === 'not_configured') {
      setError(NOT_CONFIGURED_MESSAGE)
    }
  }, [callbackError])

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  })

  const onSubmit = async (data: LoginFormData) => {
    setError(null)

    if (!supabaseReady) {
      if (isDemoContentEnabled()) {
        toast({
          title: 'Demo Modu Aktif',
          description: 'Çevrimdışı öğrenci portalına yönlendiriliyorsunuz.',
        })
        router.push(safeRedirectPath(redirectedFrom, '/ogrenci/panel'))
        return
      }
      setError(NOT_CONFIGURED_MESSAGE)
      return
    }

    try {
      const supabase = createClient()
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email: data.email,
        password: data.password,
      })

      if (authError) {
        if (authError.message.includes('Invalid login credentials')) {
          setError('E-posta veya şifre hatalı.')
        } else if (authError.message.includes('Email not confirmed')) {
          setError('Lütfen önce e-posta adresinize gönderilen doğrulama bağlantısına tıklayın.')
        } else {
          setError('Giriş yapılamadı. Lütfen bilgilerinizi kontrol edip tekrar deneyin.')
        }
        return
      }

      let defaultTarget = '/ogrenci/panel'
      if (authData.user?.id) {
        const { data: roles } = await supabase
          .from('user_roles')
          .select('role')
          .eq('user_id', authData.user.id)
        const roleList = ((roles ?? []) as { role: string }[]).map((r) => r.role)
        if (roleList.includes('admin') || roleList.includes('teacher')) {
          defaultTarget = '/admin/panel'
        }
      }

      const target = safeRedirectPath(redirectedFrom, defaultTarget)
      toast({ title: 'Giriş Başarılı!', description: 'Panelinize yönlendiriliyorsunuz.' })
      router.push(target)
      router.refresh()
    } catch {
      setError('Sunucuya bağlanılamadı. Lütfen internet bağlantınızı kontrol edip tekrar deneyin.')
    }
  }

  const fillDemoStudent = () => {
    setValue('email', 'ogrenci@cenkulusik.com')
    setValue('password', 'Demo1234!')
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {error && (
        <Alert variant="destructive" className="rounded-2xl">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="space-y-2">
        <Label htmlFor="email">E-posta Adresi</Label>
        <Input
          id="email"
          type="email"
          placeholder="ornek@email.com"
          autoComplete="email"
          className="rounded-xl"
          {...register('email')}
        />
        {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="password">Şifre</Label>
          <Link
            href="/sifremi-unuttum"
            className="text-xs text-royal-600 hover:underline dark:text-royal-400 font-medium"
          >
            Şifremi Unuttum?
          </Link>
        </div>
        <div className="relative">
          <Input
            id="password"
            type={showPassword ? 'text' : 'password'}
            placeholder="••••••••"
            autoComplete="current-password"
            className="rounded-xl pr-10"
            {...register('password')}
          />
          <button
            type="button"
            aria-label={showPassword ? 'Şifreyi gizle' : 'Şifreyi göster'}
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        {errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}
      </div>

      <Button
        type="submit"
        className="w-full bg-royal-600 hover:bg-royal-700 text-white font-bold rounded-xl shadow-md py-6 text-base"
        isLoading={isSubmitting}
      >
        {!isSubmitting && <LogIn className="h-4 w-4 mr-1.5" />}
        Giriş Yap
      </Button>

      {showDemoHelper && (
        <div className="pt-2 text-center space-y-2">
          <button
            type="button"
            onClick={fillDemoStudent}
            className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-royal-600 font-semibold"
          >
            <Sparkles className="h-3.5 w-3.5 text-gold-500" />
            Demo Bilgilerini Doldur
          </button>
        </div>
      )}

      <p className="text-center text-xs text-muted-foreground pt-4 border-t border-border/60">
        Hesabınız yok mu?{' '}
        <Link href="/kayit" className="text-royal-600 hover:underline dark:text-royal-400 font-bold">
          Ücretsiz Kayıt Ol
        </Link>
      </p>
    </form>
  )
}
