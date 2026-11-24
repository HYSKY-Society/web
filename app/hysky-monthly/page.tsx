import Image from 'next/image'
import { getNextHyskyMonthly, formatSessionDate } from '@/lib/hysky-monthly'
import PublicShell from '@/app/components/PublicShell'

export const revalidate = 3600
const REGISTRATION_URL = 'https://us06web.zoom.us/meeting/register/tZUtd-GpqzojGdXo6wK6DVPDD55IQyYJvL1e#/registration'

export default function HyskyMonthlyPage() {
  const nextDate = getNextHyskyMonthly()
  const nextFormatted = formatSessionDate(nextDate)

  return (
    <PublicShell>
      <div className="relative">
        <div className="monthly-page-glow absolute top-0 left-1/2 z-0 h-[30rem] w-full max-w-4xl -translate-x-1/2 pointer-events-none" />

        <main className="relative z-10 max-w-5xl mx-auto px-6 pb-20 pt-8">
          {/* Hero */}
          <div className="relative z-10 max-w-4xl mx-auto text-center mb-16">
            <div
              className="monthly-hero-badge inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest px-3 py-1.5 rounded-full mb-5"
              style={{ background: 'rgba(93,0,245,.2)', color: '#9b6dff' }}
            >
              Free Monthly Webinar
            </div>
            <h1 className="text-5xl sm:text-6xl font-black mb-4 leading-tight">
              HySky Monthly
            </h1>
          </div>

          {/* Next Session Card */}
          <div className="monthly-next-card rounded-3xl p-8 sm:p-10 mb-16 text-center">
            <p className="monthly-next-kicker text-white/40 text-sm uppercase tracking-widest mb-2">Next Session</p>
            <p className="monthly-next-date text-[#9b6dff] font-semibold mb-3">{nextFormatted}</p>
            <Image
              src="/hysky-monthly-82.jpg"
              alt="HySky Monthly 82 webinar flyer featuring Clement Joly and Michael Kopper of SoftInWay"
              width={1920}
              height={1080}
              className="mx-auto mb-6 h-auto w-full max-w-3xl rounded-xl"
              priority
            />
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <a
                href={REGISTRATION_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="monthly-primary-action inline-flex items-center justify-center gap-2 px-7 py-3 rounded-xl font-bold text-white transition-all hover:scale-[1.02]"
              >
                Register Free on Zoom →
              </a>
              <a
                href="https://www.youtube.com/watch?v=J9LcTsTjcwM&list=PL3P9ZgJ8pBRVpqyGejVMh4RO7VSQ5DbJn"
                target="_blank"
                rel="noopener noreferrer"
                className="monthly-secondary-action inline-flex items-center justify-center gap-2 px-7 py-3 rounded-xl font-bold text-white transition-all"
              >
                Watch Past Sessions
              </a>
            </div>
          </div>

        </main>
      </div>
    </PublicShell>
  )
}

export const metadata = { title: "HySky Monthly" }
