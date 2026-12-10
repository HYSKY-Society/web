'use client'

import Script from 'next/script'
import { useSyncExternalStore } from 'react'

const tagId = 'AW-11040276779'
const preferenceKey = 'hysky-course-ad-measurement'
const preferenceEvent = 'hysky-course-ad-measurement-changed'

function subscribe(callback: () => void) {
  window.addEventListener(preferenceEvent, callback)
  window.addEventListener('storage', callback)
  return () => {
    window.removeEventListener(preferenceEvent, callback)
    window.removeEventListener('storage', callback)
  }
}

let sessionPreference: string | null = null

function readPreference() {
  try {
    return window.localStorage.getItem(preferenceKey) ?? sessionPreference
  } catch {
    return sessionPreference
  }
}

function serverPreference() {
  return null
}

function savePreference(allow: boolean) {
  const preference = allow ? 'allowed' : 'declined'
  try {
    window.localStorage.setItem(preferenceKey, preference)
    sessionPreference = null
  } catch {
    sessionPreference = preference
  }

  const adsWindow = window as Window & { gtag?: (...args: unknown[]) => void }
  adsWindow.gtag?.('consent', 'update', {
    ad_storage: allow ? 'granted' : 'denied',
    ad_user_data: allow ? 'granted' : 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'denied',
  })
  window.dispatchEvent(new Event(preferenceEvent))
}

export function CourseAdsMeasurement() {
  const preference = useSyncExternalStore(subscribe, readPreference, serverPreference)

  return (
    <div className="mb-6 rounded-xl border border-white/10 px-4 py-3 text-sm text-white/70">
      {preference === null ? (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <p className="mr-auto">Allow cookies to measure enrollments from Google Ads?</p>
          <button type="button" className="font-semibold underline" onClick={() => savePreference(true)}>
            Allow measurement
          </button>
          <button type="button" className="underline" onClick={() => savePreference(false)}>
            Decline
          </button>
        </div>
      ) : (
        <button
          type="button"
          className="underline"
          onClick={() => savePreference(preference !== 'allowed')}
        >
          {preference === 'allowed' ? 'Turn off ad measurement' : 'Allow ad measurement'}
        </button>
      )}
      {preference === 'allowed' && (
        <>
          <Script id="hysky-course-google-ads-config" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
              window.gtag('consent', 'default', {
                ad_storage: 'denied',
                ad_user_data: 'denied',
                ad_personalization: 'denied',
                analytics_storage: 'denied'
              });
              window.gtag('consent', 'update', { ad_storage: 'granted', ad_user_data: 'granted' });
              window.gtag('js', new Date());
              window.gtag('config', '${tagId}', {
                cookie_domain: 'auto',
                allow_ad_personalization_signals: false
              });
            `}
          </Script>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${tagId}`} strategy="afterInteractive" />
        </>
      )}
    </div>
  )
}
