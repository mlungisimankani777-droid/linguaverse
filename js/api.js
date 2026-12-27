// API client.
//
// Works in two modes without any code change:
//   • server mode  — a Node backend is running (Docker / Render / local dev);
//                    requests go to /api/* over fetch.
//   • static mode  — the site is hosted as pure static files (GitHub Pages);
//                    there is no server, so requests are handled in-browser
//                    by ./local-backend.js and persisted to localStorage.
//
// The mode is auto-detected once at boot by probing /api/platform.
import { localHandle } from './local-backend.js';

const TOKEN_KEY = 'lv_token';
export const state = { user: null, stats: null, token: localStorage.getItem(TOKEN_KEY) || null };

export function setToken(t) {
  state.token = t;
  if (t) localStorage.setItem(TOKEN_KEY, t);
  else localStorage.removeItem(TOKEN_KEY);
}

let modePromise = null;

// Resolve once whether a live backend exists. Any failure (404 HTML page,
// network error, file://) means we are running statically.
function getMode() {
  if (!modePromise) {
    modePromise = (async () => {
      if (location.protocol === 'file:') return 'local';
      try {
        const res = await fetch('api/platform', { headers: { Accept: 'application/json' } });
        if (res.ok) {
          const data = await res.json().catch(() => null);
          if (data && (data.courses || data.mode)) return data.mode === 'local' ? 'local' : 'server';
        }
      } catch (e) { /* no backend — fall through */ }
      return 'local';
    })();
  }
  return modePromise;
}

function parseQuery(path) {
  const qi = path.indexOf('?');
  if (qi < 0) return { pathname: path, query: {} };
  const query = {};
  new URLSearchParams(path.slice(qi + 1)).forEach((v, k) => { query[k] = v; });
  return { pathname: path.slice(0, qi), query };
}

async function req(method, path, body) {
  const mode = await getMode();

  if (mode === 'local') {
    const { pathname, query } = parseQuery(path);
    let out = null;
    try {
      out = await localHandle({ method, path: pathname, query, body: body || {}, token: state.token });
    } catch (e) {
      e.status = e.status || 500;
      throw e;
    }
    if (!out) {
      const err = new Error(`Unknown endpoint (${method} ${pathname})`);
      err.status = 404;
      throw err;
    }
    return out.json;
  }

  const headers = { 'Content-Type': 'application/json' };
  if (state.token) headers['Authorization'] = 'Bearer ' + state.token;
  const res = await fetch(path, { method, headers, body: body ? JSON.stringify(body) : undefined });
  let data = null;
  try { data = await res.json(); } catch (e) { /* no body */ }
  if (!res.ok) {
    const err = new Error((data && data.error) || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

export const api = {
  get: (p) => req('GET', p),
  post: (p, b) => req('POST', p, b),
  put: (p, b) => req('PUT', p, b),

  register: (b) => req('POST', '/api/auth/register', b),
  login: (b) => req('POST', '/api/auth/login', b),
  logout: () => req('POST', '/api/auth/logout', {}),
  me: () => req('GET', '/api/me'),
  updateMe: (b) => req('PUT', '/api/me', b),
  platform: () => req('GET', '/api/platform'),
  courses: (lang) => req('GET', '/api/courses' + (lang ? `?lang=${lang}` : '')),
  course: (id) => req('GET', '/api/courses/' + id),
  lesson: (id) => req('GET', '/api/lessons/' + id),
  practicePool: (skill, lang) => req('GET', `/api/practice/pool?skill=${skill}` + (lang ? `&lang=${lang}` : '')),
  completeLesson: (lessonId, score) => req('POST', '/api/progress/lesson', { lessonId, score }),
  recordPractice: (skill, count, correct) => req('POST', '/api/progress/practice', { skill, count, correct }),
  progress: () => req('GET', '/api/progress'),
  recommendations: () => req('GET', '/api/recommendations'),
  achievements: () => req('GET', '/api/achievements'),
  leaderboard: (lang) => req('GET', '/api/leaderboard' + (lang ? `?lang=${lang}` : '')),
  feed: (lang) => req('GET', '/api/feed' + (lang ? `?lang=${lang}` : '')),
  post: (content, lang) => req('POST', '/api/feed', { content, lang }),
  like: (id) => req('POST', `/api/feed/${id}/like`, {}),
  comment: (id, text) => req('POST', `/api/feed/${id}/comment`, { text }),
  user: (id) => req('GET', '/api/users/' + id),
};
