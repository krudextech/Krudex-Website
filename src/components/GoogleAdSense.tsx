export const ADSENSE_CLIENT_ID = "ca-pub-4426585458075819";

/** AdSense loader and site verification. Place inside <head> in the root layout. */
export function GoogleAdSense() {
  return (
    <script
      async
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT_ID}`}
      crossOrigin="anonymous"
    />
  );
}
