'use client'

import { EventRegisterButton } from '@/components/EventRegisterButton'
import {
  FLYING_HY_REGISTER_OPTIONS,
  FLYING_HY_REGISTRATION_TITLE,
} from '@/lib/flying-hy-registration'

export default function FlyingHyTicketButton() {
  return (
    <EventRegisterButton
      label={(
        <>
          <span className="hidden lg:inline">Get Tickets to Flying Hy</span>
          <span className="lg:hidden">Flying Hy</span>
        </>
      )}
      options={FLYING_HY_REGISTER_OPTIONS}
      title={FLYING_HY_REGISTRATION_TITLE}
      compactModal
      className="shrink-0 whitespace-nowrap rounded-full bg-[#6b4fd8] px-3 py-2 text-[11px] font-medium normal-case tracking-normal text-white transition-all hover:bg-[#5a3fb0] sm:px-4"
      style={{ color: '#fff' }}
    />
  )
}
