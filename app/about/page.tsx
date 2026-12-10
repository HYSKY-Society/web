import Link from 'next/link'
import Image from 'next/image'
import PublicShell from '@/app/components/PublicShell'

const JOIN_URL = 'https://www.zeffy.com/en-US/ticketing/hysky-societys-membership'

const sectors = [
  'Hydrogen production',
  'Logistics and delivery',
  'Refueling infrastructure',
  'Onboard hydrogen storage',
  'Fuel cell development',
  'Aircraft design (UAVs, eVTOLs, fixed-wing, wing-in-ground craft, and more)',
]

const h2 = 'font-black uppercase leading-[.92] tracking-[-1px] mb-6'
const eyebrow = 'text-[#5d00f5] text-xs font-bold uppercase tracking-[2.5px] mb-4'

export default function AboutPage() {
  return (
    <PublicShell>
      <header className="relative section-dark px-[6%] pt-24 pb-20" style={{ background: 'var(--bg-page-deep)' }}>
        <div className={eyebrow}>HySky Connect</div>
        <h1 className="font-black uppercase leading-[.9] tracking-[-2px] mb-8" style={{ fontSize: 'clamp(3rem, 8vw, 7rem)' }}>
          Where Hydrogen<br />Meets <span style={{ color: '#5d00f5' }}>Aviation</span>
        </h1>
        <p className="text-white/60 text-lg leading-relaxed max-w-[560px] mb-10">
          Connecting hydrogen and aviation to enable <span className="whitespace-nowrap">zero-carbon</span> flight.
        </p>
        <div className="flex flex-wrap gap-4 items-center">
          <a href="#membership" className="bg-accent-cyan hover:bg-white text-black font-black px-8 py-4 rounded-full text-base transition-all">
            Join Now
          </a>
          <Link href="/sign-in" prefetch={false} className="border border-black text-black hover:shadow-[0_0_20px_rgba(0,0,0,.2)] px-7 py-4 rounded-full text-base font-bold transition-all">
            Sign In
          </Link>
        </div>
      </header>

      <section className="px-[6%] py-24 grid lg:grid-cols-2 gap-16 items-start">
        <div>
          <div className={eyebrow}>Why we exist</div>
          <h2 className={h2} style={{ fontSize: 'clamp(2rem, 4vw, 3.5rem)' }}>
            Zero-carbon flight can&apos;t happen in <span style={{ color: '#5d00f5' }}>silos</span>
          </h2>
          <p className="text-white/60 text-lg leading-relaxed">
            Aircraft teams exploring hydrogen don&apos;t know where to buy it, how it will be delivered and refueled, or which fuel cell and storage suppliers to work with. Meanwhile, hydrogen producers and logistics companies don&apos;t see aviation as a customer, so deals and partnerships that would make hydrogen flight real never start.
          </p>
        </div>
        <div className="lg:border-l lg:pl-16" style={{ borderColor: 'var(--border-muted)' }}>
          <div className={eyebrow}>Who&apos;s here</div>
          <ul className="space-y-3">
            {sectors.map(s => (
              <li key={s} className="text-white/70 text-lg flex gap-3"><span style={{ color: '#5d00f5' }}>•</span>{s}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="px-[6%] pb-24">
        <Image
          src="/hydrogen-aviation-ecosystem.jpg"
          alt="Hydrogen aviation ecosystem: production, logistics, refueling, onboard storage, fuel cell, and aircraft design"
          width={1800}
          height={1019}
          className="w-full h-auto"
          sizes="(min-width: 1024px) 88vw, 100vw"
        />
      </section>

      <section id="membership" className="px-[6%] py-24" style={{ borderTop: '1px solid var(--border-muted)' }}>
        <div className={eyebrow}>Membership</div>
        <h2 className={h2} style={{ fontSize: 'clamp(2rem, 4vw, 3.5rem)' }}>
          Choose your <span style={{ color: '#5d00f5' }}>tier</span>
        </h2>
        <p className="text-white/50 mb-10">Annual, tax-deductible donation. Tiers and prices are on our membership page.</p>
        {/* Tiers live only on Zeffy so they stay current without site changes. */}
        <a href={JOIN_URL} target="_blank" rel="noopener noreferrer" className="inline-block font-black px-8 py-4 rounded-full bg-[#5d00f5] hover:bg-[#7b33ff] transition-colors" style={{ color: '#fff' }}>
          See Membership Tiers →
        </a>
        <p className="text-white/50 mt-8">
          Just exploring? <Link href="/sign-up" prefetch={false} className="underline hover:text-white">Join free</Link>.
        </p>
      </section>
    </PublicShell>
  )
}
