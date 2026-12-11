import type { Metadata } from 'next'
import { Public_Sans, Orbitron } from 'next/font/google'
import AppProviders from './components/AppProviders'
import './globals.css'

const publicSans = Public_Sans({ subsets: ['latin'], variable: '--font-body' })
const orbitron = Orbitron({ subsets: ['latin'], weight: ['500', '600', '700'], variable: '--font-heading' })

export const metadata: Metadata = {
  title: { default: 'HySky Connect', template: 'HySky Connect' },
  description: 'The Hydrogen Aviation Society — Exclusive Member Portal',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="light" className={`${publicSans.variable} ${orbitron.variable}`} suppressHydrationWarning>
      <body className={publicSans.className}>
        <AppProviders fontFamily={publicSans.style.fontFamily}>
          {children}
        </AppProviders>
      </body>
    </html>
  )
}
