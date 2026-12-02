import React from 'react';
import Script from 'next/script';

/**
 * Env-driven Google Analytics 4 loader.
 * Renders nothing unless NEXT_PUBLIC_GA_ID is configured with a real Measurement ID (G-XXXXXXXXXX).
 */
export default function GoogleAnalytics() {
  const gaId = (process.env.NEXT_PUBLIC_GA_ID || '').trim();
  if (!/^G-[A-Z0-9]{4,}$/i.test(gaId) || /^G-X+$/i.test(gaId)) {
    return null;
  }

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`}
        strategy="afterInteractive"
      />
      <Script id="batool-ga4-init" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', ${JSON.stringify(gaId)}, { anonymize_ip: true });`}
      </Script>
    </>
  );
}
