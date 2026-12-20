'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useMemberData } from '@/app/components/MemberDataContext'

// Members who already bought a course go straight to its materials page. Uses the menu data the
// page already loads for signed-in members, so it adds no extra request.
export function CourseBuyerRedirect({ slug }: { slug: string }) {
  const member = useMemberData()
  const router = useRouter()
  const bought = member?.enrolledCourseSlugs.includes(slug) ?? false
  useEffect(() => {
    if (bought) router.replace(`/courses/${slug}/content`)
  }, [bought, router, slug])
  return null
}

