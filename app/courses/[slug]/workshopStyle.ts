import { Space_Grotesk } from 'next/font/google'

// HySky Edu workshop branding, shared by the public page and the buyers-only page.
export const grotesk = Space_Grotesk({ subsets: ['latin'], weight: ['500', '600', '700'] })

// Neumorphic look from the flyer: soft raised panels and inset wells on Mist.
export const card = 'rounded-[28px] bg-[#eef0fc] border border-[#dcdff5] shadow-[0_2px_8px_rgba(69,59,95,.08)]'
export const inset = 'bg-[#e6e9fb] border border-[#d6d9f2]'
export const pill = 'inline-flex self-start rounded-full bg-[#aecb48] px-5 py-2 text-xs font-bold tracking-[.12em] text-[#2a2540]'
