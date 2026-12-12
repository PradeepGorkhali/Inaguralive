import { useCallback, useEffect, useState } from 'react';

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState(() =>
    typeof window !== 'undefined' ? window.__deferredPWAInstallPrompt || null : null
  );
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    const checkStandalone =
      window.matchMedia?.('(display-mode: standalone)')?.matches ||
      window.navigator.standalone === true;
    setIsInstalled(Boolean(checkStandalone));

    const ua = window.navigator.userAgent.toLowerCase();
    const isIOSDevice =
      /iphone|ipad|ipod/.test(ua) ||
      (window.navigator.platform === 'MacIntel' && window.navigator.maxTouchPoints > 1);
    setIsIOS(isIOSDevice);

    const syncEarlyPrompt = () => {
      if (window.__deferredPWAInstallPrompt) {
        setDeferredPrompt(window.__deferredPWAInstallPrompt);
      }
    };

    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      window.__deferredPWAInstallPrompt = e;
      setDeferredPrompt(e);
    };

    const handleAppInstalled = () => {
      window.__deferredPWAInstallPrompt = null;
      setDeferredPrompt(null);
      setIsInstalled(true);
    };

    syncEarlyPrompt();
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('inagura:pwa-installable', syncEarlyPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('inagura:pwa-installable', syncEarlyPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const install = useCallback(async () => {
    const promptEvent = deferredPrompt || window.__deferredPWAInstallPrompt;
    if (promptEvent) {
      await promptEvent.prompt();
      const { outcome } = await promptEvent.userChoice;
      if (outcome === 'accepted') {
        window.__deferredPWAInstallPrompt = null;
        setDeferredPrompt(null);
        setIsInstalled(true);
        return 'accepted';
      }
      return 'dismissed';
    }

    if (isIOS) {
      const link = document.createElement('a');
      link.href = '/api/public/download-app/ios';
      link.download = 'INAGURA-iOS-App.mobileconfig';
      document.body.appendChild(link);
      link.click();
      link.remove();
      return 'ios_profile_downloaded';
    }

    // Wait briefly in case Service Worker finishes activating and queues beforeinstallprompt
    if ('serviceWorker' in navigator) {
      try {
        await Promise.race([
          navigator.serviceWorker.ready,
          new Promise((resolve) => setTimeout(resolve, 600)),
        ]);
        const delayedPrompt = window.__deferredPWAInstallPrompt;
        if (delayedPrompt) {
          await delayedPrompt.prompt();
          const { outcome } = await delayedPrompt.userChoice;
          if (outcome === 'accepted') {
            window.__deferredPWAInstallPrompt = null;
            setDeferredPrompt(null);
            setIsInstalled(true);
            return 'accepted';
          }
          return 'dismissed';
        }
      } catch {
        // ignore SW wait errors
      }
    }

    return 'unavailable';
  }, [deferredPrompt, isIOS]);

  return {
    isInstallable: Boolean(deferredPrompt),
    isInstalled,
    isIOS,
    install,
  };
}
