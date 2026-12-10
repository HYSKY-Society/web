'use client'

import { useEffect, useState } from 'react'
import AppTopBar from './AppTopBar'
import PublicSidebar from './PublicSidebar'

// Public pages skip Clerk to stay static and cheap. Clerk's readable
// __client_uat cookie is non-zero while a member is signed in, so the
// header can show the member view without any server or Clerk call.
function hasClerkSession(): boolean {
  return document.cookie.split('; ').some(c => /^__client_uat(_[^=]+)?=[1-9]/.test(c))
}

export default function PublicShellClient({
  children, isLoggedIn,
}: { children: React.ReactNode; isLoggedIn: boolean }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [signedIn, setSignedIn] = useState(isLoggedIn)
  useEffect(() => { if (!isLoggedIn && hasClerkSession()) setSignedIn(true) }, [isLoggedIn])

  return (
    <div className="min-h-screen overflow-x-hidden" style={{ backgroundColor: 'var(--bg-page)' }}>
      <AppTopBar onMenuClick={() => setSidebarOpen(open => !open)} isLoggedIn={signedIn} sidebarOpen={sidebarOpen} />
      <PublicSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} isLoggedIn={signedIn} />
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      <div className="pt-[60px]">
        {children}
      </div>
    </div>
  )
}
