import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

// Keep service workers out of development previews and purge any stale PWA cache.
if (import.meta.env.PROD && import.meta.env.MODE !== 'studio') {
  registerSW({ immediate: true });
} else if ('serviceWorker' in navigator) {
  void navigator.serviceWorker
    .getRegistrations()
    .then(async (registrations) => {
      await Promise.all(registrations.map((registration) => registration.unregister()));
      if ('caches' in window) {
        const keys = await window.caches.keys();
        await Promise.all(keys.map((key) => window.caches.delete(key)));
      }
    })
    .catch(() => {
      /* Storage may be disabled in a third-party frame. */
    });
}

createRoot(document.getElementById('root')!).render(<App />);
