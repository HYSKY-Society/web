'use client'

import { ClerkProvider } from '@clerk/nextjs'
import { usePathname } from 'next/navigation'
import { useClerkSignedIn } from './useClerkSignedIn'

const clerkFreePaths = new Set([
  '/',
  '/about',
  '/courses',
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
  // Signed-in members on public pages get the member menu, which needs Clerk; visitors skip it.
  const signedIn = useClerkSignedIn()

  const isPublicDetail = /^\/(courses|events)\/[^/]+\/?$/.test(pathname)
  if (!signedIn && (clerkFreePaths.has(pathname) || isPublicDetail || pathname.startsWith('/news'))) {
    return children
  }

  return (
    <ClerkProvider
      signInUrl="/sign-in"
      signUpUrl="/sign-up"
      // Clerk's app name is stored in all caps ("HYSKY"); spell it correctly here.
      localization={{
        signIn: {
          start: { title: 'Sign in to HySky Connect' },
          emailCode: { subtitle: 'to continue to HySky Connect' },
          emailLink: { subtitle: 'to continue to HySky Connect' },
          phoneCode: { subtitle: 'to continue to HySky Connect' },
          password: { subtitle: 'to continue to HySky Connect' },
        },
        signUp: {
          start: { title: 'Create your HySky Connect account' },
        },
      }}
      appearance={{
        variables: { fontFamily, colorPrimary: '#6b4fd8', colorText: '#2a2540' },
        elements: { profileSection__danger: { display: 'none' } },
      }}
    >
      {children}
    </ClerkProvider>
  )
}
