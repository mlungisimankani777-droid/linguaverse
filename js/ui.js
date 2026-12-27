// Small DOM / UI helpers shared across views.

export function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

export function $(sel, root = document) { return root.querySelector(sel); }
export function $$(sel, root = document) { return [...root.querySelectorAll(sel)]; }

export function on(root, sel, evt, fn) {
  root.querySelectorAll(sel).forEach((el) => el.addEventListener(evt, fn));
}

export function timeAgo(ts) {
  const s = Math.floor((Date.now() - ts) / 1000);
  if (s < 60) return 'just now';
  const m = Math.floor(s / 60); if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60); if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24); if (d < 7) return `${d}d ago`;
  return new Date(ts).toLocaleDateString();
}

export function toast({ icon = '✅', title, message, kind = '' }) {
  const host = document.getElementById('toasts');
  const el = document.createElement('div');
  el.className = 'toast ' + kind;
  el.innerHTML = `<div class="ico">${icon}</div><div><h5>${esc(title)}</h5>${message ? `<p>${esc(message)}</p>` : ''}</div>`;
  host.appendChild(el);
  setTimeout(() => { el.style.animation = 'slideOut .3s forwards'; setTimeout(() => el.remove(), 320); }, 4200);
}

export function showAchievements(list) {
  (list || []).forEach((a, i) => {
    setTimeout(() => {
      toast({ icon: a.icon, kind: 'ach', title: `Achievement unlocked · ${a.name}`, message: a.desc });
    }, i * 550);
  });
  if (list && list.length) confetti();
}

export function confetti() {
  const host = document.createElement('div');
  host.className = 'confetti';
  const colors = ['#6d8cff', '#a86bff', '#ff6bcb', '#34d399', '#fbbf24', '#38bdf8'];
  for (let i = 0; i < 90; i++) {
    const p = document.createElement('i');
    p.style.left = Math.random() * 100 + 'vw';
    p.style.background = colors[i % colors.length];
    p.style.animationDuration = (1.8 + Math.random() * 1.6) + 's';
    p.style.animationDelay = (Math.random() * 0.5) + 's';
    p.style.opacity = 0.9;
    host.appendChild(p);
  }
  document.body.appendChild(host);
  setTimeout(() => host.remove(), 3800);
}

export function modal(html, { onClose } = {}) {
  const root = document.getElementById('modal-root');
  const bg = document.createElement('div');
  bg.className = 'modal-bg';
  bg.innerHTML = `<div class="modal">${html}</div>`;
  root.appendChild(bg);
  const close = () => { bg.remove(); if (onClose) onClose(); };
  bg.addEventListener('click', (e) => { if (e.target === bg) close(); });
  return { el: bg.querySelector('.modal'), close };
}

export function scoreColor(p) {
  if (p >= 90) return 'var(--good)';
  if (p >= 60) return 'var(--warn)';
  return 'var(--bad)';
}

export function lvlTag(level, accent) {
  return `<span class="lvl" style="background:${accent}26;color:${accent};border:1px solid ${accent}55">${level}</span>`;
}
