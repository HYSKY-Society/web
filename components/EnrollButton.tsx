'use client'
import { useEffect, useState } from 'react'
import { useAuth } from '@clerk/nextjs'
import { ZeffyModal } from './ZeffyModal'
import LoginFirst from './LoginFirst'
import { useCheckoutUnlock, CHECKOUT_PENDING_TEXT } from './useCheckoutUnlock'

// Set when the page loads with ?register=1 (back from logging in). Kept outside the component
// because members' pages swap to the member layout once, which remounts this button.
let pendingCheckout = false

interface EnrollButtonProps {
  courseSlug: string
  courseTitle: string
  courseImage?: string
  courseEmbedUrl: string
  contentPath: string
  accent: string
  size?: 'md' | 'lg'
  label?: string
  autoOpen?: boolean // one button per page reopens checkout after logging in (?register=1)
}

export function EnrollButton({
  courseSlug,
  courseTitle,
  courseImage,
  courseEmbedUrl,
  contentPath,
  accent,
  size = 'lg',
  label = 'Enroll Now',
  autoOpen = false,
}: EnrollButtonProps) {
  const [open, setOpen] = useState(false)
  const [needsLogin, setNeedsLogin] = useState(false)
  const { isLoaded, isSignedIn } = useAuth()
  // Every buyer needs at least a free account: logged-out visitors are asked to log in first.
  const openCheckout = () => (isLoaded && !isSignedIn ? setNeedsLogin(true) : setOpen(true))

  useEffect(() => {
    if (!autoOpen || !isLoaded || !isSignedIn) return
    const params = new URLSearchParams(window.location.search)
    if (params.get('register') === '1') {
      pendingCheckout = true
      params.delete('register')
      const rest = params.toString()
      window.history.replaceState(null, '', window.location.pathname + (rest ? `?${rest}` : ''))
    }
    // The return URL is only readable after hydration, so open checkout from the effect.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (pendingCheckout) setOpen(true)
  }, [autoOpen, isLoaded, isSignedIn])

  const { checkAfterCheckout, pending } = useCheckoutUnlock(courseSlug, contentPath)
  const closeCheckout = () => {
    pendingCheckout = false
    setOpen(false)
    void checkAfterCheckout()
  }
  const pendingNote = pending && <p role="status" className="mt-3 text-sm font-medium text-white/70">{CHECKOUT_PENDING_TEXT}</p>

  const textColor = accent === 'rgb(var(--accent-teal))' ? 'solid-theme-accent text-black' : 'text-[#fff]'
  const cls = size === 'lg'
    ? `inline-flex items-center gap-2 ${textColor} font-bold px-10 py-4 rounded-xl transition-all text-base`
    : `inline-flex items-center gap-2 ${textColor} font-semibold px-6 py-3 rounded-xl transition-all text-sm`

  return (
    <>
      <button
        onClick={openCheckout}
        className={cls}
        style={{ backgroundColor: accent, boxShadow: `0 8px 32px color-mix(in srgb, ${accent} 31.3725%, transparent)` }}
      >
        {label} →
      </button>
      {pendingNote}
      {needsLogin && <LoginFirst onClose={() => setNeedsLogin(false)} />}
      <ZeffyModal
        isOpen={open}
        onClose={closeCheckout}
        title={courseTitle}
        heroImage={courseImage}
        heroAccent={accent}
        options={[
          { label: courseTitle, icon: '🎓', embedUrl: courseEmbedUrl },
        ]}
      />
    </>
  )
}
