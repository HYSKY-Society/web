import { redirect } from 'next/navigation'

// Directory management now lives on the merged admin Members page.
export default async function DirectoryRedirect({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>
}) {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(await searchParams)) if (value) params.set(key, value)
  const query = params.toString()
  redirect(query ? `/admin/users?${query}` : '/admin/users')
}
