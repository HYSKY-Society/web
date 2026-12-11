import { SignUp } from '@clerk/nextjs'
import Link from 'next/link'
import Image from 'next/image'

export default function SignUpPage() {
  return (
    <main className="min-h-screen bg-[#f1f3ff] flex flex-col items-center justify-center p-4">
      <Link href="/" className="mb-8 text-center group flex flex-col items-center">
        <Image src="/hysky-connect-logo.png" alt="HySky Connect" height={48} width={230} className="object-contain" />
        <p className="text-[#5f5878] text-sm mt-2">
          Create Your Member Account
        </p>
      </Link>
      <SignUp
        routing="path"
        path="/sign-up"
        signInUrl="/sign-in"
        appearance={{
          variables: {
            colorPrimary: '#6b4fd8',
            colorBackground: '#ffffff',
            colorText: '#2a2540',
            colorTextSecondary: '#5f5878',
            colorInputBackground: '#ffffff',
            colorInputText: '#2a2540',
            borderRadius: '0.75rem',
          },
          elements: {
            card: 'shadow-sm border border-[#dbe0f7]',
            formButtonPrimary: 'bg-[#6b4fd8] text-white hover:bg-[#5a3fb0]',
            footerActionLink: { color: '#6b4fd8', fontWeight: 600 },
          },
        }}
      />
    </main>
  )
}

export const metadata = { title: "Sign Up" }
