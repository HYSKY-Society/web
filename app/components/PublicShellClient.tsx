'use client'

import { useState } from 'react'
import { useClerkSignedIn } from './useClerkSignedIn'
import AppTopBar from './AppTopBar'
import PublicSidebar from './PublicSidebar'

export default function PublicShellClient({
  children, isLoggedIn,
}: { children: React.ReactNode; isLoggedIn: boolean }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const hasSession = useClerkSignedIn()
  const signedIn = isLoggedIn || hasSession

  return (
    <div className="min-h-screen overflow-x-hidden" style={{ backgroundColor: 'var(--bg-page)' }}>
      <AppTopBar onMenuClick={() => setSidebarOpen(open => !open)} isLoggedIn={signedIn} sidebarOpen={sidebarOpen} showMenu={signedIn} />
      {/* Visitors see one page (About Us) with no side menu; signed-in members keep it. */}
      {signedIn && <PublicSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} isLoggedIn={signedIn} />}
      {signedIn && sidebarOpen && (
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
