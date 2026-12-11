'use client'

import { ClerkProvider } from '@clerk/nextjs'
import { usePathname } from 'next/navigation'

const clerkFreePaths = new Set([
  '/',
  '/about',
  '/courses',
  '/events',
  '/hysky-monthly',
  '/podcast', // Retired route: render the 404 page without Clerk.
])

export default function AppProviders({
  children,
  fontFamily,
}: {
  children: React.ReactNode
  fontFamily: string
}) {
  const pathname = usePathname()

  const isPublicDetail = /^\/(courses|events)\/[^/]+\/?$/.test(pathname)
  if (clerkFreePaths.has(pathname) || isPublicDetail || pathname.startsWith('/news')) {
    return children
  }

  return (
    <ClerkProvider
      signInUrl="/sign-in"
      signUpUrl="/sign-up"
      appearance={{
        variables: { fontFamily, colorPrimary: '#6b4fd8', colorText: '#2a2540' },
        elements: { profileSection__danger: { display: 'none' } },
      }}
    >
      {children}
    </ClerkProvider>
  )
}
