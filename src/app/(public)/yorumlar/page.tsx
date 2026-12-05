import type { Metadata } from 'next'
import Link from 'next/link'
import { Star, ShieldCheck, LogIn } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { DemoBanner } from '@/components/shared/demo-banner'
import { TestimonialSubmissionForm } from '@/features/public/testimonial-form'
import { listApprovedTestimonials, listPublishedCourses } from '@/services/catalog'
import { getSession } from '@/lib/auth'
import { formatDate } from '@/lib/utils'

export const metadata: Metadata = {
  title: 'Öğrenci Yorumları ve Başarı Hikayeleri',
  description:
    'Cenk Uluşık English Academy (Cenk English) öğrencilerinin onaylanmış kurs yorumları, mülakat deneyimleri ve İngilizce konuşma gelişim hikayeleri.',
  alternates: {
    canonical: '/yorumlar',
  },
}

export default async function TestimonialsPage() {
  const [testimonialsRes, coursesRes, session] = await Promise.all([
    listApprovedTestimonials(30),
    listPublishedCourses(),
    getSession(),
  ])

  const testimonials = testimonialsRes.items

  return (
    <div className="py-12 md:py-20 bg-background">
      <div className="container-custom space-y-12">
        {testimonialsRes.isDemo && <DemoBanner />}

        <div className="text-center max-w-2xl mx-auto space-y-3">
          <Badge variant="royal" className="px-3.5 py-1">
            <ShieldCheck className="h-3.5 w-3.5 mr-1.5" /> Onaylanmış Yorumlar
          </Badge>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-foreground">
            Öğrenci Yorumları
          </h1>
          <p className="text-muted-foreground text-base leading-relaxed">
            Platformumuzda yalnızca gerçek öğrenci geri bildirimleri yönetici onayı sonrası yayınlanır.
          </p>
        </div>

        {testimonials.length === 0 ? (
          <div className="max-w-xl mx-auto p-10 rounded-3xl border border-border/70 bg-card text-center text-sm text-muted-foreground">
            Henüz yayınlanmış öğrenci yorumu bulunmuyor.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <div
                key={t.id}
                className="p-7 rounded-3xl bg-card border border-border/70 shadow-sm hover:shadow-lg transition-shadow flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-0.5 text-gold-500" aria-label={`${t.rating} yıldız`}>
                      {Array.from({ length: t.rating }).map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-gold-500 text-gold-500" />
                      ))}
                    </div>
                    <span className="text-[11px] text-muted-foreground">
                      {formatDate(t.created_at)}
                    </span>
                  </div>
                  <p className="text-foreground/90 text-sm sm:text-base leading-relaxed italic mb-6">
                    &ldquo;{t.content}&rdquo;
                  </p>
                </div>

                <div className="pt-4 border-t border-border/60 flex items-center justify-between gap-2">
                  <div>
                    <h2 className="font-display font-bold text-sm text-foreground">
                      {t.student_name}
                    </h2>
                    {t.student_title && (
                      <p className="text-xs text-muted-foreground">{t.student_title}</p>
                    )}
                  </div>
                  {t.course_title && (
                    <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-royal-50 dark:bg-royal-950 text-royal-600 dark:text-royal-400">
                      {t.course_title}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Review Submission Section */}
        <div className="max-w-2xl mx-auto pt-4">
          {session ? (
            <TestimonialSubmissionForm
              defaultName={session.profile.full_name || ''}
              courses={coursesRes.items.map((c) => ({ id: c.id, title: c.title }))}
            />
          ) : (
            <div className="p-6 sm:p-8 rounded-3xl border border-border/70 bg-muted/40 text-center space-y-3">
              <h2 className="font-display font-bold text-lg text-foreground">
                Öğrencimiz misiniz? Deneyiminizi paylaşın!
              </h2>
              <p className="text-xs sm:text-sm text-muted-foreground">
                Yorum bırakabilmek için öğrenci hesabınızla giriş yapmanız gerekmektedir.
              </p>
              <Button asChild size="sm" className="bg-royal-600 hover:bg-royal-700 text-white rounded-xl font-bold">
                <Link href="/giris?redirectedFrom=/yorumlar">
                  <LogIn className="h-4 w-4 mr-1.5" /> Giriş Yap ve Yorum Yaz
                </Link>
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
