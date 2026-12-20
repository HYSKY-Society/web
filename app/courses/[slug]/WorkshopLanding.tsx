import Image from 'next/image'
import BackToCourses from '@/app/courses/BackToCourses'
import PublicShell from '@/app/components/PublicShell'
import type { Course } from '@/lib/courses'
import WorkshopRegisterButton from './WorkshopRegisterButton'
import { WorkshopBuyerRedirect, AlreadyRegisteredLink } from './WorkshopBuyerRedirect'
import { grotesk, card, inset } from './workshopStyle'

const registerClass =
  'inline-flex min-h-12 items-center justify-center rounded-full bg-[#5a3fb0] px-8 py-3 text-base font-semibold text-[#fff] shadow-[0_8px_20px_rgba(69,59,95,.28)] transition-colors hover:bg-[#453b5f] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6b4fd8]'

export default function WorkshopLanding({ course }: { course: Course }) {
  const price = course.fees[0]?.price ?? ''

  return (
    <PublicShell>
      <WorkshopBuyerRedirect slug={course.slug} />
      <article className="mx-auto max-w-6xl space-y-10 rounded-[32px] bg-[#e4e7fa] px-4 py-8 text-[#2a2540] sm:px-8 lg:py-12">
        <BackToCourses className="inline-flex min-h-10 items-center text-sm font-medium text-[#453b5f]/80 underline-offset-4 hover:underline" label="← All HySky courses" />

        {/* Hero */}
        <section aria-labelledby="workshop-title" className={`grid overflow-hidden ${card} lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]`}>
          <div className="flex flex-col justify-center p-6 sm:p-10">
            <span className={`${grotesk.className} inline-flex self-start rounded-full bg-[#aecb48] px-5 py-2 text-xs font-bold tracking-[.12em] text-[#2a2540]`}>
              LIVE ONLINE WORKSHOP
            </span>
            <h1 id="workshop-title" className="mt-4 text-3xl font-bold leading-tight text-[#453b5f] sm:text-4xl">
              {course.title}
            </h1>
            <p className={`${grotesk.className} mt-4 text-lg font-semibold text-[#6b4fd8]`}>{course.ceus}</p>
            <p className="mt-2 max-w-xl text-base leading-relaxed text-[#2a2540]/80">
              From hybrid-electric architecture to power modeling and battery safety.
            </p>
            <p className={`${grotesk.className} mt-5 text-lg font-semibold text-[#2a2540]`}>
              Mon Apr 5 · Wed Apr 7 · Fri Apr 9, 2027
              <br />
              <span className="font-medium text-[#2a2540]/75">8:00–10:00 AM Central</span>
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-5">
              <WorkshopRegisterButton className={registerClass} href={course.buyLink} title={course.title} autoOpen>Register · {price}</WorkshopRegisterButton>
              <span className="text-sm text-[#2a2540]/75">One ticket covers all 3 sessions.</span>
            </div>
            <AlreadyRegisteredLink slug={course.slug} className="mt-4 self-start text-sm font-semibold text-[#5a3fb0] underline-offset-4 hover:underline" />
          </div>
          {(course.bannerImage ?? course.image) && (
            <div className="relative aspect-square bg-[#e4e7fa] lg:m-5 lg:overflow-hidden lg:rounded-[24px]">
              <Image src={course.bannerImage ?? course.image ?? ''} alt={course.imageAlt ?? ''} fill sizes="(min-width: 1024px) 520px, 100vw" className="object-cover" priority />
            </div>
          )}
        </section>

        {/* At a glance */}
        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4" aria-label="Workshop at a glance">
          {course.highlights.map(({ label, value }) => (
            <div key={label} className={`rounded-2xl p-4 ${card}`}>
              <dt className="text-sm text-[#2a2540]/70">{label}</dt>
              <dd className={`${grotesk.className} mt-1 font-semibold text-[#453b5f]`}>{value}</dd>
            </div>
          ))}
        </dl>

        {/* Sessions */}
        <section aria-labelledby="workshop-sessions" className="space-y-4">
          <h2 id="workshop-sessions" className={`${grotesk.className} text-2xl font-bold text-[#453b5f]`}>Three live sessions</h2>
          <div className="grid gap-4 md:grid-cols-3">
            {course.outline.map(({ title, points: [day, speaker, org, photo, bio] }) => (
              // Hover (or tap / keyboard focus) flips the card to show the speaker's bio.
              <div key={title} tabIndex={0} className="group rounded-[28px] [perspective:1200px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6b4fd8]">
                <div className="grid transition-transform duration-700 [transform-style:preserve-3d] group-hover:[transform:rotateY(180deg)] group-focus:[transform:rotateY(180deg)] motion-reduce:transition-none">
                  <div className={`${card} col-start-1 row-start-1 flex flex-col items-center p-6 text-center [backface-visibility:hidden]`}>
                    {photo && (
                      <div className="flex h-40 w-40 items-center justify-center rounded-full bg-gradient-to-br from-[#f1f3ff] to-[#d8dcf4] shadow-[9px_9px_18px_rgba(69,59,95,.28),-9px_-9px_18px_#ffffff]">
                        <Image src={photo} alt={speaker} width={600} height={600} className="h-[9.4rem] w-[9.4rem] rounded-full object-cover" />
                      </div>
                    )}
                    <p className={`${grotesk.className} mt-5 text-xl font-bold text-[#453b5f]`}>{speaker}</p>
                    <p className={`${grotesk.className} font-medium text-[#453b5f]`}>{org}</p>
                    <div className={`mt-4 w-full rounded-3xl px-4 py-4 ${inset}`}>
                      <h3 className={`${grotesk.className} text-lg font-semibold text-[#2a2540]`}>{title}</h3>
                      <p className={`${grotesk.className} mt-1 text-sm font-bold uppercase tracking-[.12em] text-[#6b4fd8]`}>{day}</p>
                      <p className={`${grotesk.className} text-sm font-semibold text-[#2a2540]/75`}>8:00–10:00 AM Central</p>
                    </div>
                  </div>
                  <div className={`${card} col-start-1 row-start-1 flex flex-col items-center justify-center p-8 text-center [backface-visibility:hidden] [transform:rotateY(180deg)]`}>
                    <p className={`${grotesk.className} text-sm font-bold uppercase tracking-[.12em] text-[#6b4fd8]`}>About the instructor</p>
                    <p className={`${grotesk.className} mt-2 text-xl font-bold text-[#453b5f]`}>{speaker}</p>
                    <div className={`mt-5 rounded-3xl px-5 py-5 ${inset}`}>
                      <p className="leading-relaxed text-[#2a2540]/85">{bio}</p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* How access works */}
        <section aria-labelledby="workshop-access" className={`${card} p-6 sm:p-8`}>
          <h2 id="workshop-access" className={`${grotesk.className} text-2xl font-bold text-[#453b5f]`}>How it works</h2>
          <ol className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ['Log in', 'Log in or create a free HySky Connect account. Use the same email when you buy.'],
              ['Register', `Buy one ticket for all 3 sessions. ${price} for non-VIP${course.vipPrice ? `, ${course.vipPrice} for VIP members` : ''}.`],
              ['Check your email', 'Check your email for calendar and Zoom info.'],
              ['Join live', 'Click your link at 8:00 AM Central on Apr 5, 7 and 9.'],
            ].map(([step, text], i) => (
              <li key={step} className={`rounded-2xl p-5 ${inset}`}>
                <span className={`${grotesk.className} inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#453b5f] text-sm font-bold text-[#fff]`}>{i + 1}</span>
                <p className={`${grotesk.className} mt-3 font-semibold text-[#2a2540]`}>{step}</p>
                <p className="mt-1 text-sm leading-relaxed text-[#2a2540]/80">{text}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Bottom CTA */}
        <section aria-labelledby="workshop-register" className="rounded-[28px] bg-gradient-to-br from-[#4c4268] to-[#3e3557] p-8 text-center shadow-[10px_10px_24px_rgba(69,59,95,.3),-10px_-10px_24px_#ffffff] sm:p-12">
          <h2 id="workshop-register" className={`${grotesk.className} text-2xl font-bold text-[#f1f3ff]`}>Save your seat</h2>
          <p className={`${grotesk.className} mt-3 text-5xl font-bold text-[#a99bf0]`}>{price}</p>
          <p className="mt-2 text-[#f1f3ff]/80">One ticket · 3 live sessions · 6 hours · 0.6 CEU/PDH</p>
          <WorkshopRegisterButton className="mt-6 inline-flex min-h-12 items-center justify-center rounded-full bg-[#aecb48] px-8 py-3 text-base font-bold text-[#2a2540] transition-colors hover:bg-[#bad65a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#a99bf0]" href={course.buyLink} title={course.title}>
            Register now
          </WorkshopRegisterButton>
        </section>
      </article>
    </PublicShell>
  )
}
