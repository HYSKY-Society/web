import Image from 'next/image'
import Link from 'next/link'
import type { Course } from '@/lib/courses'

// One course card, shared by the Courses page and the About Us page.
// variant "brand" = About Us look (Mist, neumorphic, fixed colors); default = Courses page look.
export default function CourseCard({ course, mine = false, variant = 'default' }: { course: Course; mine?: boolean; variant?: 'default' | 'brand' }) {
  const brand = variant === 'brand'
  const directExternalLink = course.externalLandingPage ? undefined : course.externalLink
  return (
    <Link
      href={directExternalLink ?? (mine ? `/courses/${course.slug}/content` : `/courses/${course.slug}`)}
      target={directExternalLink ? '_blank' : undefined}
      rel={directExternalLink ? 'noopener noreferrer' : undefined}
      className={brand
        ? 'group relative overflow-hidden rounded-[24px] bg-gradient-to-br from-[#f3f4ff] to-[#e9ecfb] p-7 shadow-[8px_8px_20px_rgba(69,59,95,.2),-8px_-8px_20px_#ffffff] transition-transform hover:-translate-y-0.5'
        : 'group relative overflow-hidden bg-white/5 border border-white/10 rounded-2xl p-7 transition-all hover:bg-white/8'}
    >
      <div className="relative">
        {course.image && (
          <div className="-mx-7 -mt-7 mb-5 h-36 overflow-hidden border-b border-white/10 bg-black/20 sm:h-40">
            <Image
              src={course.image}
              alt={course.imageAlt ?? course.title}
              width={1920}
              height={1080}
              className="h-full w-full object-cover"
            />
          </div>
        )}
        <h3 className={`font-bold text-lg mb-2 leading-snug ${brand ? 'text-[#453b5f]' : 'text-white'}`}>
          {course.title}
        </h3>
        <p className={`text-sm leading-relaxed mb-5 ${brand ? 'text-[#2a2540]/80' : 'text-white/45'}`}>{course.tagline}</p>
        <div
          className={`flex items-center gap-1 text-sm font-semibold transition-colors ${brand ? 'text-[#5a3fb0]' : course.accent === '#6b4fd8' ? 'text-accent-cyan' : ''}`}
          style={brand || course.accent === '#6b4fd8' ? undefined : { color: course.accent }}
        >
          View course{' '}
          <span className="group-hover:translate-x-1 transition-transform inline-block">→</span>
        </div>
      </div>
    </Link>
  )
}
