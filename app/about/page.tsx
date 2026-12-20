import Link from 'next/link'
import PublicShell from '@/app/components/PublicShell'
import CourseCard from '@/app/courses/CourseCard'
import { grotesk, card, pill } from '@/app/courses/[slug]/workshopStyle'
import { courses } from '@/lib/courses'
import EcosystemGraphic from './EcosystemGraphic'
import VipTiersButton from './VipTiersButton'

// The one page visitors see. HySky brand kit (Dec 2026): Mist background, neumorphic panels,
// Space Grotesk headings, Violet buttons. Colors are fixed so the page
// looks the same whatever theme a visitor's device uses.

// Membership tiers are hidden for now so visitors don't think a free account costs money.
// Set to true to show the tiers section again.
const SHOW_MEMBERSHIP_TIERS = false

const JOIN_URL = 'https://www.zeffy.com/en-US/ticketing/hysky-societys-membership'


// Why join: what a free account gives, and what VIP adds. Keep in step with lib/tiers.ts (OPEN_COMMUNITY).
const FREE_BENEFITS = [
  'Message hydrogen and aviation pros directly',
  'Post and join conversations in the community',
  'Find your course materials and recordings in one place',
]
const VIP_BENEFITS = [
  'Everything in Free',
  '60% off HySky courses',
  'See full member profiles and contact details',
  "Your company featured to HySky's 6k+ audience",
  '1:1 strategy consulting',
]

