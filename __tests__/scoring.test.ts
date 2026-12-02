import { calculateProgress, slugify, generateVerificationId, formatDuration } from '../src/lib/utils'
import {
  scoreAnswers,
  estimatePlacementLevel,
  isTimeExpired,
  attemptsRemaining,
  type AnswerKeyItem,
} from '../src/lib/scoring'

describe('Scoring and Utils Helper Tests', () => {
  test('calculateProgress calculates exact percentage', () => {
    expect(calculateProgress(0, 10)).toBe(0)
    expect(calculateProgress(5, 10)).toBe(50)
    expect(calculateProgress(10, 10)).toBe(100)
    expect(calculateProgress(1, 3)).toBe(33)
    expect(calculateProgress(0, 0)).toBe(0)
  })

  test('slugify converts Turkish characters to clean url slugs', () => {
    expect(slugify('İngilizce Öğrenme Rehberi')).toBe('ingilizce-ogrenme-rehberi')
    expect(slugify('Çalışma Şevki & Başarı!')).toBe('calisma-sevki-basari')
    expect(slugify('Cenk Uluşık English Academy')).toBe('cenk-ulusik-english-academy')
  })

  test('generateVerificationId produces 12 alphanumeric characters', () => {
    const id = generateVerificationId()
    expect(id).toHaveLength(12)
    expect(/^[A-Z0-9]+$/.test(id)).toBe(true)
  })

  test('formatDuration formats minutes and hours properly', () => {
    expect(formatDuration(0)).toBe('0:00')
    expect(formatDuration(65)).toBe('1:05')
    expect(formatDuration(3661)).toBe('1:01:01')
  })

  test('scoreAnswers scores accurately and checks passing threshold', () => {
    const key: AnswerKeyItem[] = [
      { questionId: 'q1', correctOptionId: 'a' },
      { questionId: 'q2', correctOptionId: 'b' },
      { questionId: 'q3', correctOptionId: 'c' },
      { questionId: 'q4', correctOptionId: 'd' },
    ]
    const pass = scoreAnswers(key, { q1: 'a', q2: 'b', q3: 'c', q4: 'x' }, 70)
    expect(pass.correct).toBe(3)
    expect(pass.total).toBe(4)
    expect(pass.percentage).toBe(75)
    expect(pass.passed).toBe(true)

    const fail = scoreAnswers(key, { q1: 'a', q2: 'x', q3: null }, 70)
    expect(fail.correct).toBe(1)
    expect(fail.percentage).toBe(25)
    expect(fail.passed).toBe(false)
  })

  test('estimatePlacementLevel advances only when lower levels are reached', () => {
    const key: AnswerKeyItem[] = [
      { questionId: '1', correctOptionId: 'a', level: 'A1' },
      { questionId: '2', correctOptionId: 'a', level: 'A1' },
      { questionId: '3', correctOptionId: 'a', level: 'A2' },
      { questionId: '4', correctOptionId: 'a', level: 'A2' },
      { questionId: '5', correctOptionId: 'a', level: 'B1' },
      { questionId: '6', correctOptionId: 'a', level: 'B1' },
      { questionId: '7', correctOptionId: 'a', level: 'B2' },
      { questionId: '8', correctOptionId: 'a', level: 'B2' },
    ]
    expect(estimatePlacementLevel(key, {})).toBe('A1')
    expect(estimatePlacementLevel(key, { '1': 'a', '2': 'a', '3': 'a', '4': 'a' })).toBe('A2')
    // Getting B2 right while missing A2 should not jump to B2
    expect(estimatePlacementLevel(key, { '1': 'a', '2': 'a', '7': 'a', '8': 'a' })).toBe('A1')
    expect(
      estimatePlacementLevel(key, {
        '1': 'a',
        '2': 'a',
        '3': 'a',
        '4': 'a',
        '5': 'a',
        '6': 'a',
        '7': 'a',
        '8': 'a',
      })
    ).toBe('B2')
  })

  test('isTimeExpired and attemptsRemaining handle untimed / unlimited cases', () => {
    const start = new Date('2026-01-01T10:00:00Z')
    expect(isTimeExpired(start, 0, new Date('2026-01-01T12:00:00Z'))).toBe(false)
    expect(isTimeExpired(start, 10, new Date('2026-01-01T10:09:59Z'))).toBe(false)
    expect(isTimeExpired(start, 10, new Date('2026-01-01T10:10:01Z'))).toBe(true)

    expect(attemptsRemaining(0, 5)).toBeNull()
    expect(attemptsRemaining(3, 1)).toBe(2)
    expect(attemptsRemaining(3, 5)).toBe(0)
  })
})
