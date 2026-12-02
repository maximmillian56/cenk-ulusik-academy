import {
  resolveHighestRole,
  hasPermission,
  canAccessArea,
  areaForPath,
  canAssignRole,
  canViewLesson,
  safeRedirectPath,
} from '../src/lib/authz'

describe('Authorization (RBAC) & Redirect Safety Tests', () => {
  test('resolveHighestRole picks highest privilege and ignores unknown strings', () => {
    expect(resolveHighestRole([])).toBe('student')
    expect(resolveHighestRole(['student'])).toBe('student')
    expect(resolveHighestRole(['student', 'teacher'])).toBe('teacher')
    expect(resolveHighestRole(['student', 'admin', 'teacher'])).toBe('admin')
    expect(resolveHighestRole(['superadmin', 'unknown'])).toBe('student')
  })

  test('hasPermission enforces strict admin vs teacher vs student boundaries', () => {
    expect(hasPermission('student', 'course:manage')).toBe(false)
    expect(hasPermission('teacher', 'course:manage')).toBe(true)
    expect(hasPermission('teacher', 'role:assign')).toBe(false)
    expect(hasPermission('teacher', 'settings:manage')).toBe(false)
    expect(hasPermission('admin', 'role:assign')).toBe(true)
    expect(hasPermission('admin', 'settings:manage')).toBe(true)
  })

  test('canAccessArea and areaForPath protect student and admin zones', () => {
    expect(areaForPath('/')).toBe('public')
    expect(areaForPath('/kurslar')).toBe('public')
    expect(areaForPath('/ogrenci')).toBe('student')
    expect(areaForPath('/ogrenci/panel')).toBe('student')
    expect(areaForPath('/admin')).toBe('admin')
    expect(areaForPath('/admin/panel')).toBe('admin')

    expect(canAccessArea('guest', 'student')).toBe(false)
    expect(canAccessArea('student', 'student')).toBe(true)
    expect(canAccessArea('student', 'admin')).toBe(false)
    expect(canAccessArea('teacher', 'admin')).toBe(true)
    expect(canAccessArea('admin', 'admin')).toBe(true)
  })

  test('canAssignRole blocks self-escalation and non-admin callers', () => {
    expect(canAssignRole('admin', 'u1', 'u1', 'student')).toBe(false)
    expect(canAssignRole('teacher', 'u1', 'u2', 'admin')).toBe(false)
    expect(canAssignRole('admin', 'u1', 'u2', 'guest')).toBe(false)
    expect(canAssignRole('admin', 'u1', 'u2', 'teacher')).toBe(true)
  })

  test('canViewLesson enforces enrollment and preview rules', () => {
    expect(canViewLesson({ role: 'student', isPreview: false, isPublished: true, enrollmentStatus: null })).toBe(false)
    expect(canViewLesson({ role: 'student', isPreview: true, isPublished: true, enrollmentStatus: null })).toBe(true)
    expect(canViewLesson({ role: 'student', isPreview: true, isPublished: false, enrollmentStatus: 'active' })).toBe(false)
    expect(canViewLesson({ role: 'student', isPreview: false, isPublished: true, enrollmentStatus: 'active' })).toBe(true)
    expect(canViewLesson({ role: 'student', isPreview: false, isPublished: true, enrollmentStatus: 'suspended' })).toBe(false)
    expect(canViewLesson({ role: 'admin', isPreview: false, isPublished: false, enrollmentStatus: null })).toBe(true)
  })

  test('safeRedirectPath blocks open redirect attacks', () => {
    expect(safeRedirectPath('/ogrenci/kurslarim')).toBe('/ogrenci/kurslarim')
    expect(safeRedirectPath('//evil.com')).toBe('/ogrenci/panel')
    expect(safeRedirectPath('https://evil.com')).toBe('/ogrenci/panel')
    expect(safeRedirectPath('/\\evil.com')).toBe('/ogrenci/panel')
    expect(safeRedirectPath(null, '/')).toBe('/')
  })
})
