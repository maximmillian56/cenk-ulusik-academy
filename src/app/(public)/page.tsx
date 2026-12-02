import { HeroSection } from '@/components/sections/hero-section'
import { TeacherSection } from '@/components/sections/teacher-section'
import { CoursesPreviewSection } from '@/components/sections/courses-preview-section'
import { LearningJourneySection } from '@/components/sections/learning-journey-section'
import { BenefitsSection } from '@/components/sections/benefits-section'
import { VocabDemoSection } from '@/components/sections/vocab-demo-section'
import { PlacementTestCTASection } from '@/components/sections/placement-test-cta-section'
import { TestimonialsSection } from '@/components/sections/testimonials-section'
import { FAQSection } from '@/components/sections/faq-section'
import { ContactCTASection } from '@/components/sections/contact-cta-section'
import {
  getPublicSiteSettings,
  listApprovedTestimonials,
  listPublishedCourses,
} from '@/services/catalog'

export default async function HomePage() {
  const [coursesRes, testimonialsRes, settings] = await Promise.all([
    listPublishedCourses(),
    listApprovedTestimonials(4),
    getPublicSiteSettings(),
  ])

  return (
    <>
      <HeroSection />
      <TeacherSection teacher={settings.teacher} />
      <CoursesPreviewSection courses={coursesRes.items.slice(0, 3)} />
      <LearningJourneySection />
      <BenefitsSection />
      <VocabDemoSection />
      <PlacementTestCTASection />
      <TestimonialsSection testimonials={testimonialsRes.items} />
      <FAQSection />
      <ContactCTASection contact={settings.contact} />
    </>
  )
}
