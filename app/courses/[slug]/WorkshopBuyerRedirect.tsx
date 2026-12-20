'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useMemberData } from '@/app/components/MemberDataContext'
import { useClerkSignedIn } from '@/app/components/useClerkSignedIn'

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

// Only logged-out visitors need "Already registered?": signed-in buyers are sent to their page above.
export function AlreadyRegisteredLink({ slug, className }: { slug: string; className: string }) {
  const signedIn = useClerkSignedIn()
  if (signedIn) return null
  return (
    <Link href={`/courses/${slug}/content`} className={className}>
      Already registered? Log in to open your workshop page →
    </Link>
  )
}
