import type { Metadata } from 'next'
import Link from 'next/link'
import { Database, ShieldCheck, Terminal, CheckCircle2, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { isDemoContentEnabled, isSupabaseConfigured } from '@/lib/env'

export const metadata: Metadata = {
  title: 'Platform Kurulum Rehberi',
  description: 'Supabase veritabanı ve ortam değişkenleri yapılandırma rehberi.',
  robots: { index: false, follow: false },
}

export default function SetupPage() {
  const configured = isSupabaseConfigured()
  const demoEnabled = isDemoContentEnabled()

  return (
    <div className="container-custom py-16 md:py-24 max-w-3xl mx-auto space-y-8">
      <div className="space-y-3 text-center">
        <Badge variant="royal">Sistem Yapılandırması</Badge>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-foreground">
          Platform Kurulum Durumu
        </h1>
        <p className="text-muted-foreground text-sm sm:text-base">
          Cenk Uluşık English Academy platformunu canlı veritabanı ile kullanmak için aşağıdaki adımları tamamlayın.
        </p>
      </div>

      <div className="p-6 rounded-3xl border border-border/60 bg-card shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-royal-50 dark:bg-royal-950 text-royal-600 dark:text-royal-400 flex items-center justify-center">
            <Database className="h-5 w-5" />
          </div>
          <div>
            <p className="font-bold text-foreground text-sm">Supabase Bağlantı Durumu</p>
            <p className="text-xs text-muted-foreground">
              {configured
                ? 'Veritabanı ortam değişkenleri tanımlı.'
                : demoEnabled
                  ? 'Demo Modu aktif (çevrimdışı önizleme).'
                  : 'Supabase ortam değişkenleri henüz yapılandırılmadı.'}
            </p>
          </div>
        </div>
        <Badge variant={configured ? 'success' : demoEnabled ? 'gold' : 'destructive'}>
          {configured ? 'Bağlı' : demoEnabled ? 'Demo Modu' : 'Kurulum Gerekli'}
        </Badge>
      </div>

      <div className="space-y-4">
        <div className="p-6 rounded-3xl border border-border/60 bg-card space-y-3">
          <h2 className="font-display font-bold text-lg flex items-center gap-2">
            <Terminal className="h-5 w-5 text-royal-600" />
            1. Ortam Değişkenlerini Tanımlayın
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Proje kök dizinindeki <code className="px-1.5 py-0.5 rounded bg-muted">.env.example</code> dosyasını{' '}
            <code className="px-1.5 py-0.5 rounded bg-muted">.env.local</code> olarak kopyalayıp Supabase API anahtarlarınızı girin:
          </p>
          <pre className="p-4 rounded-2xl bg-navy-900 text-slate-100 text-xs overflow-x-auto leading-relaxed">
{`NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
NEXT_PUBLIC_APP_URL=http://localhost:3000`}
          </pre>
        </div>

        <div className="p-6 rounded-3xl border border-border/60 bg-card space-y-3">
          <h2 className="font-display font-bold text-lg flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-royal-600" />
            2. SQL Migration ve Başlangıç Verilerini Çalıştırın
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Supabase Dashboard → SQL Editor bölümünde dosyaları sırasıyla çalıştırın:
          </p>
          <ol className="space-y-2 text-xs sm:text-sm text-muted-foreground list-decimal pl-5">
            <li><code className="px-1.5 py-0.5 rounded bg-muted">supabase/migrations/20260101_init.sql</code></li>
            <li><code className="px-1.5 py-0.5 rounded bg-muted">supabase/migrations/20260102_security_hardening.sql</code></li>
            <li><code className="px-1.5 py-0.5 rounded bg-muted">supabase/migrations/20260103_completeness_fixes.sql</code></li>
            <li><code className="px-1.5 py-0.5 rounded bg-muted">supabase/seed.sql</code> (isteğe bağlı örnek veriler)</li>
          </ol>
        </div>

        <div className="p-6 rounded-3xl border border-border/60 bg-card space-y-3">
          <h2 className="font-display font-bold text-lg flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-green-600" />
            3. Yönetici Hesabı Atayın
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Kayıt olduktan sonra kendi kullanıcınıza admin rolü vermek için SQL Editor&apos;da şu komutu çalıştırın:
          </p>
          <pre className="p-4 rounded-2xl bg-navy-900 text-slate-100 text-xs overflow-x-auto leading-relaxed">
{`INSERT INTO public.user_roles (user_id, role)
SELECT id, 'admin' FROM public.profiles WHERE email = 'admin@cenkulusik.com'
ON CONFLICT (user_id, role) DO NOTHING;`}
          </pre>
        </div>
      </div>

      <div className="flex flex-wrap gap-3 justify-center pt-2">
        <Button asChild className="bg-royal-600 hover:bg-royal-700 text-white rounded-xl font-bold">
          <Link href="/">
            Ana Sayfaya Dön <ArrowRight className="h-4 w-4 ml-1.5" />
          </Link>
        </Button>
        {demoEnabled && (
          <>
            <Button asChild variant="outline" className="rounded-xl font-bold">
              <Link href="/ogrenci/panel">Demo Öğrenci Portalı</Link>
            </Button>
            <Button asChild variant="outline" className="rounded-xl font-bold">
              <Link href="/admin/panel">Demo Yönetici Paneli</Link>
            </Button>
          </>
        )}
      </div>
    </div>
  )
}
