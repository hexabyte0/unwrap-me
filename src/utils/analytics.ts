import { initializeApp } from 'firebase/app';
import { Analytics, getAnalytics, isSupported, logEvent } from 'firebase/analytics';

const firebaseConfig = {
  apiKey: 'AIzaSyBi-FoX_5ggdN5n9XjRmsndmRuk13l0pf8',
  authDomain: 'unwrap-me-fe94c.firebaseapp.com',
  projectId: 'unwrap-me-fe94c',
  storageBucket: 'unwrap-me-fe94c.firebasestorage.app',
  messagingSenderId: '987620295882',
  appId: '1:987620295882:web:1470f79c6bdc69418ae033',
  measurementId: 'G-7NVHHJT42D',
};

let analyticsPromise: Promise<Analytics | null> | null = null;

export function initAnalytics(): Promise<Analytics | null> {
  if (analyticsPromise) {
    return analyticsPromise;
  }

  analyticsPromise = (async () => {
    try {
      if (typeof window === 'undefined') return null;
      const supported = await isSupported();
      if (!supported) return null;
      const app = initializeApp(firebaseConfig);
      return getAnalytics(app);
    } catch {
      return null;
    }
  })();

  return analyticsPromise;
}

export function trackEvent(
  eventName: string,
  eventParams?: Record<string, string | number | boolean>,
): void {
  try {
    void initAnalytics()
      .then((analytics) => {
        if (!analytics) return;
        try {
          logEvent(analytics, eventName, eventParams);
        } catch {
          // Silently ignore logging failures (e.g. ad-blockers)
        }
      })
      .catch(() => {
        // Silently ignore initialization failures
      });
  } catch {
    // Never disrupt UI or animations
  }
}

export function trackPageView(pageTitle?: string, pagePath?: string): void {
  if (typeof window === 'undefined') return;
  trackEvent('page_view', {
    page_title: pageTitle ?? document.title,
    page_location: window.location.href,
    page_path: pagePath ?? window.location.pathname,
  });
}
