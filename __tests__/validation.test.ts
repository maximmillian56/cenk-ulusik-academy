import {
  applicationSchema,
  blogSchema,
  courseSchema,
  questionSchema,
  siteSettingsSchema,
} from '../src/lib/validation'
import { getPublicPlacementQuestions } from '../src/lib/placement'
import { checkRateLimitMemory, _resetRateLimitMemory } from '../src/lib/rate-limit'

describe('Validation, Placement Security & Rate Limiter Tests', () => {
  test('applicationSchema validates CEFR levels and requires KVKK consent', () => {
    const ok = applicationSchema.safeParse({
      full_name: 'Ahmet Yılmaz',
      email: 'ahmet@example.com',
      english_level: 'B1',
      privacy_consent: true,
    })
    expect(ok.success).toBe(true)

    const badLevel = applicationSchema.safeParse({
      full_name: 'Ahmet Yılmaz',
      email: 'ahmet@example.com',
      english_level: 'B1 Orta',
      privacy_consent: true,
    })
    expect(badLevel.success).toBe(false)

    const noConsent = applicationSchema.safeParse({
      full_name: 'Ahmet Yılmaz',
      email: 'ahmet@example.com',
      english_level: 'unknown',
      privacy_consent: false,
    })
    expect(noConsent.success).toBe(false)
  })

  test('courseSchema supports is_free and cover_image_url', () => {
    const parsed = courseSchema.safeParse({
      title: 'A1 Başlangıç',
      slug: 'a1-baslangic',
      category: 'beginner',
      status: 'published',
      visibility: 'public',
      enrollment_open: true,
      certificate_enabled: true,
      is_featured: true,
      is_free: true,
      cover_image_url: 'https://images.unsplash.com/photo-1',
    })
    expect(parsed.success).toBe(true)
    if (parsed.success) {
      expect(parsed.data.is_free).toBe(true)
      expect(parsed.data.cover_image_url).toBe('https://images.unsplash.com/photo-1')
    }
  })

  test('questionSchema rejects duplicate options', () => {
    const dup = questionSchema.safeParse({
      quiz_id: '88888888-8888-8888-8888-888888888881',
      question_text: 'Choose the right verb',
      options: ['is', 'is', 'are', 'am'],
      correct_index: 0,
    })
    expect(dup.success).toBe(false)
  })

  test('blogSchema safely handles invalid published_at without throwing', () => {
    const parsed = blogSchema.safeParse({
      title: 'İngilizce Rehberi',
      slug: 'ingilizce-rehberi',
      is_published: true,
      published_at: 'not-a-valid-date',
    })
    expect(parsed.success).toBe(true)
    if (parsed.success) {
      expect(parsed.data.published_at).toBeNull()
    }
  })

  test('siteSettingsSchema validates email and defaults', () => {
    const ok = siteSettingsSchema.safeParse({
      email: 'info@cenkulusik.com',
      teacher_bio: 'On yılı aşkın süredir İngilizce eğitmenliği yapmaktadır.',
    })
    expect(ok.success).toBe(true)
  })

  test('getPublicPlacementQuestions never exposes answer key or explanations', () => {
    const questions = getPublicPlacementQuestions()
    expect(questions.length).toBe(12)
    for (const q of questions) {
      expect('correct_option_id' in q).toBe(false)
      expect('explanation' in q).toBe(false)
      expect(q.options).toHaveLength(4)
    }
  })

  test('checkRateLimitMemory enforces window limit and resets after window', () => {
    _resetRateLimitMemory()
    const t0 = 1_700_000_000_000
    expect(checkRateLimitMemory('k', 2, 60, t0)).toBe(true)
    expect(checkRateLimitMemory('k', 2, 60, t0 + 1000)).toBe(true)
    expect(checkRateLimitMemory('k', 2, 60, t0 + 2000)).toBe(false)
    expect(checkRateLimitMemory('k', 2, 60, t0 + 61_000)).toBe(true)
  })
})
