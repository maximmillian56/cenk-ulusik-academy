import type { Metadata } from 'next'
import { GraduationCap, CheckCircle, ShieldAlert } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { getPublicSiteSettings } from '@/services/catalog'

export const metadata: Metadata = {
  title: 'Cenk Uluşık Hakkında — İngilizce Öğretmeni & Akademi Kurucusu',
  description:
    'Cenk Uluşık English Academy (Cenk English) kurucusu Cenk Uluşık hakkında bilgi edinin. Çevirisiz düşünme, chunking ve aktif İngilizce konuşma metodolojisi.',
  keywords: [
    'Cenk Uluşık',
    'Cenk English',
    'İngilizce öğretmeni',
    'online İngilizce özel ders',
    'İngilizce konuşma metodolojisi',
  ],
  alternates: {
    canonical: '/hakkimda',
  },
}

export default async function AboutPage() {
  const settings = await getPublicSiteSettings()
  const { teacher } = settings

  return (
    <div className="py-16 lg:py-24">
      <div className="container-custom">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-12">
            <Badge variant="outline" className="text-royal-600 border-royal-600/30 mb-3 px-3 py-1">
              Eğitmen & Kurucu
            </Badge>
            <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-foreground tracking-tight">
              {teacher.name}
            </h1>
            <p className="text-xl text-royal-600 dark:text-royal-400 font-semibold mt-2">
              {teacher.title}
            </p>
          </div>

          <div className="p-8 sm:p-12 rounded-3xl gradient-navy text-white text-center mb-12 relative overflow-hidden shadow-xl">
            <div className="w-28 h-28 rounded-full bg-white/10 border-2 border-gold-400/40 flex items-center justify-center mx-auto mb-4 backdrop-blur-md">
              <GraduationCap className="w-14 h-14 text-gold-400" />
            </div>
            <h2 className="font-display font-bold text-2xl">{teacher.name}</h2>
            <p className="text-gold-400 font-medium text-sm mt-1">
              &ldquo;İngilizceyi Sadece Öğrenme, Özgüvenle Konuş!&rdquo;
            </p>
          </div>

          <div className="space-y-6 text-foreground/90 leading-relaxed">
            <h2 className="font-display text-2xl font-bold text-foreground">
              Öğretim Felsefemiz
            </h2>
            <p>{teacher.bio}</p>
            <p>
              Cenk Uluşık English Academy olarak misyonumuz, öğrencilere teorik kurallar yığını
              sunmak yerine, dili doğal reflekslerle kullanabilecekleri iletişimsel bir zemin
              oluşturmaktır.
            </p>

            <h2 className="font-display text-2xl font-bold text-foreground pt-4">
              Eğitim Metodolojimiz
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-6">
              {[
                { title: 'Bağlamsal Öğrenme', desc: 'Kelimeleri listelerden değil, gerçek hayat hikayelerinden öğrenin.' },
                { title: 'Çevirisiz Konuşma', desc: 'Beyninizde Türkçe aracı olmadan doğrudan İngilizce düşünün.' },
                { title: 'Aktif Geri Bildirim', desc: 'Her modül sonu testlerle anında başarı ve eksik analizi.' },
                { title: 'Özgüven İnşası', desc: 'Hata yapmaktan korkmayan, akıcı bir konuşma psikolojisi edinin.' },
              ].map((m, i) => (
                <div key={i} className="p-5 rounded-2xl bg-card border border-border/80 shadow-sm">
                  <div className="flex items-center gap-2 font-bold text-foreground mb-1">
                    <CheckCircle className="h-4 w-4 text-royal-600 shrink-0" />
                    <span>{m.title}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">{m.desc}</p>
                </div>
              ))}
            </div>

            <div className="p-5 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-200">
              <div className="flex items-start gap-3">
                <ShieldAlert className="h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400 mt-0.5" />
                <div>
                  <h3 className="font-bold text-sm mb-1">Doğrulanmış Bilgi Şeffaflığı</h3>
                  <p className="leading-relaxed">
                    Eğitmen biyografisi ve kurumsal bilgiler yönetici paneli üzerinden dinamik olarak
                    güncellenmektedir. Platformumuzda asılsız veya abartılı başarı iddialarına yer verilmez.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
