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
    <div className="mt-6 text-center text-xs text-[#2a2540]/55">
      {/* One small line at the bottom of the page; gone once the visitor chooses. */}
      {preference === null && (
        <p>
          May we use a cookie to count enrollments from our Google Ads?{' '}
          <button type="button" className="font-semibold underline" onClick={() => savePreference(true)}>Yes</button>{' · '}
          <button type="button" className="underline" onClick={() => savePreference(false)}>No</button>
        </p>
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
