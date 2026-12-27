// App bootstrap + hash router.
import { api, state, setToken } from './api.js';
import * as views from './views.js';
import { registerServiceWorker } from './pwa.js';

const app = document.getElementById('app');

function parseHash() {
  const h = location.hash.replace(/^#/, '') || '/';
  const [path, qs] = h.split('?');
  return { path: path || '/', params: new URLSearchParams(qs || '') };
}

async function route() {
  const { path, params } = parseHash();
  const seg = path.split('/').filter(Boolean);
  window.scrollTo({ top: 0 });
  app.classList.remove('narrow');
  views.renderTopbar(path);

  try {
    if (seg.length === 0) return views.landing(app);
    switch (seg[0]) {
      case 'auth': return views.authView(app, params);
      case 'dashboard': return await views.dashboard(app);
      case 'courses': return await views.coursesView(app, params);
      case 'course': return await views.courseView(app, seg[1]);
      case 'lesson': return await views.lessonView(app, seg[1]);
      case 'practice': return seg[1] ? await views.practiceRun(app, seg[1]) : views.practiceHub(app);
      case 'community': return await views.communityView(app, params);
      case 'achievements': return await views.achievementsView(app);
      case 'leaderboard': return await views.leaderboardView(app, params);
      case 'profile': return await views.profileView(app);
      case 'u': return await views.userProfileView(app, seg[1]);
      default: return views.landing(app);
    }
  } catch (e) {
    console.error(e);
    app.innerHTML = `<div class="empty"><div class="ico">😵</div><h3>Something went wrong</h3><p class="muted" style="margin-top:8px">${(e && e.message) || 'Unexpected error'}</p><button class="btn primary" style="margin-top:16px" onclick="location.hash='#/'">Back home</button></div>`;
  }
}

async function boot() {
  if (state.token) {
    try {
      const me = await api.me();
      state.user = me.user;
      state.stats = me.stats;
    } catch (e) {
      setToken(null); state.token = null; state.user = null;
    }
  }
  views.bindRefresh(route);
  window.addEventListener('hashchange', route);
  route();
  registerServiceWorker();
}

boot();
