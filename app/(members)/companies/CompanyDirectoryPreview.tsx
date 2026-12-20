'use client'

import { useState } from 'react'
import Link from 'next/link'
import SidebarIcon from '@/app/components/SidebarIcon'
import type { DirectoryCompany } from '@/lib/company-directory'

function companyLocation(company: DirectoryCompany) {
  return [company.city, company.state, company.country].filter(Boolean).join(', ')
}

export default function CompanyDirectoryPreview({ companies }: { companies: DirectoryCompany[] }) {
  const [query, setQuery] = useState('')
  const [country, setCountry] = useState('All countries')
  const countries = ['All countries', ...Array.from(new Set(
    companies.map((company) => company.country).filter((value): value is string => Boolean(value)),
  )).sort()]
  // Every word typed must appear somewhere on the company: name, industry, location,
  // "What we do", website, or a contact's name or title. Word order doesn't matter.
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  const filtered = companies.filter((company) => {
    const matchesCountry = country === 'All countries' || company.country === country
    const haystack = [
      company.name, company.category, companyLocation(company), company.summary, company.website,
      ...company.contacts.flatMap((contact) => [contact.name, contact.title]),
    ].filter(Boolean).join(' ').toLowerCase()
    return matchesCountry && words.every((word) => haystack.includes(word))
  })

  return (
    <div>
      <div className="mb-6 flex flex-col gap-3 lg:flex-row lg:items-stretch">
        <label className="relative flex-1">
          <span className="sr-only">Search companies</span>
          <SidebarIcon name="search" className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search companies, what they do, location, or people…"
            className="w-full rounded-xl border border-white/10 bg-white/5 py-3 pl-10 pr-4 text-sm text-white placeholder-white/30 outline-none transition-colors focus:border-[#6b4fd8]/50"
          />
        </label>
        <label>
          <span className="sr-only">Filter by country</span>
          <select
            value={country}
            onChange={(event) => setCountry(event.target.value)}
            className="h-full min-h-11 rounded-xl border border-white/10 bg-[var(--bg-card)] px-4 text-sm text-white outline-none focus:border-[#6b4fd8]/50"
          >
            {countries.map((option) => <option key={option}>{option}</option>)}
          </select>
        </label>
        <div className="flex shrink-0 rounded-xl border border-white/10 bg-white/5 p-1" role="group" aria-label="Choose directory type">
          <Link href="/members" className="rounded-lg px-4 py-2 text-xs font-semibold text-white/45 transition-colors hover:bg-white/5 hover:text-white">
            People
          </Link>
          <Link href="/companies" aria-current="page" className="rounded-lg bg-[#6b4fd8] px-4 py-2 text-xs font-semibold text-white">
            Companies
          </Link>
        </div>
      </div>

      <p className="mb-5 text-xs text-white/35">{filtered.length} compan{filtered.length === 1 ? 'y' : 'ies'}</p>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {filtered.map((company) => (
          <Link
            key={company.slug}
            href={`/companies/${company.slug}`}
            className="group flex flex-col rounded-2xl border border-white/10 bg-white/5 p-4 transition-all hover:-translate-y-0.5 hover:border-[#6b4fd8]/40 hover:bg-white/8"
          >
            <div className="flex items-start gap-3">
              <div className="min-w-0 flex-1">
                <h2 className="text-base font-bold leading-tight text-white">{company.name}</h2>
                {company.category ? (
                  <p className="mt-1 text-xs font-medium text-[#a99bf0]">{company.category}</p>
                ) : null}
              </div>
            </div>

            {company.summary && <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-white/55">{company.summary}</p>}

            {/* Only show details a company actually has, so cards stay short. */}
            {(companyLocation(company) || company.website) && (
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-white/45">
                {companyLocation(company) && (
                  <span className="flex items-center gap-1.5"><SidebarIcon name="location" className="h-3.5 w-3.5" />{companyLocation(company)}</span>
                )}
                {company.website && (
                  <span className="flex min-w-0 items-center gap-1.5"><SidebarIcon name="globe" className="h-3.5 w-3.5" /><span className="truncate">{company.website.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')}</span></span>
                )}
              </div>
            )}

            <div className="h-3" />
            <div className="mt-auto flex items-center justify-between border-t border-white/8 pt-3 text-xs">
              <span className="text-white/40">{company.contacts.length} Connect contact{company.contacts.length === 1 ? '' : 's'}</span>
              <span className="font-medium text-[#a99bf0] group-hover:underline">View company →</span>
            </div>
          </Link>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="rounded-2xl border border-white/10 bg-white/5 py-16 text-center text-sm text-white/40">
          No companies match this search.
        </div>
      )}
    </div>
  )
}
