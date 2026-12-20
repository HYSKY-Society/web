'use client'
import { useEffect, useState } from 'react'
import { useAuth } from '@clerk/nextjs'
import { ZeffyModal } from '@/components/ZeffyModal'
import LoginFirst from '@/components/LoginFirst'
import { useCheckoutUnlock, CHECKOUT_PENDING_TEXT } from '@/components/useCheckoutUnlock'

// Set when the page loads with ?register=1 (back from logging in). Kept outside the component
// because signed-in members' pages swap to the member layout once, which remounts this button.
let pendingCheckout = false

// Register for a live workshop. Buyers must log in or create a free account first,
// so their Zeffy purchase (same email) unlocks the buyers-only page.
// Signed out: a small pop-up says to log in or create an account, then they come back with ?register=1.
// Signed in: open the Zeffy checkout in a pop-up. Without JavaScript the link opens Zeffy itself.
export default function WorkshopRegisterButton({
  href,
  courseSlug,
  title,
  className,
  children,
  autoOpen = false,
}: {
  href: string
  courseSlug: string
  title: string
  className: string
  children: React.ReactNode
  autoOpen?: boolean // only one button per page should reopen checkout after sign-in
}) {
  const { isLoaded, isSignedIn } = useAuth()
  const [open, setOpen] = useState(false)
  const [needsLogin, setNeedsLogin] = useState(false)
  const { checkAfterCheckout, pending } = useCheckoutUnlock(courseSlug, `/courses/${courseSlug}/content`)
  const embedUrl = href.replace('zeffy.com/en-US/ticketing/', 'zeffy.com/en-US/embed/ticketing/')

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

  return (
    <>
      <a
        href={href}
        className={className}
        onClick={(e) => {
          e.preventDefault()
          if (isLoaded && !isSignedIn) {
            setNeedsLogin(true)
            return
          }
          setOpen(true)
        }}
      >
        {children}
      </a>
      {pending && <p role="status" className="mt-3 basis-full text-sm font-medium text-current opacity-80">{CHECKOUT_PENDING_TEXT}</p>}
      {needsLogin && <LoginFirst onClose={() => setNeedsLogin(false)} />}
      <ZeffyModal isOpen={open} onClose={() => { pendingCheckout = false; setOpen(false); void checkAfterCheckout() }} title={title} options={[{ label: title, icon: '', embedUrl }]} />
    </>
  )
}
