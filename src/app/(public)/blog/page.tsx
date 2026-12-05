import type { Metadata } from 'next'
import { BookOpen } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { DemoBanner } from '@/components/shared/demo-banner'
import { BlogListClient } from '@/features/public/blog-list-client'
import { listPublishedPosts } from '@/services/catalog'

export const metadata: Metadata = {
  title: 'İngilizce Öğrenme Rehberi, Speaking & Gramer Blogu',
  description:
    'İngilizce konuşma teknikleri, gölgeleme (shadowing), kelime hafıza yöntemleri ve ileri gramer ipuçları hakkında Cenk Uluşık tarafından hazırlanan ücretsiz rehber yazılar.',
  keywords: [
    'İngilizce öğrenme rehberi',
    'İngilizce konuşma teknikleri',
    'İngilizce kelime ezberleme yöntemleri',
    'shadowing tekniği',
    'İngilizce blog',
  ],
  alternates: {
    canonical: '/blog',
  },
}

export default async function BlogPage() {
  const { items: posts, isDemo } = await listPublishedPosts()

  return (
    <div className="py-12 md:py-20 bg-background">
      <div className="container-custom space-y-10">
        {isDemo && <DemoBanner />}

        <div className="max-w-2xl space-y-3">
          <Badge variant="royal" className="px-3.5 py-1">
            <BookOpen className="h-3.5 w-3.5 mr-1.5" /> Akademi Blog
          </Badge>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-foreground">
            İngilizce Öğrenme Rehberi
          </h1>
          <p className="text-muted-foreground text-base leading-relaxed">
            Bilimsel dil öğrenme stratejileri, akıcı konuşma egzersizleri ve güncel pratik rehberler.
          </p>
        </div>

        <BlogListClient posts={posts} />
      </div>
    </div>
  )
}
