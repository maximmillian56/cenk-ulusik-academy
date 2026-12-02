import type { Metadata } from 'next'
import Link from 'next/link'
import { Award, CheckCircle2, XCircle, GraduationCap, Calendar, ShieldCheck, Search } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { DemoBanner } from '@/components/shared/demo-banner'
import { CertificateActionsClient } from '@/features/public/certificate-actions-client'
import { verifyCertificate } from '@/services/catalog'
import { formatDate } from '@/lib/utils'

interface PageProps {
  params: Promise<{ id: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params
  const cert = await verifyCertificate(id)
  if (!cert) {
    return {
      title: 'Sertifika Bulunamadı',
      robots: { index: false, follow: false },
    }
  }
  return {
    title: `Doğrulanmış Sertifika — ${cert.student_name}`,
    description: `${cert.student_name} adına düzenlenmiş "${cert.course_title}" kurs başarı sertifikası doğrulama sayfası.`,
  }
}

export default async function CertificateVerifyPage({ params }: PageProps) {
  const { id } = await params
  const cert = await verifyCertificate(id)

  if (!cert) {
    return (
      <div className="container-custom py-20 max-w-xl mx-auto text-center space-y-6">
        <div className="p-10 rounded-3xl border border-destructive/30 bg-card shadow-lg space-y-5">
          <div className="w-16 h-16 rounded-full bg-destructive/10 text-destructive flex items-center justify-center mx-auto">
            <XCircle className="h-9 w-9" />
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-foreground">
            Sertifika Doğrulanamadı
          </h1>
          <p className="text-sm text-muted-foreground leading-relaxed">
            <span className="font-mono font-bold text-foreground">{id.toUpperCase()}</span> doğrulama
            koduna ait geçerli bir sertifika kaydı bulunamadı.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Button asChild className="bg-royal-600 hover:bg-royal-700 text-white rounded-xl">
              <Link href="/sertifika">
                <Search className="h-4 w-4 mr-1.5" /> Tekrar Sorgula
              </Link>
            </Button>
            <Button asChild variant="outline" className="rounded-xl">
              <Link href="/">Ana Sayfa</Link>
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="container-custom py-12 md:py-20 max-w-3xl mx-auto space-y-8">
      {cert.isDemo && <DemoBanner />}

      <div className="text-center space-y-2 print:hidden">
        <Badge variant="success" className="px-4 py-1 text-xs font-bold">
          <CheckCircle2 className="h-3.5 w-3.5 mr-1.5" /> Sertifika Doğrulandı
        </Badge>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-foreground">
          Resmi Platform Başarı Belgesi
        </h1>
      </div>

      {/* Printable Certificate Card */}
      <div className="relative p-8 sm:p-14 rounded-3xl border-4 border-gold-400/70 bg-card shadow-2xl text-center space-y-6 overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-navy-900 via-royal-600 to-gold-500" />

        <div className="flex items-center justify-center gap-2.5">
          <div className="w-12 h-12 rounded-2xl bg-navy-900 text-gold-400 flex items-center justify-center shadow">
            <GraduationCap className="h-7 w-7" />
          </div>
          <div className="text-left">
            <p className="font-display font-extrabold text-lg text-foreground leading-tight">
              Cenk Uluşık
            </p>
            <p className="text-[11px] font-bold uppercase tracking-widest text-gold-600 dark:text-gold-400">
              English Academy
            </p>
          </div>
        </div>

        <div className="space-y-2 pt-2">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-muted-foreground">
            Kurs Bitirme Başarı Sertifikası
          </p>
          <p className="text-sm text-muted-foreground">Bu belge aşağıda adı geçen öğrencinin</p>
          <h2 className="font-display text-3xl sm:text-5xl font-black text-foreground py-2">
            {cert.student_name}
          </h2>
          <p className="text-sm text-muted-foreground">aşağıdaki eğitim programını başarıyla tamamladığını onaylar:</p>
        </div>

        <div className="py-4 px-6 rounded-2xl bg-royal-50 dark:bg-royal-950/60 border border-royal-200 dark:border-royal-800 inline-block max-w-xl">
          <p className="font-display font-bold text-lg sm:text-2xl text-royal-700 dark:text-royal-300">
            {cert.course_title}
          </p>
          {cert.cefr_level && (
            <Badge variant="gold" className="mt-2 font-bold">
              CEFR {cert.cefr_level} Seviyesi
            </Badge>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-border/60 text-xs text-muted-foreground">
          <div className="space-y-1">
            <span className="uppercase font-bold tracking-wider block">Düzenlenme Tarihi</span>
            <span className="font-semibold text-foreground inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5 text-royal-600" />
              {formatDate(cert.issued_at)}
            </span>
          </div>
          <div className="space-y-1">
            <span className="uppercase font-bold tracking-wider block">Eğitmen & Kurucu</span>
            <span className="font-semibold text-foreground inline-flex items-center gap-1">
              <Award className="h-3.5 w-3.5 text-gold-500" />
              Cenk Uluşık
            </span>
          </div>
          <div className="space-y-1">
            <span className="uppercase font-bold tracking-wider block">Doğrulama Kodu</span>
            <span className="font-mono font-bold text-foreground inline-flex items-center gap-1">
              <ShieldCheck className="h-3.5 w-3.5 text-green-600" />
              {cert.verification_id}
            </span>
          </div>
        </div>

        <p className="text-[11px] text-muted-foreground pt-4">
          Bu sertifika Cenk Uluşık English Academy kurs katılım ve bitirme başarı belgesi olup resmi
          üniversite diploması veya akredite CEFR sınav belgesi yerine geçmez.
        </p>
      </div>

      <CertificateActionsClient verificationId={cert.verification_id} />
    </div>
  )
}
