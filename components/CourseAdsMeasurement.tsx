import Script from 'next/script'

// Google Ads tag on the older course pages, so course enrollments from ads are counted.
// No consent question (Danielle's decision, Dec 20, 2026); ad personalization stays off.
const tagId = 'AW-11040276779'

export function CourseAdsMeasurement() {
  return (
    <>
      <Script id="hysky-course-google-ads-config" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
          window.gtag('js', new Date());
          window.gtag('config', '${tagId}', { allow_ad_personalization_signals: false });
        `}
      </Script>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${tagId}`} strategy="afterInteractive" />
    </>
  )
}
