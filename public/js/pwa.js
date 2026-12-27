// PWA support: registers the service worker and wires up the Android
// "Add to Home screen" / install flow via beforeinstallprompt.

let deferredPrompt = null;

function isStandalone() {
  return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
}

function showInstallButton() {
  if (isStandalone()) return;
  let b = document.getElementById('installBtn');
  if (!b) {
    b = document.createElement('button');
    b.id = 'installBtn';
    b.className = 'btn primary install-fab';
    b.innerHTML = '⬇ Install app';
    b.onclick = async () => {
      if (!deferredPrompt) return;
      b.disabled = true;
      deferredPrompt.prompt();
      try { await deferredPrompt.userChoice; } catch (e) { /* ignore */ }
      deferredPrompt = null;
      b.remove();
    };
    document.body.appendChild(b);
  }
  b.hidden = false;
}

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  showInstallButton();
});

window.addEventListener('appinstalled', () => {
  deferredPrompt = null;
  const b = document.getElementById('installBtn');
  if (b) b.remove();
});

export function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch((e) => console.warn('Service worker registration failed:', e));
  });
}
