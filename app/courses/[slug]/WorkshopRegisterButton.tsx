'use client'
import { useEffect, useState } from 'react'
import { useAuth } from '@clerk/nextjs'
import { ZeffyModal } from '@/components/ZeffyModal'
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

function LoginFirst({ onClose }: { onClose: () => void }) {
  const back = typeof window === 'undefined' ? '' : encodeURIComponent(`${window.location.pathname}?register=1`)
  const button = 'inline-flex min-h-11 flex-1 items-center justify-center rounded-full px-5 py-2.5 text-sm font-semibold transition-colors'

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2a2540]/60 p-4" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="login-first-title"
        className="w-full max-w-sm rounded-[28px] bg-[#e4e7fa] p-7 text-center text-[#2a2540] shadow-[10px_10px_24px_rgba(24,17,44,.35)]"
        onClick={(e) => e.stopPropagation()}
      >
        <p id="login-first-title" className="text-lg font-semibold text-[#453b5f]">You must log in or create an account first.</p>
        <p className="mt-2 text-sm text-[#2a2540]/75">Then use the same email when you buy.</p>
        <div className="mt-6 flex gap-3">
          <a href={`/sign-in?redirect_url=${back}`} className={`${button} bg-[#5a3fb0] text-[#fff] hover:bg-[#453b5f]`}>Log in</a>
          <a href={`/sign-up?redirect_url=${back}`} className={`${button} border border-[#5a3fb0] text-[#5a3fb0] hover:bg-[#f1f3ff]`}>Create account</a>
        </div>
        <button type="button" onClick={onClose} className="mt-4 text-sm text-[#453b5f]/80 underline-offset-4 hover:underline">Cancel</button>
      </div>
    </div>
  )
}
