const ADMIN_EMAILS = new Set(['d@hy-sky.net', 'r@hy-sky.net'])
const DIRECTORY_ADMIN_EMAIL = 'd@hy-sky.net'

export function getAdminEmails(): string[] {
  return [...ADMIN_EMAILS]
}

export function isAdmin(email: string): boolean {
  return ADMIN_EMAILS.has(email.trim().toLowerCase())
}

export function isDirectoryAdmin(email: string): boolean {
  return email.trim().toLowerCase() === DIRECTORY_ADMIN_EMAIL
}

export function isFeedModerator(email: string): boolean {
  return isAdmin(email)
}

export const ADMIN_NAV = [
  { href: '/admin',              label: 'Overview' },
  { href: '/admin/users',        label: 'Members' },
]
