import Script from "next/script";
import { ConsentBanner } from "@/components/analytics/consent-banner";
import { CONSENT_STORAGE_KEY } from "@/components/analytics/consent";

// Google tag (GA4 is configured inside the tag in Google Analytics: jsyxi > jsyxi.com).
// Set NEXT_PUBLIC_GOOGLE_TAG_ID (e.g. GTM-XXXXXXX) at build time; unset = no tag (dev, previews).
// Rendered only in public, auth and customer layouts, never in /admin or on embedded widgets.
const TAG_ID = process.env.NEXT_PUBLIC_GOOGLE_TAG_ID;

/**
 * One inline bootstrap, run when the browser is idle after `load` (no preload, so
 * Google's script never competes with first-party resources). Consent Mode v2
 * defaults are queued before the tag script element is created: ads signals are
 * always denied; analytics is granted only after the visitor accepted the banner.
 */
export function googleTagBootstrap(tagId: string): string {
  const isGtm = tagId.startsWith("GTM-");
  const src = isGtm
    ? `https://www.googletagmanager.com/gtm.js?id=${tagId}`
    : `https://www.googletagmanager.com/gtag/js?id=${tagId}`;
  return `(function(w,d){
w.dataLayer=w.dataLayer||[];
w.gtag=w.gtag||function(){w.dataLayer.push(arguments);};
var granted=false;
try{granted=w.localStorage.getItem('${CONSENT_STORAGE_KEY}')==='granted';}catch(e){}
if(!w.__jsyxiConsent){w.__jsyxiConsent=1;w.gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:granted?'granted':'denied',wait_for_update:500});}
w.gtag('js',new Date());
${isGtm ? `w.dataLayer.push({'gtm.start':new Date().getTime(),event:'gtm.js'});` : `w.gtag('config','${tagId}');`}
var s=d.createElement('script');s.async=true;s.src='${src}';
d.head.appendChild(s);
})(window,document);`;
}

export function GoogleTag() {
  if (!TAG_ID || !/^(GTM|GT|G)-[A-Z0-9]+$/.test(TAG_ID)) return null;
  return (
    <>
      <Script id="google-tag" strategy="lazyOnload">
        {googleTagBootstrap(TAG_ID)}
      </Script>
      <ConsentBanner />
    </>
  );
}
