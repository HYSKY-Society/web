import { redirect } from 'next/navigation'

// HySky Monthly links go straight to the Zoom registration (no separate page).
const REGISTRATION_URL = 'https://us06web.zoom.us/meeting/register/tZUtd-GpqzojGdXo6wK6DVPDD55IQyYJvL1e#/registration'

export default function HyskyMonthlyPage() {
  redirect(REGISTRATION_URL)
}
