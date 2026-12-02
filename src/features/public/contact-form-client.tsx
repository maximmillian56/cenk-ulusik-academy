'use client'

import * as React from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Send, CheckCircle2, Mail, Phone, MapPin, MessageSquare } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { submitApplication } from '@/features/public/actions'
import { CEFR } from '@/lib/validation'
import { isDemoContentEnabled, isSupabaseConfigured } from '@/lib/env'
import { toast } from '@/hooks/use-toast'

const contactFormSchema = z.object({
  full_name: z.string().trim().min(2, 'Ad soyad en az 2 karakter olmalıdır.').max(80),
  email: z.string().trim().email('Geçerli bir e-posta adresi girin.').max(160),
  phone: z
    .string()
    .trim()
    .max(20)
    .regex(/^[+0-9 ()-]*$/, 'Geçerli bir telefon numarası girin.')
    .optional(),
  interested_course: z.string().max(160).optional(),
  english_level: z.enum(['unknown', ...CEFR]),
  message: z.string().max(2000).optional(),
  privacy_consent: z.boolean().refine((v) => v === true, {
    message: 'Devam etmek için KVKK aydınlatma metnini onaylamalısınız.',
  }),
  website: z.string().optional(),
})

type ContactFormValues = z.infer<typeof contactFormSchema>

interface ContactFormClientProps {
  courses: { id: string; title: string }[]
  contact: {
    email: string
    phone: string
    whatsapp: string
    location: string
  }
}

const LEVEL_OPTIONS: { value: 'unknown' | (typeof CEFR)[number]; label: string }[] = [
  { value: 'unknown', label: 'Henüz Bilmiyorum / Seviye Testi Yapacağım' },
  { value: 'A1', label: 'A1 — Başlangıç' },
  { value: 'A2', label: 'A2 — Temel' },
  { value: 'B1', label: 'B1 — Orta Seviye' },
  { value: 'B2', label: 'B2 — Üst Orta' },
  { value: 'C1', label: 'C1 — İleri Seviye' },
  { value: 'C2', label: 'C2 — Ustalık' },
]

