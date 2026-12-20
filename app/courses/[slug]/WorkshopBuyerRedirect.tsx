'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useMemberData } from '@/app/components/MemberDataContext'

// Members who already bought go straight to their workshop page. Uses the menu data the
// page already loads for signed-in members, so it adds no extra request.
export function WorkshopBuyerRedirect({ slug }: { slug: string }) {
  const member = useMemberData()
  const router = useRouter()
  const bought = member?.enrolledCourseSlugs.includes(slug) ?? false
  useEffect(() => {
    if (bought) router.replace(`/courses/${slug}/content`)
  }, [bought, router, slug])
  return null
}

