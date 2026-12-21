'use client';

// The address behind the download QR code (on the site and on the printed
// flyers) and the phone "Get the app" buttons. A phone is sent on to its own
// store at once; a computer goes to the home page. The address and that
// behaviour must not change: flyers in the wild point here.
//
// What shows meanwhile, and stays in the browser afterwards, is GetAppScreen.

import { useEffect, useState } from 'react';
import { APP_CONFIG, getDeviceType, buildStoreUrl } from '@/lib/app-config';
import { trackStoreClick } from '@/lib/analytics';
import { GetAppScreen } from '@/components/site/GetAppScreen';

export default function DownloadRedirect() {
  // The store links carrying whatever utm_* details the scanned link had, so
  // a tap on a button is credited the same way as the automatic jump.
  const [links, setLinks] = useState({ appStore: APP_CONFIG.appStoreUrl, play: APP_CONFIG.playStoreUrl });

  useEffect(() => {
    const device = getDeviceType();
    const incoming = new URLSearchParams(window.location.search);
    const utmParams: Record<string, string> = {};
    for (const [key, value] of incoming.entries()) {
      if (key.startsWith('utm_')) utmParams[key] = value;
    }
    const appStore = buildStoreUrl(APP_CONFIG.appStoreUrl, utmParams);
    const play = buildStoreUrl(APP_CONFIG.playStoreUrl, utmParams);
    if (Object.keys(utmParams).length > 0) setLinks({ appStore, play });

    if (device === 'ios') {
      trackStoreClick('app_store', 'download_redirect', appStore);
      window.location.href = appStore;
    } else if (device === 'android') {
      if (APP_CONFIG.playStoreAvailable) {
        trackStoreClick('play_store', 'download_redirect', play);
        window.location.href = play;
      }
    } else {
      // Desktop → homepage where the badges live
      window.location.href = APP_CONFIG.homeUrl;
    }
  }, []);

  return <GetAppScreen links={links} screen="download_redirect" />;
}
