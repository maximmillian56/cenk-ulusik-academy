import Link from 'next/link'
import { GraduationCap, Home, BookOpen, Compass } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function NotFound() {
  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-16 bg-background">
      <div className="max-w-lg w-full text-center space-y-6 p-8 sm:p-12 rounded-3xl border border-border/60 bg-card shadow-lg">
        <div className="w-16 h-16 rounded-2xl bg-royal-50 dark:bg-royal-950 text-royal-600 dark:text-royal-400 flex items-center justify-center mx-auto">
          <Compass className="h-8 w-8" />
        </div>
        <div className="space-y-2">
          <p className="text-sm font-bold uppercase tracking-widest text-royal-600 dark:text-royal-400">
            Hata 404
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-foreground">
            Sayfa Bulunamadı
          </h1>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Aradığınız sayfa taşınmış, kaldırılmış ya da adres hatalı yazılmış olabilir.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
          <Button asChild className="bg-royal-600 hover:bg-royal-700 text-white rounded-xl font-bold">
            <Link href="/">
              <Home className="h-4 w-4 mr-1.5" />
              Ana Sayfaya Dön
            </Link>
          </Button>
          <Button asChild variant="outline" className="rounded-xl font-bold">
            <Link href="/kurslar">
              <BookOpen className="h-4 w-4 mr-1.5" />
              Kursları İncele
            </Link>
          </Button>
        </div>
        <div className="pt-4 border-t border-border/60 flex items-center justify-center gap-2 text-xs text-muted-foreground">
          <GraduationCap className="h-4 w-4 text-gold-500" />
          <span>Cenk Uluşık English Academy</span>
        </div>
      </div>
    </div>
  )
}
