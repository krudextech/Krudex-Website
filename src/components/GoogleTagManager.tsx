// Google tag for GTM container GTM-TB33RXTW. Google asks for it immediately
// after <head>, and only once per page. GA4 is configured inside the GTM
// container (tagmanager.google.com), not in code.
export const GTM_ID = "GTM-TB33RXTW";

// EEA, UK and Switzerland: Google tags start with consent denied (Consent Mode)
// until a consent message grants it. The message itself is a Google-certified
// CMP, turned on in AdSense > Privacy & messaging, not in code.
const CONSENT_REGIONS = [
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IE", "IT", "LV", "LT",
  "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES", "SE", "IS", "LI", "NO", "GB", "CH",
];

/**
 * The inline script loads GTM itself, because React may move a separate async
 * script tag ahead of it and the consent defaults have to be set first.
 * Place as the first children of <head> in the root layout.
 *
 * suppressHydrationWarning: AdSense inserts its own script (without the async
 * attribute) before the first script in <head>. When it loads before React
 * hydrates, React compares that script with this one and reports a mismatch.
 * This script has already run from the server HTML by then, so it is harmless.
 */
export function GoogleTagHead() {
  return (
    <>
      <script
        suppressHydrationWarning
        dangerouslySetInnerHTML={{
          __html: `window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('consent', 'default', {ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied',wait_for_update:500,region:${JSON.stringify(CONSENT_REGIONS)}});
gtag('js', new Date());
dataLayer.push({'gtm.start': Date.now(), event: 'gtm.js'});
(function(){var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtm.js?id=${GTM_ID}';document.head.appendChild(s);})();`,
        }}
      />
    </>
  );
}

/** Place as the first child of <body>, for visitors with JavaScript disabled. */
export function GoogleTagNoscript() {
  return (
    <noscript>
      <iframe
        src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
        height="0"
        width="0"
        style={{ display: "none", visibility: "hidden" }}
      />
    </noscript>
  );
}
