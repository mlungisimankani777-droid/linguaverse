// API client. Token is kept in localStorage and sent as a Bearer header.
const TOKEN_KEY = 'lv_token';
export const state = { user: null, stats: null, token: localStorage.getItem(TOKEN_KEY) || null };

export function setToken(t) {
  state.token = t;
  if (t) localStorage.setItem(TOKEN_KEY, t);
  else localStorage.removeItem(TOKEN_KEY);
}

async function req(method, path, body) {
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
