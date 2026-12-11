import 'server-only'
import type { CourseLesson } from './course-lesson'
import { h2CertificationLessons } from './h2-certification-course'
import { h2SafetyLessons } from './h2-safety-course'
import { h2PolicyLessons, h2PolicyGuidebook, h2PolicyReadingMaterials } from './h2-policy-course'
import type { ReadingMaterial } from './courses'

// Paid course content (videos, slides). Server-only so links never reach the public site.
// To add a course: add its public info to lib/courses.ts, then add one entry here.
export type CourseContent = {
  label: string            // badge on the content page, e.g. '🛡️ Safety Course'
  summary: string          // line under the title
  completion: string       // "Upon Completion" text
  accentHover?: string
  complete?: string        // color for finished lessons (defaults to the course's light accent)
  lessons: CourseLesson[]
  guidebook?: { title: string; url: string }
  readingMaterials?: ReadingMaterial[]  // paid-only links shown on the content page
}

export const courseContent: Record<string, CourseContent> = {
  'h2-aircraft-certification': {
    label: 'Certification Course',
    summary: '8 lessons · 12 classroom hours · Certificate of Completion',
    completion: '12 classroom hours · 1.2 CEU · 12 PDH · Certificate of Completion',
    accentHover: '#5a3fb0',
    complete: 'rgb(var(--accent-teal))',
    lessons: h2CertificationLessons,
  },
  'h2-safety-for-aviation': {
    label: 'Safety Course',
    summary: '6 lectures · 12 classroom hours · 1.2 CEU · 12 PDH · Certificate of Completion',
    completion: '12 classroom hours · 1.2 CEU · 12 PDH · Certificate of Completion',
    accentHover: 'rgb(var(--accent-deep))',
    lessons: h2SafetyLessons,
  },
  'h2-aviation-policy': {
    label: 'Policy Course',
    summary: '6 lectures · 12 classroom hours · Certificate of Completion',
    completion: '12 classroom hours · 1.2 CEU · 12 PDH · Certificate of Completion',
    accentHover: '#453b5f',
    lessons: h2PolicyLessons,
    guidebook: h2PolicyGuidebook,
    readingMaterials: h2PolicyReadingMaterials,
  },
}

export function getCourseContent(slug: string): CourseContent | undefined {
  return courseContent[slug]
}
