'use client'

import { useEffect, useState } from 'react'
import { useClerkSignedIn } from './useClerkSignedIn'
import AppTopBar from './AppTopBar'
import PublicSidebar from './PublicSidebar'
import AppShell, { type SidebarData } from './AppShell'
import { MemberDataContext } from './MemberDataContext'

export default function PublicShellClient({
  children, isLoggedIn,
}: { children: React.ReactNode; isLoggedIn: boolean }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const hasSession = useClerkSignedIn()
  const signedIn = isLoggedIn || hasSession
  const [memberData, setMemberData] = useState<SidebarData | null>(null)

  // Signed-in members get the same left menu as inside HySky Connect; visitors never make this call.
  useEffect(() => {
    if (!signedIn) return
    let cancelled = false
    fetch('/api/me/sidebar', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data: SidebarData | null) => { if (!cancelled && data?.myId) setMemberData(data) })
      .catch(() => {})
    return () => { cancelled = true }
  }, [signedIn])

  if (memberData) return <AppShell sidebarData={memberData} noPadding><MemberDataContext.Provider value={memberData}>{children}</MemberDataContext.Provider></AppShell>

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
