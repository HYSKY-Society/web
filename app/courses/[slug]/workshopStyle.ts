import { Space_Grotesk } from 'next/font/google'

// HySky Edu workshop branding, shared by the public page and the buyers-only page.
export const grotesk = Space_Grotesk({ subsets: ['latin'], weight: ['500', '600', '700'] })

// Neumorphic look from the flyer: soft raised panels and inset wells on Mist.
export const card = 'rounded-[28px] bg-gradient-to-br from-[#f3f4ff] to-[#e9ecfb] shadow-[10px_10px_24px_rgba(69,59,95,.22),-10px_-10px_24px_#ffffff]'
export const inset = 'bg-[#e6e9fb] shadow-[inset_5px_5px_10px_rgba(69,59,95,.14),inset_-5px_-5px_10px_#ffffff]'
export const pill = 'inline-flex self-start rounded-full bg-[#aecb48] px-5 py-2 text-xs font-bold tracking-[.12em] text-[#2a2540]'

// Older course pages: same neumorphic look as the workshop, flat color (no gradient).
export const courseCard = 'rounded-[28px] bg-[#eef0fc] shadow-[10px_10px_24px_rgba(69,59,95,.22),-10px_-10px_24px_#ffffff]'
export const courseInset = 'bg-[#e6e9fb] shadow-[inset_5px_5px_10px_rgba(69,59,95,.14),inset_-5px_-5px_10px_#ffffff]'
