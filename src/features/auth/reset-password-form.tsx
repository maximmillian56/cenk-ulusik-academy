'use client'

import * as React from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Eye, EyeOff, KeyRound, CheckCircle2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { createClient } from '@/lib/supabase/client'
import { isSupabaseConfigured, NOT_CONFIGURED_MESSAGE } from '@/lib/env'
import { toast } from '@/hooks/use-toast'

const resetSchema = z
  .object({
    password: z
      .string()
      .min(8, 'Şifre en az 8 karakter olmalıdır.')
      .regex(/[A-Z]/, 'En az 1 büyük harf içermelidir.')
      .regex(/[0-9]/, 'En az 1 rakam içermelidir.'),
    confirmPassword: z.string(),
  })
  .refine((v) => v.password === v.confirmPassword, {
    message: 'Şifreler eşleşmiyor.',
    path: ['confirmPassword'],
  })

type ResetFormData = z.infer<typeof resetSchema>

export function ResetPasswordForm() {
  const router = useRouter()
  const [showPassword, setShowPassword] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [success, setSuccess] = React.useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetFormData>({
    resolver: zodResolver(resetSchema),
  })

  const onSubmit = async (data: ResetFormData) => {
    setError(null)
    if (!isSupabaseConfigured()) {
      setError(NOT_CONFIGURED_MESSAGE)
      return
    }
    try {
      const supabase = createClient()
      const { error: updateErr } = await supabase.auth.updateUser({
        password: data.password,
      })
      if (updateErr) {
        setError('Şifre güncellenemedi. Sıfırlama bağlantısının süresi dolmuş olabilir; lütfen yeni bağlantı isteyin.')
        return
      }
      setSuccess(true)
      toast({
        title: 'Şifreniz Güncellendi',
        description: 'Yeni şifrenizle hesabınızı güvenle kullanabilirsiniz.',
      })
      setTimeout(() => {
        router.push('/ogrenci/panel')
        router.refresh()
      }, 1500)
    } catch {
      setError('Şifre güncellenirken beklenmeyen bir hata oluştu.')
    }
  }

  if (success) {
    return (
      <div className="p-8 rounded-3xl border border-green-200 dark:border-green-900 bg-green-50/50 dark:bg-green-950/20 text-center space-y-4">
        <div className="w-14 h-14 rounded-full bg-green-100 dark:bg-green-950 text-green-600 dark:text-green-400 flex items-center justify-center mx-auto">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <h2 className="font-display font-bold text-xl text-foreground">Şifreniz Yenilendi!</h2>
        <p className="text-xs sm:text-sm text-muted-foreground">
          Öğrenci panelinize yönlendiriliyorsunuz...
        </p>
        <Button asChild size="sm" className="bg-royal-600 hover:bg-royal-700 text-white rounded-xl">
          <Link href="/ogrenci/panel">Panele Git</Link>
        </Button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {error && (
        <Alert variant="destructive" className="rounded-2xl">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="space-y-2">
        <Label htmlFor="new-password">Yeni Şifre</Label>
        <div className="relative">
          <Input
            id="new-password"
            type={showPassword ? 'text' : 'password'}
            placeholder="En az 8 karakter"
            autoComplete="new-password"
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

      <div className="space-y-2">
        <Label htmlFor="confirm-password">Yeni Şifre (Tekrar)</Label>
        <Input
          id="confirm-password"
          type={showPassword ? 'text' : 'password'}
          placeholder="Şifrenizi tekrar girin"
          autoComplete="new-password"
          className="rounded-xl"
          {...register('confirmPassword')}
        />
        {errors.confirmPassword && (
          <p className="text-xs text-destructive">{errors.confirmPassword.message}</p>
        )}
      </div>

      <Button
        type="submit"
        className="w-full bg-royal-600 hover:bg-royal-700 text-white font-bold rounded-xl shadow-md py-6 text-base"
        isLoading={isSubmitting}
      >
        {!isSubmitting && <KeyRound className="h-4 w-4 mr-1.5" />}
        Yeni Şifreyi Kaydet
      </Button>

      <p className="text-center text-xs text-muted-foreground pt-4 border-t border-border/60">
        Bağlantı süresi dolduysa{' '}
        <Link href="/sifremi-unuttum" className="text-royal-600 hover:underline dark:text-royal-400 font-bold">
          yeni bağlantı isteyin
        </Link>
        .
      </p>
    </form>
  )
}
