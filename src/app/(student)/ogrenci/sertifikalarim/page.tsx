import Link from 'next/link'
import { Award, ExternalLink, Calendar, ShieldCheck, CheckCircle2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ClaimCertificateButton } from '@/features/learning/claim-certificate-button'
import { requireStudent } from '@/lib/auth'
import { getCertificates, getEnrolledCourses } from '@/services/student'
import { formatDate } from '@/lib/utils'

export default async function StudentCertificatesPage() {
  const session = await requireStudent('/ogrenci/sertifikalarim')
  const [certificates, courses] = await Promise.all([
    getCertificates(session.user.id),
    getEnrolledCourses(session.user.id),
  ])

  const claimedCourseIds = new Set(certificates.map((c) => c.course?.id).filter(Boolean))
  const eligibleCourses = courses.filter(
    (c) =>
      c.course.certificate_enabled &&
      c.total_lessons > 0 &&
      c.progress === 100 &&
      !claimedCourseIds.has(c.course.id)
  )

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-foreground">
          Sertifikalarım
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Tamamladığınız kurslar için düzenlenen dijital doğrulama kodlu başarı belgeleriniz.
        </p>
      </div>

      {/* Eligible to Claim */}
      {eligibleCourses.length > 0 && (
        <div className="space-y-3">
          <h2 className="font-display font-bold text-lg text-foreground flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-green-600" />
            Sertifikaya Hak Kazandığınız Kurslar
          </h2>
          <div className="space-y-3">
            {eligibleCourses.map((c) => (
              <div
                key={c.enrollment_id}
                className="p-5 rounded-3xl border border-gold-400/50 bg-gold-50/40 dark:bg-gold-950/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <Badge variant="success" className="mb-1">
                    %100 Tamamlandı
                  </Badge>
                  <p className="font-display font-bold text-base text-foreground">
                    {c.course.title}
                  </p>
                </div>
                <ClaimCertificateButton courseId={c.course.id} isDemo={session.isDemo} />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Earned Certificates */}
      {certificates.length === 0 ? (
        <div className="p-12 rounded-3xl border border-border/70 bg-card text-center space-y-4">
          <Award className="h-10 w-10 text-muted-foreground mx-auto" />
          <h2 className="font-display font-bold text-xl text-foreground">
            Henüz Sertifikanız Bulunmuyor
          </h2>
          <p className="text-sm text-muted-foreground max-w-md mx-auto">
            Kayıtlı bir kursun tüm derslerini tamamladığınızda sertifikanızı bu sayfadan tek tıkla
            oluşturabilirsiniz.
          </p>
          <Button asChild className="bg-royal-600 hover:bg-royal-700 text-white rounded-xl">
            <Link href="/ogrenci/kurslarim">Kurslarıma Git</Link>
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {certificates.map((cert) => (
            <div
              key={cert.id}
              className="p-6 rounded-3xl border-2 border-gold-400/40 bg-card shadow-sm flex flex-col justify-between space-y-5"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="w-12 h-12 rounded-2xl bg-gold-50 dark:bg-gold-950 text-gold-600 dark:text-gold-400 flex items-center justify-center">
                    <Award className="h-6 w-6" />
                  </div>
                  {cert.course?.cefr_level && (
                    <Badge variant="gold" className="font-bold">
                      CEFR {cert.course.cefr_level}
                    </Badge>
                  )}
                </div>

                <div>
                  <h2 className="font-display font-bold text-lg text-foreground leading-snug">
                    {cert.course?.title || 'Kurs Başarı Sertifikası'}
                  </h2>
                  <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground mt-2">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {formatDate(cert.issued_at)}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono font-bold text-foreground">
                      <ShieldCheck className="h-3.5 w-3.5 text-green-600" />
                      {cert.verification_id}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2.5 pt-3 border-t border-border/60">
                <Button
                  asChild
                  size="sm"
                  className="bg-royal-600 hover:bg-royal-700 text-white rounded-xl font-bold flex-1"
                >
                  <Link
                    href={`/sertifika/${cert.verification_id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <ExternalLink className="h-3.5 w-3.5 mr-1.5" /> Görüntüle / Yazdır
                  </Link>
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
