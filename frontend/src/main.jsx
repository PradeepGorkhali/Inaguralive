import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.jsx';
import './index.css';

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    window.__deferredPWAInstallPrompt = e;
    window.dispatchEvent(new CustomEvent('inagura:pwa-installable'));
  });
  window.addEventListener('appinstalled', () => {
    window.__deferredPWAInstallPrompt = null;
  });
}

registerSW({ immediate: true });

createRoot(document.getElementById('root')).render(<App />);
