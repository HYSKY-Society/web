'use client'

import { createContext, useContext } from 'react'
import type { SidebarData } from './AppShell'

// The signed-in member's menu data on public pages (loaded once by PublicShellClient).
// null while loading, for visitors, or outside a public page.
export const MemberDataContext = createContext<SidebarData | null>(null)

export function useMemberData() {
  return useContext(MemberDataContext)
}
