import CompanyDirectoryPreview from './CompanyDirectoryPreview'
import { unstable_cache } from 'next/cache'
import { getCompanyDirectory, COMPANY_DIRECTORY_TAG } from '@/lib/company-directory'

// Cached so the list isn't re-read from the database on every visit; it refreshes when a
// company changes (profile edits, admin edits, Zoho webhook, daily Zoho sync) via the tag.
const getCachedDirectory = unstable_cache(() => getCompanyDirectory(), ['company-directory'], { tags: [COMPANY_DIRECTORY_TAG] })

export default async function CompaniesPage() {
  const companies = await getCachedDirectory()
  return (
    <div className="text-white">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Company Directory</h1>
        <p className="mt-1.5 text-white/45">Explore organizations connected to the HySky community.</p>
      </div>
      <CompanyDirectoryPreview companies={companies} />
    </div>
  )
}