export function ContactFormClient({ courses, contact }: ContactFormClientProps) {
  const searchParams = useSearchParams()
  const prefillCourse = searchParams.get('kurs') || ''
  const rawLevel = searchParams.get('seviye') || 'unknown'
  const validLevel = (['unknown', ...CEFR] as string[]).includes(rawLevel)
    ? (rawLevel as ContactFormValues['english_level'])
    : 'unknown'

  const [isSuccess, setIsSuccess] = React.useState(false)
  const [serverError, setServerError] = React.useState<string | null>(null)

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: {
      full_name: '',
      email: '',
      phone: '',
      interested_course: prefillCourse,
      english_level: validLevel,
      message: '',
      privacy_consent: false,
      website: '',
    },
  })

  const consentValue = watch('privacy_consent')
  const waDigits = (contact.whatsapp || contact.phone).replace(/[^\d]/g, '')

  const onSubmit = async (data: ContactFormValues) => {
    setServerError(null)
    const matchedCourse = courses.find((c) => c.title === data.interested_course)
    const payload = {
      ...data,
      course_id: matchedCourse?.id && /^[0-9a-f-]{36}$/i.test(matchedCourse.id) ? matchedCourse.id : null,
    }

    if (!isSupabaseConfigured() && isDemoContentEnabled()) {
      setIsSuccess(true)
      reset()
      toast({
        title: 'Demo Modu Önizleme',
        description: 'Form doğrulandı. Canlı veritabanı kurulduğunda başvurular otomatik kaydedilecektir.',
      })
      return
    }

    const res = await submitApplication(payload)
    if (!res.ok) {
      setServerError(res.error)
      toast({ title: 'Başvuru Gönderilemedi', description: res.error, variant: 'destructive' })
      return
    }

    setIsSuccess(true)
    reset()
    toast({
      title: 'Başvurunuz Alındı!',
      description: res.message || 'En kısa sürede sizinle iletişime geçeceğiz.',
    })
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
      {/* Form */}
      <div className="lg:col-span-7">
        {isSuccess ? (
          <div className="p-8 sm:p-12 rounded-3xl border border-green-200 dark:border-green-900 bg-green-50/50 dark:bg-green-950/20 text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-green-100 dark:bg-green-950 text-green-600 dark:text-green-400 flex items-center justify-center mx-auto">
              <CheckCircle2 className="h-9 w-9" />
            </div>
            <h2 className="font-display font-bold text-2xl text-foreground">
              Başvurunuz Başarıyla Alındı!
            </h2>
            <p className="text-sm text-muted-foreground max-w-md mx-auto leading-relaxed">
              Mesajınız eğitmen ekibimize iletildi. En kısa sürede e-posta veya telefon üzerinden
              sizinle iletişime geçeceğiz.
            </p>
            <div className="pt-2 flex flex-wrap justify-center gap-3">
              <Button
                type="button"
                variant="outline"
                className="rounded-xl"
                onClick={() => setIsSuccess(false)}
              >
                Yeni Mesaj Gönder
              </Button>
              <Button asChild className="bg-royal-600 hover:bg-royal-700 text-white rounded-xl">
                <Link href="/kurslar">Kursları İncele</Link>
              </Button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="p-6 sm:p-10 rounded-3xl border border-border/70 bg-card shadow-lg space-y-5"
          >
            <h2 className="font-display font-bold text-2xl text-foreground">
              Kurs Başvuru & İletişim Formu
            </h2>

            {serverError && (
              <Alert variant="destructive" className="rounded-2xl">
                <AlertDescription>{serverError}</AlertDescription>
              </Alert>
            )}

            {/* Honeypot anti-spam field */}
            <div className="hidden" aria-hidden="true">
              <label htmlFor="website-hp">Web sitesi</label>
              <input id="website-hp" tabIndex={-1} autoComplete="off" {...register('website')} />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="contact-name">Adınız Soyadınız *</Label>
                <Input
                  id="contact-name"
                  placeholder="Örn: Ahmet Yılmaz"
                  className="rounded-xl"
                  {...register('full_name')}
                />
                {errors.full_name && (
                  <p className="text-xs text-destructive">{errors.full_name.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="contact-email">E-posta Adresiniz *</Label>
                <Input
                  id="contact-email"
                  type="email"
                  placeholder="ornek@email.com"
                  className="rounded-xl"
                  {...register('email')}
                />
                {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="contact-phone">Telefon / WhatsApp</Label>
                <Input
                  id="contact-phone"
                  type="tel"
                  placeholder="+90 555 000 00 00"
                  className="rounded-xl"
                  {...register('phone')}
                />
                {errors.phone && <p className="text-xs text-destructive">{errors.phone.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="contact-level">Mevcut İngilizce Seviyeniz</Label>
                <select
                  id="contact-level"
                  className="flex h-10 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm"
                  {...register('english_level')}
                >
                  {LEVEL_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="contact-course">İlgilendiğiniz Kurs</Label>
              <select
                id="contact-course"
                className="flex h-10 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm"
                {...register('interested_course')}
              >
                <option value="">Genel Bilgi / Seviye Danışmanlığı</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.title}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="contact-message">Mesajınız / Hedefleriniz</Label>
              <Textarea
                id="contact-message"
                rows={4}
                placeholder="Hedefleriniz, uygun olduğunuz saatler veya merak ettiğiniz sorular..."
                className="rounded-xl"
                {...register('message')}
              />
              {errors.message && <p className="text-xs text-destructive">{errors.message.message}</p>}
            </div>

            <div className="space-y-2">
              <div className="flex items-start gap-3">
                <Checkbox
                  id="contact-kvkk"
                  checked={consentValue}
                  onCheckedChange={(checked) => setValue('privacy_consent', checked === true)}
                  className="mt-0.5"
                />
                <Label
                  htmlFor="contact-kvkk"
                  className="text-xs text-muted-foreground leading-relaxed cursor-pointer font-normal"
                >
                  <Link href="/kvkk" className="text-royal-600 underline dark:text-royal-400">
                    KVKK Aydınlatma Metni
                  </Link>{' '}
                  ve{' '}
                  <Link href="/gizlilik" className="text-royal-600 underline dark:text-royal-400">
                    Gizlilik Politikası
                  </Link>
                  &apos;nı okudum, iletişim amacıyla verilerimin işlenmesini onaylıyorum. *
                </Label>
              </div>
              {errors.privacy_consent && (
                <p className="text-xs text-destructive">{errors.privacy_consent.message}</p>
              )}
            </div>

            <Button
              type="submit"
              isLoading={isSubmitting}
              className="w-full bg-royal-600 hover:bg-royal-700 text-white font-bold rounded-xl py-6 text-base shadow-md"
            >
              {!isSubmitting && <Send className="h-4 w-4 mr-1.5" />}
              Başvuruyu Gönder
            </Button>
          </form>
        )}
      </div>

      {/* Direct Contact Column */}
      <div className="lg:col-span-5 space-y-6">
        <div className="p-8 rounded-3xl gradient-navy text-white space-y-6 shadow-xl">
          <div className="space-y-2">
            <h2 className="font-display font-bold text-2xl">Doğrudan Ulaşın</h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Eğitim programları, birebir danışmanlık veya kurumsal talepler için bize her zaman
              ulaşabilirsiniz.
            </p>
          </div>

          <div className="space-y-4">
            <a
              href={`mailto:${contact.email}`}
              className="flex items-center gap-3.5 p-4 rounded-2xl bg-white/10 hover:bg-white/15 transition-colors"
            >
              <Mail className="h-5 w-5 text-gold-400 shrink-0" />
              <div>
                <span className="text-xs text-slate-300 block">E-posta</span>
                <span className="font-semibold text-sm">{contact.email}</span>
              </div>
            </a>

            <a
              href={`https://wa.me/${waDigits}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3.5 p-4 rounded-2xl bg-white/10 hover:bg-white/15 transition-colors"
            >
              <Phone className="h-5 w-5 text-gold-400 shrink-0" />
              <div>
                <span className="text-xs text-slate-300 block">WhatsApp & Telefon</span>
                <span className="font-semibold text-sm">{contact.phone}</span>
              </div>
            </a>

            <div className="flex items-center gap-3.5 p-4 rounded-2xl bg-white/10">
              <MapPin className="h-5 w-5 text-gold-400 shrink-0" />
              <div>
                <span className="text-xs text-slate-300 block">Eğitim Konumu</span>
                <span className="font-semibold text-sm">{contact.location}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="p-6 rounded-3xl border border-border/70 bg-card space-y-3">
          <div className="flex items-center gap-2 text-royal-600 dark:text-royal-400 font-bold text-sm">
            <MessageSquare className="h-4 w-4" />
            Hangi seviyeden başlayacağınızdan emin değil misiniz?
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Başvuru öncesinde 12 soruluk ücretsiz seviye testimizi çözerek tahmini CEFR seviyenizi
            anında görebilirsiniz.
          </p>
          <Button asChild variant="outline" size="sm" className="rounded-xl">
            <Link href="/seviye-testi">Seviye Testini Çöz →</Link>
          </Button>
        </div>
      </div>
    </div>
  )
}
