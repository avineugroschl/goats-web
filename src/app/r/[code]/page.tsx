'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { APP_CONFIG, getDeviceType, buildStoreUrl } from '@/lib/app-config';
import { trackStoreClick } from '@/lib/analytics';
import { GetAppScreen } from '@/components/site/GetAppScreen';

const FIRESTORE_BASE =
  'https://firestore.googleapis.com/v1/projects/goat-db/databases/(default)/documents';

export default function AmbassadorRedirect() {
  const params = useParams<{ code: string }>();
  // The same store links the automatic jump uses (referral code included),
  // for the buttons on the page that stays behind.
  const [links, setLinks] = useState({ appStore: APP_CONFIG.appStoreUrl, play: APP_CONFIG.playStoreUrl });

  useEffect(() => {
    const rawCode = params?.code ?? '';
    const code = rawCode.trim().toUpperCase();

    if (code.length === 0) {
      window.location.href = APP_CONFIG.homeUrl;
      return;
    }

    const device = getDeviceType();

    // Carry through any utm_* the ambassador appended, in addition to ours.
    const incoming = new URLSearchParams(window.location.search);
    const utmParams: Record<string, string> = {
      utm_source: 'ambassador',
      utm_medium: code,
    };
    for (const [key, value] of incoming.entries()) {
      if (key.startsWith('utm_')) utmParams[key] = value;
    }

    const appStore = buildStoreUrl(APP_CONFIG.appStoreUrl, utmParams);
    // Play Install Referrer surfaces the `referrer` query param to the app
    // on first launch. Pass the bare code — Android side decodes
    // url-encoded value and reads it directly.
    const play = buildStoreUrl(APP_CONFIG.playStoreUrl, { ...utmParams, referrer: code });
    setLinks({ appStore, play });
    const destination =
      device === 'ios' ? appStore : device === 'android' ? play : APP_CONFIG.homeUrl;

    // localStorage so iOS users can pick up the code if they come back to
    // the site after installing (web → app handoff). Non-fatal.
    try {
      window.localStorage.setItem('goatsReferralCode', code);
    } catch {
      // Private-mode / quota errors.
    }

    // Fire-and-forget the click log via the Firestore REST API with
    // `keepalive: true`. This is the browser API designed for "complete
    // this request even if the page navigates away" (capped at 64KB).
    //
    // Why not the Firestore Web SDK: `addDoc` requires the SDK to finish
    // its IndexedDB bootstrap before it can issue the network request,
    // which can take 300ms+ on a cold visit and stalls indefinitely
    // under Safari ITP / lockdown mode. The redirect cancels in-flight
    // requests almost immediately, so SDK-bootstrap latency = dropped
    // clicks in the wild.
    //
    // Why no `getDoc` prefilter: `onAmbassadorClickCreated` already
    // deletes orphan clicks whose parent ambassador doesn't exist, so a
    // fake-code click costs one trigger run and self-destructs server
    // side. Skipping the prefilter halves the latency on the happy path.
    //
    // `ts` is client-time (REST API doesn't support `serverTimestamp()`
    // sentinels without a separate documentTransform — for a click
    // counter, ±seconds of clock drift is fine).
    try {
      // Through the site's own server (api/click): a direct database request
      // from a browser is refused.
      void fetch("/api/click", {
        method: "POST",
        headers: { "Content-Type": "text/plain" },
        body: JSON.stringify({ code, platform: device }),
        keepalive: true,
      }).catch(() => {});
    } catch {
      // Network/CSP/blocker errors don't matter — user already redirected.
    }

    if (device === 'ios' || device === 'android') {
      trackStoreClick(
        device === 'ios' ? 'app_store' : 'play_store',
        'referral_redirect',
        destination,
      );
    }
    window.location.href = destination;
  }, [params]);

  // Shown while the jump happens and left in the browser afterwards.
  return <GetAppScreen links={links} screen="referral_redirect" />;
}
