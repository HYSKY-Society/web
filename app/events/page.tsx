import { EventRegisterButton } from '@/components/EventRegisterButton'
import { ZEFFY } from '@/lib/zeffy'
import PublicShell from '@/app/components/PublicShell'
import SidebarIcon from '@/app/components/SidebarIcon'

const WEBINAR_LINK = 'https://us06web.zoom.us/meeting/register/tZUtd-GpqzojGdXo6wK6DVPDD55IQyYJvL1e#/registration'

export default function EventsPage() {
  return (
    <PublicShell>
      <div className="text-white max-w-4xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-1.5">Events</h1>
        </div>

        {/* HySky Monthly Webinar Series */}
        <div className="event-showcase-card group relative overflow-hidden rounded-3xl p-8 sm:p-10">
          <div className="flex items-start justify-between flex-wrap gap-4">
            <div>
              <div className="event-category-badge event-showcase-badge inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider px-3 py-1.5 rounded-full mb-3 bg-accent-teal/15 text-accent-teal">
                <SidebarIcon name="broadcast" className="h-4 w-4" /> Monthly Webinar
              </div>
              <h2 className="text-xl font-bold mb-1">HySky Monthly</h2>
              <p className="text-white/45 text-sm leading-relaxed max-w-xl">
                Free monthly educational webinars featuring leaders building the hydrogen aviation future. Open to all members.
              </p>
            </div>
            <a
              href={WEBINAR_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="event-secondary-action shrink-0 inline-flex items-center gap-2 text-sm font-semibold px-6 py-3 rounded-xl border transition-colors"
            >
              Register for Series →
            </a>
          </div>
        </div>
      </div>
    </PublicShell>
  )
}
