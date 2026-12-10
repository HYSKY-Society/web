'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import type { Course } from '@/lib/courses'

// Same signed-in check as PublicShellClient: no server or Clerk call.
function hasClerkSession(): boolean {
  return document.cookie.split('; ').some(c => /^__client_uat(_[^=]+)?=[1-9]/.test(c))
}

export default function CourseGrid({ allCourses }: { allCourses: Course[] }) {
  const mine = useSearchParams().get('view') === 'mine'
  const [signedIn, setSignedIn] = useState(false)
  const [owned, setOwned] = useState<string[] | null>(null)

  useEffect(() => { setSignedIn(hasClerkSession()) }, [])
  useEffect(() => {
    if (!mine || owned) return
    fetch('/api/me/access?courses=1', { cache: 'no-store' })
      .then(r => (r.ok ? r.json() : { courseSlugs: [] }))
      .then(d => setOwned(d.courseSlugs ?? []))
      .catch(() => setOwned([]))
  }, [mine, owned])

  const courses = mine ? allCourses.filter(c => owned?.includes(c.slug)) : allCourses
  const tab = (active: boolean) =>
    `px-4 py-2 rounded-full text-sm font-semibold transition-colors ${active ? 'bg-[#5d00f5]' : 'border border-white/15 text-white/60 hover:text-white'}`

  return (
    <>
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-1.5">{mine ? 'My Courses' : signedIn ? 'Course Catalog' : 'Courses'}</h1>
        <p className="text-white/40">{mine ? 'Courses you have purchased.' : 'Hydrogen aviation courses from HySky Society.'}</p>
        {signedIn && (
          <div className="flex gap-2 mt-5">
            <Link href="/courses" className={tab(!mine)} style={!mine ? { color: '#fff' } : undefined}>Course Catalog</Link>
            <Link href="/courses?view=mine" className={tab(mine)} style={mine ? { color: '#fff' } : undefined}>My Courses</Link>
          </div>
        )}
      </div>

      {mine && owned === null && <p className="text-white/40">Loading your courses…</p>}
      {mine && owned !== null && courses.length === 0 && (
        <p className="text-white/50">You haven&apos;t purchased any courses yet. <Link href="/courses" className="underline hover:text-white">Browse the catalog</Link>.</p>
      )}

      <div className="grid sm:grid-cols-2 gap-6">
          {courses.map((course) => (
            <Link
              key={course.slug}
              href={course.externalLink ?? (mine ? `/courses/${course.slug}/content` : `/courses/${course.slug}`)}
              target={course.externalLink ? '_blank' : undefined}
              rel={course.externalLink ? 'noopener noreferrer' : undefined}
              className="group relative overflow-hidden bg-white/5 border border-white/10 rounded-2xl p-7 transition-all hover:bg-white/8 hover:scale-[1.01] hover:shadow-xl"
            >
              <div
                className="absolute top-0 right-0 w-40 h-40 rounded-full blur-3xl opacity-10 group-hover:opacity-20 transition-opacity"
                style={{ backgroundColor: course.accent }}
              />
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
                <div
                  className="course-category-badge inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider mb-4 px-2.5 py-1 rounded-full"
                  style={{ backgroundColor: `color-mix(in srgb, ${course.accent} 14.5098%, transparent)`, color: course.accentLight }}
                >
                  {course.badge}
                </div>
                <h2 className="font-bold text-lg text-white mb-2 leading-snug">
                  {course.title}
                </h2>
                <p className="text-white/45 text-sm leading-relaxed mb-5">{course.tagline}</p>
                <div
                  className="flex items-center gap-1 text-sm font-medium transition-colors"
                  style={{ color: course.accent === '#5d00f5' ? course.accentLight : course.accent }}
                >
                  View course{' '}
                  <span className="group-hover:translate-x-1 transition-transform inline-block">→</span>
                </div>
              </div>
            </Link>
          ))}
      </div>
    </>
  )
}
