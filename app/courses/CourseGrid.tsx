'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import type { Course } from '@/lib/courses'
import CourseCard from './CourseCard'
import { useClerkSignedIn } from '@/app/components/useClerkSignedIn'

export default function CourseGrid({ allCourses }: { allCourses: Course[] }) {
  const mine = useSearchParams().get('view') === 'mine'
  const signedIn = useClerkSignedIn()
  const [owned, setOwned] = useState<string[] | null>(null)

  useEffect(() => {
    if (!mine || owned) return
    fetch('/api/me/access?courses=1', { cache: 'no-store' })
      .then(r => (r.ok ? r.json() : { courseSlugs: [] }))
      .then(d => setOwned(d.courseSlugs ?? []))
      .catch(() => setOwned([]))
  }, [mine, owned])

  const courses = mine ? allCourses.filter(c => owned?.includes(c.slug)) : allCourses
  const tab = (active: boolean) =>
    `px-4 py-2 rounded-full text-sm font-semibold transition-colors ${active ? 'bg-[#6b4fd8]' : 'border border-white/15 text-white/60 hover:text-white'}`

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
          {courses.map((course) => <CourseCard key={course.slug} course={course} mine={mine} />)}
      </div>
    </>
  )
}
