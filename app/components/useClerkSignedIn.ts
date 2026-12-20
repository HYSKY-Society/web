'use client'

import { useSyncExternalStore } from 'react'

// Public pages skip Clerk to stay static and cheap. Clerk's readable __client_uat cookie is
// non-zero while a member is signed in, so we can tell without any server or Clerk call.
// The server render (and first paint) treats everyone as a visitor.
function hasClerkSession(): boolean {
  return document.cookie.split('; ').some(c => /^__client_uat(_[^=]+)?=[1-9]/.test(c))
}
const noSubscribe = () => () => {}

export function useClerkSignedIn(): boolean {
  return useSyncExternalStore(noSubscribe, hasClerkSession, () => false)
}
