import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Cenk Uluşık English Academy',
    short_name: 'Cenk Uluşık Academy',
    description: 'İngilizceyi Sadece Öğrenme, Özgüvenle Konuş! Online İngilizce öğrenme platformu.',
    start_url: '/',
    display: 'standalone',
    background_color: '#F8FAFC',
    theme_color: '#0B1530',
    lang: 'tr',
  }
}