function Check({ vip }: { vip?: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" className="mt-0.5 h-5 w-5 shrink-0">
      <circle cx="10" cy="10" r="10" fill={vip ? '#6b4fd8' : '#aecb48'} />
      <path d="M5.8 10.4l2.7 2.6 5.7-6" fill="none" stroke={vip ? '#fff' : '#2a2540'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

const h2 = `${grotesk.className} text-3xl font-bold leading-tight text-[#453b5f] sm:text-4xl mb-6`
const primaryBtn = `${grotesk.className} inline-flex min-h-12 items-center justify-center rounded-full bg-[#6b4fd8] px-8 py-3 text-base font-bold text-[#fff] shadow-[6px_6px_14px_rgba(69,59,95,.25),-6px_-6px_14px_#ffffff] transition-colors hover:bg-[#5a3fb0]`
const secondaryBtn = `${grotesk.className} inline-flex min-h-12 items-center justify-center rounded-full bg-[#e6e9fb] px-7 py-3 text-base font-bold text-[#453b5f] shadow-[6px_6px_14px_rgba(69,59,95,.18),-6px_-6px_14px_#ffffff] transition-colors hover:text-[#5a3fb0]`

export default function AboutPage() {
  return (
    <PublicShell>
      <div className="bg-[#e4e7fa] px-4 py-8 text-[#2a2540] sm:px-8 lg:py-12">
        <div className="mx-auto max-w-6xl space-y-12">
          {/* Hero */}
          <header className={`${card} px-6 py-12 sm:px-12 sm:py-16`}>
            <h1 className="mb-6 font-black uppercase leading-[.95] text-[#453b5f]" style={{ fontSize: 'clamp(2.5rem, 7vw, 5.5rem)' }}>
              Where Hydrogen<br />Meets <span className="text-[#6b4fd8]">Aviation</span>
            </h1>
            <p className="max-w-[560px] text-lg leading-relaxed text-[#2a2540]/80 mb-10">
              Connecting hydrogen and aviation to enable <span className="whitespace-nowrap">zero-carbon</span> flight.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              {/* Creating an account is the main goal of this page. */}
              <Link href="/sign-up" prefetch={false} className={primaryBtn}>Create free account</Link>
              <Link href="/sign-in" prefetch={false} className={secondaryBtn}>Log in</Link>
            </div>
          </header>

          <section className={`${card} p-6 sm:p-10`}>
            <h2 className={h2}>
              Zero-carbon flight can&apos;t happen in <span className="text-[#6b4fd8]">silos</span>
            </h2>
            <p className="max-w-3xl text-lg leading-relaxed text-[#2a2540]/85">
              Many aircraft developers want to fly on hydrogen but don&apos;t know where to get it. Hydrogen producers don&apos;t see the aviation industry as a customer yet. That&apos;s why HySky Connect exists: to bridge both sides and connect the <span className="font-semibold text-[#6b4fd8]">hydrogen aviation ecosystem</span>.
            </p>
          </section>

          <section className={card}>
            <div className="px-6 pt-6 sm:px-10 sm:pt-10">
              <h2 className={h2}>
                The hydrogen aviation <span className="text-[#6b4fd8]">ecosystem</span>
              </h2>
            </div>
            <EcosystemGraphic />
          </section>

          <section aria-labelledby="why-join-title" className={`${card} p-6 sm:p-10`}>
            <h2 id="why-join-title" className={h2}>
              Why <span className="text-[#6b4fd8]">join</span>
            </h2>
            <div className="grid gap-6 md:grid-cols-2">
              <div className="flex flex-col rounded-3xl bg-gradient-to-br from-[#f3f4ff] to-[#e9ecfb] shadow-[8px_8px_18px_rgba(69,59,95,.2),-8px_-8px_18px_#ffffff] p-6 sm:p-8">
                <h3 className={`${grotesk.className} text-2xl font-bold text-[#453b5f]`}>Free account</h3>
                <p className="mb-6 mt-1 text-sm font-semibold text-[#2a2540]/60">$0</p>
                <ul className="mb-8 space-y-4">
                  {FREE_BENEFITS.map((item) => (
                    <li key={item} className="flex gap-3 text-[#2a2540]/85"><Check />{item}</li>
                  ))}
                </ul>
                <Link href="/sign-up" prefetch={false} className={`${primaryBtn} mt-auto self-start whitespace-nowrap px-6 sm:px-8`}>Create free account</Link>
              </div>
              <div className="flex flex-col rounded-3xl bg-gradient-to-br from-[#f3f4ff] to-[#e9ecfb] shadow-[8px_8px_18px_rgba(69,59,95,.2),-8px_-8px_18px_#ffffff] p-6 sm:p-8">
                <div className="flex items-center gap-3">
                  <h3 className={`${grotesk.className} text-2xl font-bold text-[#453b5f]`}>VIP member</h3>
                  <span className={`${pill} !self-center !px-3 !py-1`}>VIP</span>
                </div>
                <p className="mb-6 mt-1 text-sm font-semibold text-[#6b4fd8]">From $250/yr, tax-deductible</p>
                <ul className="mb-8 space-y-4">
                  {VIP_BENEFITS.map((item) => (
                    <li key={item} className="flex gap-3 text-[#2a2540]/85"><Check vip />{item}</li>
                  ))}
                </ul>
                <VipTiersButton className={`${secondaryBtn} mt-auto self-start whitespace-nowrap`} />
              </div>
            </div>
          </section>

          {/* Every course in lib/courses.ts shows here automatically, past and upcoming. */}
          <section id="courses" aria-labelledby="courses-title" className="scroll-mt-24">
            <h2 id="courses-title" className={h2}>
              Enroll in one of our <span className="text-[#6b4fd8]">courses</span>
            </h2>
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {courses.map((course) => <CourseCard key={course.slug} course={course} variant="brand" />)}
            </div>
          </section>

          {SHOW_MEMBERSHIP_TIERS && (
          <section id="membership" className={`${card} p-6 sm:p-10`}>
            <h2 className={h2}>
              Choose your <span className="text-[#6b4fd8]">tier</span>
            </h2>
            <p className="text-[#2a2540]/80 mb-10">Annual, tax-deductible donation. Tiers and prices are on our membership page.</p>
            {/* Tiers live only on Zeffy so they stay current without site changes. */}
            <a href={JOIN_URL} target="_blank" rel="noopener noreferrer" className={primaryBtn}>
              See Membership Tiers →
            </a>
            <p className="text-[#2a2540]/80 mt-8">
              Just exploring? <Link href="/sign-up" prefetch={false} className="underline hover:text-[#5a3fb0]">Join free</Link>.
            </p>
          </section>
          )}

          {/* Closing call to action: a free account is the goal of this page. */}
          <section className={`${card} px-6 py-14 text-center sm:px-12`}>
            <h2 className={h2}>
              Join the <span className="text-[#6b4fd8]">community</span>
            </h2>
            <p className="text-lg text-[#2a2540]/80 mb-8">Creating an account is free.</p>
            <Link href="/sign-up" prefetch={false} className={primaryBtn}>Create free account</Link>
          </section>
        </div>
      </div>
    </PublicShell>
  )
}
