'use client'

import * as React from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { Search, SlidersHorizontal, BookOpen } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { CourseCard } from '@/components/course/course-card'
import { COURSE_CATEGORIES, CEFR_LEVELS } from '@/lib/utils'
import type { PublicCourse } from '@/services/catalog'

interface CourseCatalogClientProps {
  courses: PublicCourse[]
}

export function CourseCatalogClient({ courses }: CourseCatalogClientProps) {
  const searchParams = useSearchParams()
  const router = useRouter()

  const initialLevel = searchParams.get('seviye') || 'Tümü'
  const initialCategory = searchParams.get('kategori') || 'Tümü'
  const initialQuery = searchParams.get('q') || ''

  const [selectedLevel, setSelectedLevel] = React.useState(initialLevel)
  const [selectedCategory, setSelectedCategory] = React.useState(initialCategory)
  const [searchQuery, setSearchQuery] = React.useState(initialQuery)

  React.useEffect(() => {
    const paramLevel = searchParams.get('seviye')
    if (paramLevel) setSelectedLevel(paramLevel)
  }, [searchParams])

  const updateUrl = (level: string, category: string, q: string) => {
    const params = new URLSearchParams()
    if (level !== 'Tümü') params.set('seviye', level)
    if (category !== 'Tümü') params.set('kategori', category)
    if (q.trim()) params.set('q', q.trim())
    const qs = params.toString()
    router.replace(qs ? `/kurslar?${qs}` : '/kurslar', { scroll: false })
  }

  const handleLevelChange = (level: string) => {
    setSelectedLevel(level)
    updateUrl(level, selectedCategory, searchQuery)
  }

  const handleCategoryChange = (cat: string) => {
    setSelectedCategory(cat)
    updateUrl(selectedLevel, cat, searchQuery)
  }

  const filteredCourses = React.useMemo(() => {
    return courses.filter((course) => {
      const matchLevel = selectedLevel === 'Tümü' || course.cefr_level === selectedLevel
      const matchCategory = selectedCategory === 'Tümü' || course.category === selectedCategory
      const q = searchQuery.trim().toLocaleLowerCase('tr')
      const matchQuery =
        !q ||
        course.title.toLocaleLowerCase('tr').includes(q) ||
        (course.short_description ?? '').toLocaleLowerCase('tr').includes(q)
      return matchLevel && matchCategory && matchQuery
    })
  }, [courses, selectedLevel, selectedCategory, searchQuery])

  const resetFilters = () => {
    setSelectedLevel('Tümü')
    setSelectedCategory('Tümü')
    setSearchQuery('')
    router.replace('/kurslar', { scroll: false })
  }

  const availableCategories = React.useMemo(() => {
    const set = new Set(courses.map((c) => c.category))
    return Array.from(set)
  }, [courses])

  return (
    <div className="space-y-8">
      {/* Search & Filter Bar */}
      <div className="p-5 sm:p-6 rounded-3xl border border-border/70 bg-card shadow-sm space-y-5">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              id="course-search"
              name="q"
              type="search"
              aria-label="Kurs adı veya konu ara"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Kurs adı veya konu ara (örn: Speaking, A1, Gramer)..."
              className="pl-10 rounded-xl h-11"
            />
          </div>
          {availableCategories.length > 0 && (
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-muted-foreground shrink-0 hidden sm:block" />
              <select
                id="course-category-filter"
                name="kategori"
                aria-label="Kategori filtresi"
                value={selectedCategory}
                onChange={(e) => handleCategoryChange(e.target.value)}
                className="flex h-11 rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="Tümü">Tüm Kategoriler</option>
                {availableCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {COURSE_CATEGORIES[cat] || cat}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-muted-foreground mr-1">CEFR Seviyesi:</span>
          {['Tümü', ...CEFR_LEVELS].map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => handleLevelChange(lvl)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all ${
                selectedLevel === lvl
                  ? 'bg-royal-600 text-white shadow-sm'
                  : 'bg-muted text-muted-foreground hover:text-foreground hover:bg-muted/80'
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>
      </div>

      {/* Results count */}
      <div className="flex items-center justify-between text-xs sm:text-sm text-muted-foreground">
        <span>
          <strong className="text-foreground">{filteredCourses.length}</strong> kurs listeleniyor
        </span>
        {(selectedLevel !== 'Tümü' || selectedCategory !== 'Tümü' || searchQuery) && (
          <Button type="button" variant="ghost" size="sm" onClick={resetFilters}>
            Filtreleri Temizle
          </Button>
        )}
      </div>

      {/* Course Grid */}
      {filteredCourses.length === 0 ? (
        <div className="p-12 rounded-3xl border border-border/60 bg-card text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-muted flex items-center justify-center mx-auto text-muted-foreground">
            <BookOpen className="h-7 w-7" />
          </div>
          <h2 className="font-display font-bold text-xl text-foreground">
            Aradığınız Kriterlere Uygun Kurs Bulunamadı
          </h2>
          <p className="text-sm text-muted-foreground max-w-md mx-auto">
            Farklı bir seviye veya arama kelimesi deneyebilir ya da tüm kursları görüntüleyebilirsiniz.
          </p>
          <Button type="button" variant="outline" className="rounded-xl" onClick={resetFilters}>
            Tüm Kursları Göster
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredCourses.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      )}
    </div>
  )
}
