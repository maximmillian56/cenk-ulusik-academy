import Link from 'next/link'
import { Star, ShieldCheck, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { PublicTestimonial } from '@/services/catalog'

interface TestimonialsSectionProps {
  testimonials: PublicTestimonial[]
}

export function TestimonialsSection({ testimonials }: TestimonialsSectionProps) {
  return (
    <section className="section-padding bg-muted/30">
      <div className="container-custom">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-royal-600 dark:text-royal-400 mb-2">
            <ShieldCheck className="h-4 w-4" />
            Doğrulanmış Öğrenci Yorumları
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-foreground">
            Öğrencilerimiz Neler Söylüyor?
          </h2>
          <p className="text-muted-foreground mt-3 text-base">
            Sadece sistemde onaylanmış samimi öğrenci geri bildirimleri yayınlanır.
          </p>
        </div>

        {testimonials.length === 0 ? (
          <div className="max-w-xl mx-auto p-8 rounded-3xl bg-card border border-border/70 text-center space-y-3">
            <p className="text-sm text-muted-foreground">
              Henüz yayınlanmış öğrenci yorumu bulunmuyor. İlk deneyimini paylaşanlardan biri olun!
            </p>
            <Button asChild variant="outline" size="sm" className="rounded-xl">
              <Link href="/yorumlar">Yorum Sayfasına Git</Link>
            </Button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
              {testimonials.map((t) => (
                <div
                  key={t.id}
                  className="p-8 rounded-3xl bg-card border border-border/70 shadow-sm hover:shadow-lg transition-shadow flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center gap-1 mb-4 text-gold-500" aria-label={`${t.rating} yıldız`}>
                      {Array.from({ length: t.rating }).map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-gold-500 text-gold-500" />
                      ))}
                    </div>

                    <p className="text-foreground/90 text-base leading-relaxed italic mb-6">
                      &ldquo;{t.content}&rdquo;
                    </p>
                  </div>

                  <div className="pt-4 border-t border-border/60 flex items-center justify-between gap-2">
                    <div>
                      <h4 className="font-display font-bold text-sm text-foreground">
                        {t.student_name}
                      </h4>
                      {t.student_title && (
                        <p className="text-xs text-muted-foreground">{t.student_title}</p>
                      )}
                    </div>
                    {t.course_title && (
                      <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-royal-50 dark:bg-royal-950 text-royal-600 dark:text-royal-400">
                        {t.course_title}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="text-center mt-10">
              <Button asChild variant="outline" className="rounded-xl gap-1.5">
                <Link href="/yorumlar">
                  Tüm Yorumları Gör <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </>
        )}
      </div>
    </section>
  )
}
