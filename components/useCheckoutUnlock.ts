'use client'

import { useCallback, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'

// After someone closes a course's Zeffy checkout, check up to 3 times over about 8 seconds
// whether the purchase has reached us (Zeffy tells the site a few seconds after paying).
// If it has, open the course; if not, `pending` shows a short "refresh in a minute" note.
// Nothing runs while checkout is open or for people who never open it.
export function useCheckoutUnlock(courseSlug: string, contentPath: string) {
  const router = useRouter()
  const [pending, setPending] = useState(false)
  const running = useRef(false)

  const checkAfterCheckout = useCallback(async () => {
    if (running.current) return
    running.current = true
    try {
      for (let attempt = 0; attempt < 3; attempt++) {
        if (attempt) await new Promise((resolve) => setTimeout(resolve, 4000))
        const res = await fetch(`/api/courses/${encodeURIComponent(courseSlug)}/access`, { cache: 'no-store' }).catch(() => null)
        if (res?.status === 401) return // logged out: nothing to unlock here
        if (!res?.ok) continue
        const { hasAccess } = (await res.json()) as { hasAccess?: boolean }
        if (hasAccess) {
          router.replace(contentPath)
          return
        }
      }
      setPending(true)
    } finally {
      running.current = false
    }
  }, [courseSlug, contentPath, router])

  return { checkAfterCheckout, pending }
}

export const CHECKOUT_PENDING_TEXT = 'Just paid? Your course unlocks within a minute. Refresh this page to open it.'
