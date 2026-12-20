'use client'
import { useEffect } from 'react'

// Shown when a logged-out visitor clicks Register or Enroll: every buyer needs at least a
// free account, so their Zeffy purchase (same email) unlocks the course. After logging in
// they come back to the same page with ?register=1, which reopens checkout.
export default function LoginFirst({ onClose }: { onClose: () => void }) {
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
