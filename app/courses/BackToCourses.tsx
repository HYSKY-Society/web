'use client'

import Link from 'next/link'
import { useClerkSignedIn } from '@/app/components/useClerkSignedIn'

// Visitors have one page (About Us, with the course list); members go to the Course Catalog.
export default function BackToCourses({ className, label = '← All HySky courses' }: { className: string; label?: string }) {
  const signedIn = useClerkSignedIn()
  return <Link href={signedIn ? '/courses' : '/about#courses'} className={className}>{label}</Link>
}
