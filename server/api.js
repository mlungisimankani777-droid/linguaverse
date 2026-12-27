'use strict';
/**
 * API layer. Exposes a single `handle(ctx)` dispatcher consumed by server.js.
 */
const db = require('./db');
const auth = require('./auth');
const { COURSES, COURSE_MAP, LESSON_MAP, LANGUAGES, LEVELS } = require('./content');
const game = require('./gamification');

const LEVEL_ORDER = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const AVATARS = ['🦊', '🐼', '🐧', '🦉', '🐨', '🐯', '🦁', '🐸', '🐙', '🦄', '🐢', '🦋'];

function todayStr(d) {
  const dt = d ? new Date(d) : new Date();
  return dt.toISOString().slice(0, 10);
}

/* ------------------------------------------------------------------ */
/* Seed demo community                                                 */
/* ------------------------------------------------------------------ */
function ensureSeed() {
  const store = db.get();
  if (store.meta.seeded) return;
  const demo = [
    { username: 'Yuki',    email: 'yuki@demo.io',    avatar: '🐼', lang: 'ja', bio: '英語を勉強しています！' },
    { username: 'Minji',   email: 'minji@demo.io',   avatar: '🦊', lang: 'ko', bio: 'Learning Korean & English.' },
    { username: 'Sofía',   email: 'sofia@demo.io',   avatar: '🦋', lang: 'es', bio: '¡Hola a todos!' },
    { username: 'Léa',     email: 'lea@demo.io',     avatar: '🐧', lang: 'fr', bio: 'Bonjour, je suis Léa.' },
    { username: 'Hans',    email: 'hans@demo.io',    avatar: '🐨', lang: 'de', bio: 'Hallo zusammen!' },
  ];
  const users = demo.map((d, i) => {
    const { salt, hash } = auth.hashPassword('demo1234');
    return {
      id: db.id('u'), username: d.username, email: d.email, avatar: d.avatar, bio: d.bio,
      salt, hash, createdAt: Date.now() - (9 - i) * 86400000, lastActive: Date.now(),
      xp: 420 - i * 45, learningLangs: [d.lang === 'en' ? 'en' : d.lang, 'en'],
      lessons: {}, skill: emptySkill(), perfectCount: 0, achievements: [],
      dailyXp: { [todayStr()]: 30 }, following: [],
    };
  });
  store.users.push(...users);

  const posts = [
    { u: 0, lang: 'ja', content: '今日、はじめて 日本語で 自己紹介できました！Really proud of my streak 🔥' },
    { u: 1, lang: 'ko', content: 'Just hit a 7-day streak studying 한국어 🇰🇷 Korean listening is getting easier!' },
    { u: 2, lang: 'es', content: 'La parte más difícil del español es el subjuntivo… but I keep practicing every day 💪' },
    { u: 3, lang: 'fr', content: 'Astuce : écouter des podcasts français pendant le trajet 🎧' },
    { u: 4, lang: 'de', content: 'Der Dativ ist dem Genitiv sein Tod 😅 aber ich lerne weiter!' },
  ];
  posts.forEach((p, i) => {
    store.posts.push({
      id: db.id('p'), userId: users[p.u].id, content: p.content, lang: p.lang,
      createdAt: Date.now() - (5 - i) * 3600000,
      likes: users.slice(0, (i % 4)).map((u) => u.id),
      comments: [],
    });
  });
  store.meta.seeded = true;
  db.save();
}

function emptySkill() {
  return {
    vocab: { done: 0, correct: 0 }, grammar: { done: 0, correct: 0 },
    listening: { done: 0, correct: 0 }, speaking: { done: 0, correct: 0 },
    reading: { done: 0, correct: 0 },
  };
}

function newUser({ username, email, password, avatar, learningLangs, bio }) {
  const { salt, hash } = auth.hashPassword(password);
  return {
    id: db.id('u'), username, email: email.toLowerCase(),
    avatar: avatar || AVATARS[Math.floor(Math.random() * AVATARS.length)],
    bio: bio || '',
    salt, hash, createdAt: Date.now(), lastActive: Date.now(),
    xp: 0, learningLangs: learningLangs && learningLangs.length ? learningLangs : ['en'],
    lessons: {}, skill: emptySkill(), perfectCount: 0, achievements: [],
    dailyXp: {}, following: [],
  };
}

/* ------------------------------------------------------------------ */
/* Stats + achievement plumbing                                        */
/* ------------------------------------------------------------------ */
function computeStreak(dailyXp) {
  const cursor = new Date();
  if (!dailyXp[todayStr(cursor)]) cursor.setDate(cursor.getDate() - 1);
  let streak = 0;
  while (dailyXp[todayStr(cursor)]) { streak += 1; cursor.setDate(cursor.getDate() - 1); }
  return streak;
}

function reachedB1(user) {
  const langs = new Set(COURSES.map((c) => c.lang));
  for (const lang of langs) {
    const gate = COURSES.filter((c) => c.lang === lang && (c.level === 'A1' || c.level === 'A2'));
    if (gate.length && gate.every((c) => c.units.every((u) => u.lessons.every((l) => user.lessons[l.id])))) return true;
  }
  return false;
}

function likesReceived(user, store) {
  return store.posts.filter((p) => p.userId === user.id).reduce((n, p) => n + p.likes.length, 0);
}

function computeStats(user, store) {
  const seen = [];
  for (const p of store.posts) if (p.userId === user.id) seen.push(p);
  return {
    xp: user.xp,
    lessonsDone: Object.keys(user.lessons).length,
    streak: computeStreak(user.dailyXp),
    longestStreak: user.longestStreak || computeStreak(user.dailyXp),
    langs: user.learningLangs,
    skill: {
      vocab: user.skill.vocab.done, grammar: user.skill.grammar.done,
      listening: user.skill.listening.done, speaking: user.skill.speaking.done,
      reading: user.skill.reading.done,
    },
    perfectCount: user.perfectCount || 0,
    posts: seen.length,
    likesReceived: likesReceived(user, store),
    reachedB1: reachedB1(user),
  };
}

/** Recompute unlocked achievements, persist any newly earned. */
function syncAchievements(user, store) {
  const before = new Set(user.achievements);
  const now = game.unlocked(computeStats(user, store));
  const newly = now.filter((id) => !before.has(id));
  user.achievements = now;
  return newly.map((id) => game.ACH_MAP[id]);
}

function awardXp(user, amount, store) {
  user.xp = (user.xp || 0) + amount;
  const key = todayStr();
  user.dailyXp[key] = (user.dailyXp[key] || 0) + amount;
  user.lastActive = Date.now();
  const streak = computeStreak(user.dailyXp);
  if (!user.longestStreak || streak > user.longestStreak) user.longestStreak = streak;
}

/* ------------------------------------------------------------------ */
/* Serialisation                                                       */
/* ------------------------------------------------------------------ */
function publicUser(user, store) {
  return {
    id: user.id, username: user.username, avatar: user.avatar, bio: user.bio,
    xp: user.xp, learningLangs: user.learningLangs || [],
    streak: computeStreak(user.dailyXp || {}),
    lessonsDone: Object.keys(user.lessons || {}).length,
    achievements: (user.achievements || []).map((id) => game.ACH_MAP[id]).filter(Boolean),
    createdAt: user.createdAt,
    posts: store ? store.posts.filter((p) => p.userId === user.id).length : 0,
  };
}

function privateUser(user, store) {
  return Object.assign(publicUser(user, store), { email: user.email });
}

/* ------------------------------------------------------------------ */
/* Level & recommendation engine                                       */
/* ------------------------------------------------------------------ */
function courseCompletion(user, course) {
  let done = 0;
  course.units.forEach((u) => u.lessons.forEach((l) => { if (user.lessons[l.id]) done += 1; }));
  return { done, total: course.totalLessons, pct: Math.round((done / course.totalLessons) * 100) };
}

function nextLessonFor(user, lang) {
  const courses = COURSES.filter((c) => c.lang === lang)
    .sort((a, b) => LEVEL_ORDER.indexOf(a.level) - LEVEL_ORDER.indexOf(b.level));
  let current = null;
  for (const c of courses) {
    const { pct } = courseCompletion(user, c);
    if (pct < 100) { current = c; break; }
  }
  if (!current) current = courses[courses.length - 1];
  for (const c of courses) {
    for (const u of c.units) {
      for (const l of u.lessons) if (!user.lessons[l.id]) return { course: c, unit: u, lesson: l, current };
    }
  }
  return { course: current, unit: current.units[0], lesson: current.units[0].lessons[0], current };
}

function currentLevel(user, lang) {
  const courses = COURSES.filter((c) => c.lang === lang)
    .sort((a, b) => LEVEL_ORDER.indexOf(a.level) - LEVEL_ORDER.indexOf(b.level));
  for (const c of courses) if (courseCompletion(user, c).pct < 100) return c.level;
  return courses[courses.length - 1].level;
}

function skillAccuracy(user) {
  const out = [];
  for (const k of ['vocab', 'grammar', 'listening', 'speaking', 'reading']) {
    const s = user.skill[k];
    out.push({ skill: k, done: s.done, acc: s.done ? s.correct / s.done : 0 });
  }
  return out;
}

const SKILL_LABEL = { vocab: 'Vocabulary', grammar: 'Grammar', listening: 'Listening', speaking: 'Speaking', reading: 'Reading' };
const SKILL_ICON = { vocab: '🗂️', grammar: '🧩', listening: '🎧', speaking: '🎙️', reading: '📖' };

function buildRecommendations(user, store) {
  const recs = [];
  const primary = (user.learningLangs && user.learningLangs[0]) || 'en';
  const meta = LANGUAGES[primary] || LANGUAGES.en;

  // 1. Continue the main path
  const nx = nextLessonFor(user, primary);
  if (nx && nx.lesson) {
    recs.push({
      id: 'continue', icon: '🎯', accent: '#6366f1',
      title: `Continue ${meta.name}: ${nx.course.title}`,
      subtitle: `Next up — ${nx.lesson.icon} ${nx.lesson.title}`,
      reason: `You're at ${currentLevel(user, primary)} in ${meta.name}. Keep the momentum going.`,
      action: { type: 'lesson', courseId: nx.course.id, lessonId: nx.lesson.id, lang: primary },
    });
  }

  // 2. Strengthen weakest skill
  const accs = skillAccuracy(user);
  const practiced = accs.filter((a) => a.done >= 3);
  const weakest = (practiced.length ? practiced : accs).sort((a, b) => a.acc - b.acc)[0];
  recs.push({
    id: 'weak', icon: SKILL_ICON[weakest.skill], accent: '#f59e0b',
    title: `Sharpen your ${SKILL_LABEL[weakest.skill]}`,
    subtitle: weakest.done ? `${Math.round(weakest.acc * 100)}% accuracy — a quick drill will help` : 'Try a starter drill to set a baseline',
    reason: practiced.length ? `This is your weakest area right now.` : `Balance your skills with a ${SKILL_LABEL[weakest.skill]} session.`,
    action: { type: 'practice', skill: weakest.skill, lang: primary },
  });

  // 3. Vocabulary SRS review
  recs.push({
    id: 'srs', icon: '🔁', accent: '#10b981',
    title: 'Spaced-repetition review',
    subtitle: 'Revisit words before you forget them',
    reason: 'Short daily reviews are the fastest way to long-term memory.',
    action: { type: 'practice', skill: 'vocab', lang: primary, srs: true },
  });

  // 4. Streak nudge
  const streak = computeStreak(user.dailyXp);
  if (streak === 0) {
    recs.push({
      id: 'streak', icon: '🔥', accent: '#ef4444',
      title: 'Start a new streak today',
      subtitle: 'Complete one lesson to light the flame',
      reason: 'Consistency beats intensity. One lesson is enough.',
      action: { type: 'practice', skill: 'listening', lang: primary },
    });
  } else if (streak >= 3) {
    recs.push({
      id: 'streak', icon: '🔥', accent: '#ef4444',
      title: `Protect your ${streak}-day streak`,
      subtitle: 'A 5-minute session keeps it alive',
      reason: 'You have studied several days in a row — do not break the chain!',
      action: { type: 'practice', skill: 'speaking', lang: primary },
    });
  }

  // 5. Community nudge
  recs.push({
    id: 'community', icon: '💬', accent: '#3b82f6',
    title: 'Share a win with the community',
    subtitle: 'Post an update and earn the Community Voice badge',
    reason: 'Learners who share progress are more likely to stay consistent.',
    action: { type: 'route', path: '#/community' },
  });

  return recs;
}

/* ------------------------------------------------------------------ */
/* Router                                                              */
/* ------------------------------------------------------------------ */
function fail(status, message) { const e = new Error(message); e.status = status; return e; }

async function handle(ctx) {
  ensureSeed();
  const { method, path, query, body } = ctx;
  const store = db.get();
  const user = auth.userForToken(ctx.token);

  const requireUser = () => { if (!user) throw fail(401, 'Authentication required'); return user; };

  /* ---------------- auth ---------------- */
  if (path === '/api/auth/register' && method === 'POST') {
    const { username, email, password, learningLangs, bio } = body;
    if (!username || username.trim().length < 2) throw fail(400, 'Username must be at least 2 characters');
    if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw fail(400, 'Valid email required');
    if (!password || password.length < 6) throw fail(400, 'Password must be at least 6 characters');
    if (store.users.some((u) => u.email === email.toLowerCase())) throw fail(409, 'Email already registered');
    if (store.users.some((u) => u.username.toLowerCase() === username.toLowerCase())) throw fail(409, 'Username taken');
    const u = newUser({ username: username.trim(), email, password, learningLangs, bio });
    store.users.push(u);
    const token = auth.createSession(u.id);
    db.save();
    return { status: 201, json: { token, user: privateUser(u, store) }, cookies: cookieFor(token) };
  }

  if (path === '/api/auth/login' && method === 'POST') {
    const { identifier, password } = body;
    const id = (identifier || body.email || body.username || '').toLowerCase();
    const u = store.users.find((x) => x.email === id || x.username.toLowerCase() === id);
    if (!u || !auth.verifyPassword(password || '', u.salt, u.hash)) throw fail(401, 'Invalid credentials');
    u.lastActive = Date.now();
    const token = auth.createSession(u.id);
    db.save();
    return { json: { token, user: privateUser(u, store) }, cookies: cookieFor(token) };
  }

  if (path === '/api/auth/logout' && method === 'POST') {
    auth.destroySession(ctx.token);
    return { json: { ok: true }, cookies: 'sid=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax' };
  }

  /* ---------------- me ---------------- */
  if (path === '/api/me' && method === 'GET') {
    if (!user) throw fail(401, 'Not logged in');
    return { json: { user: privateUser(user, store), stats: computeStats(user, store) } };
  }

  if (path === '/api/me' && method === 'PUT') {
    const u = requireUser();
    const { avatar, bio, learningLangs } = body;
    if (avatar) u.avatar = avatar;
    if (typeof bio === 'string') u.bio = bio.slice(0, 200);
    if (Array.isArray(learningLangs) && learningLangs.length) {
      u.learningLangs = learningLangs.filter((l) => LANGUAGES[l]);
    }
    db.save();
    return { json: { user: privateUser(u, store) } };
  }

  /* ---------------- catalog ---------------- */
  if (path === '/api/courses' && method === 'GET') {
    const lang = query.lang;
    let list = COURSES;
    if (lang) list = list.filter((c) => c.lang === lang);
    const view = list.map((c) => {
      const done = user ? courseCompletion(user, c) : { done: 0, total: c.totalLessons, pct: 0 };
      return {
        id: c.id, lang: c.lang, language: c.language, nativeName: c.nativeName, flag: c.flag,
        level: c.level, levelName: c.levelName, levelNameZh: c.levelNameZh, accent: c.accent,
        title: c.title, description: c.description, totalLessons: c.totalLessons, totalXp: c.totalXp,
        units: c.units.length,
        progress: done,
      };
    });
    return { json: { courses: view, languages: LANGUAGES, levels: LEVELS } };
  }

  const courseMatch = path.match(/^\/api\/courses\/([\w-]+)$/);
  if (courseMatch && method === 'GET') {
    const c = COURSE_MAP[courseMatch[1]];
    if (!c) throw fail(404, 'Course not found');
    const view = JSON.parse(JSON.stringify(c));
    view.units.forEach((u) => u.lessons.forEach((l) => {
      const rec = user && user.lessons[l.id];
      l.completed = !!rec;
      l.bestScore = rec ? rec.bestScore : null;
    }));
    return { json: { course: view, progress: user ? courseCompletion(user, c) : null } };
  }

  const lessonMatch = path.match(/^\/api\/lessons\/([\w-]+)$/);
  if (lessonMatch && method === 'GET') {
    const entry = LESSON_MAP[lessonMatch[1]];
    if (!entry) throw fail(404, 'Lesson not found');
    return {
      json: {
        lesson: entry.lesson, unit: { id: entry.unit.id, title: entry.unit.title },
        course: { id: entry.course.id, title: entry.course.title, lang: entry.course.lang,
          language: entry.course.language, flag: entry.course.flag, level: entry.course.level,
          accent: entry.course.accent, speechCode: entry.course.speechCode },
        completed: !!(user && user.lessons[entry.lesson.id]),
      },
    };
  }

  /* -------- practice pool (standalone drills) -------- */
  if (path === '/api/practice/pool' && method === 'GET') {
    const skill = query.skill || 'vocab';
    const lang = query.lang;
    const langs = lang ? [lang] : (user ? user.learningLangs : Object.keys(LANGUAGES));
    const pool = [];
    COURSES.filter((c) => langs.includes(c.lang)).forEach((c) => c.units.forEach((u) => u.lessons.forEach((l) => {
      if (l.type !== skill) return;
      const meta = { lang: c.lang, speech: c.speechCode, flag: c.flag };
      if (skill === 'vocab' && l.items) l.items.forEach((it) => pool.push(Object.assign({
        type: 'card', front: it.term, reading: it.reading, back: it.translation,
        example: it.example, exampleTrans: it.exampleTranslation,
      }, meta)));
      else if (skill === 'grammar' && l.exercises) l.exercises.forEach((e) => pool.push(Object.assign({
        type: 'mcq', q: e.prompt, options: e.options, answer: e.answer, explanation: e.explanation, rule: l.rule,
      }, meta)));
      else if (skill === 'listening' && l.items) l.items.forEach((it) => pool.push(Object.assign({
        type: 'listen', text: it.text, translation: it.translation, q: it.question, options: it.options, answer: it.answer,
      }, meta)));
      else if (skill === 'speaking' && l.items) l.items.forEach((it) => pool.push(Object.assign({
        type: 'speak', text: it.text, translation: it.translation, tip: it.tip,
      }, meta)));
      else if (skill === 'reading' && l.questions) l.questions.forEach((q) => pool.push(Object.assign({
        type: 'read', passage: l.passage, translation: l.translation, q: q.prompt, options: q.options, answer: q.answer,
      }, meta)));
    })));
    shuffle(pool);
    return { json: { skill, items: pool.slice(0, 12) } };
  }

  /* ---------------- progress ---------------- */
  if (path === '/api/progress/lesson' && method === 'POST') {
    const u = requireUser();
    const { lessonId, score } = body;
    const entry = LESSON_MAP[lessonId];
    if (!entry) throw fail(404, 'Unknown lesson');
    const sc = Math.max(0, Math.min(100, Math.round(score || 0)));
    const prev = u.lessons[lessonId];
    const firstTime = !prev;
    const best = prev ? Math.max(prev.bestScore, sc) : sc;
    u.lessons[lessonId] = {
      bestScore: best, attempts: (prev ? prev.attempts : 0) + 1,
      lastAt: Date.now(), firstAt: prev ? prev.firstAt : Date.now(),
    };
    // skill credit
    const st = entry.lesson.type;
    if (u.skill[st]) {
      const n = (entry.lesson.items && entry.lesson.items.length) || (entry.lesson.exercises && entry.lesson.exercises.length) || 5;
      u.skill[st].done += n;
      u.skill[st].correct += Math.round((n * sc) / 100);
    }
    if (sc === 100 && firstTime) u.perfectCount = (u.perfectCount || 0) + 1;
    const baseXp = Math.round(entry.lesson.xp * (0.5 + 0.5 * sc / 100));
    let gained = firstTime ? baseXp : Math.round(baseXp * 0.3);
    const days = Object.keys(u.dailyXp).length;
    awardXp(u, gained, store);
    const newly = syncAchievements(u, store);
    db.save();
    return { json: { ok: true, gainedXp: gained, bestScore: best, firstTime, newAchievements: newly, stats: computeStats(u, store) } };
  }

  if (path === '/api/progress/practice' && method === 'POST') {
    const u = requireUser();
    const { skill, count, correct } = body;
    if (!u.skill[skill]) throw fail(400, 'Unknown skill');
    const c = Math.max(0, Math.round(count || 0));
    const ok = Math.max(0, Math.min(c, Math.round(correct || 0)));
    u.skill[skill].done += c;
    u.skill[skill].correct += ok;
    const gained = Math.min(30, ok);
    awardXp(u, gained, store);
    const newly = syncAchievements(u, store);
    db.save();
    return { json: { ok: true, gainedXp: gained, newAchievements: newly, stats: computeStats(u, store) } };
  }

  if (path === '/api/progress' && method === 'GET') {
    const u = requireUser();
    const byLang = {};
    u.learningLangs.forEach((lang) => {
      const courses = COURSES.filter((c) => c.lang === lang)
        .sort((a, b) => LEVEL_ORDER.indexOf(a.level) - LEVEL_ORDER.indexOf(b.level));
      byLang[lang] = courses.map((c) => Object.assign({ id: c.id, title: c.title, level: c.level, accent: c.accent }, courseCompletion(u, c)));
    });
    const recent = Object.entries(u.lessons)
      .map(([lid, rec]) => {
        const e = LESSON_MAP[lid];
        return e ? { lessonId: lid, title: e.lesson.title, type: e.lesson.type, icon: e.lesson.icon,
          courseId: e.course.id, courseTitle: e.course.title, lang: e.course.lang, flag: e.course.flag,
          score: rec.bestScore, lastAt: rec.lastAt } : null;
      })
      .filter(Boolean).sort((a, b) => b.lastAt - a.lastAt).slice(0, 12);
    const last14 = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i);
      const key = todayStr(d);
      last14.push({ date: key, xp: u.dailyXp[key] || 0 });
    }
    return {
      json: {
        stats: computeStats(u, store),
        byLang,
        recent,
        activity: last14,
        skill: u.skill,
        achievements: game.ACHIEVEMENTS.map((a) => Object.assign({}, a, { unlocked: (u.achievements || []).includes(a.id) })),
      },
    };
  }

  /* ---------------- recommendations ---------------- */
  if (path === '/api/recommendations' && method === 'GET') {
    const u = requireUser();
    return { json: { recommendations: buildRecommendations(u, store), level: currentLevel(u, (u.learningLangs[0] || 'en')) } };
  }

  /* ---------------- achievements ---------------- */
  if (path === '/api/achievements' && method === 'GET') {
    const list = game.ACHIEVEMENTS.map((a) => Object.assign({}, a, { unlocked: !!(user && (user.achievements || []).includes(a.id)) }));
    return { json: { achievements: list, unlockedCount: user ? (user.achievements || []).length : 0, total: list.length } };
  }

  /* ---------------- leaderboard ---------------- */
  if (path === '/api/leaderboard' && method === 'GET') {
    const lang = query.lang;
    let ranked = store.users.map((u) => ({
      id: u.id, username: u.username, avatar: u.avatar,
      xp: lang ? xpForLang(u, lang) : u.xp,
      streak: computeStreak(u.dailyXp || {}),
      langs: u.learningLangs || [],
    }));
    if (lang) ranked = ranked.filter((r) => r.langs.includes(lang));
    ranked.sort((a, b) => b.xp - a.xp);
    return { json: { leaderboard: ranked.slice(0, 20).map((r, i) => Object.assign({ rank: i + 1 }, r)) } };
  }

  /* ---------------- community feed ---------------- */
  if (path === '/api/feed' && method === 'GET') {
    const lang = query.lang;
    let posts = store.posts.slice().sort((a, b) => b.createdAt - a.createdAt);
    if (lang) posts = posts.filter((p) => p.lang === lang);
    const view = posts.map((p) => feedPost(p, store, user));
    const langs = [...new Set(store.posts.map((p) => p.lang).filter(Boolean))];
    return { json: { posts: view, activeLangs: langs } };
  }

  if (path === '/api/feed' && method === 'POST') {
    const u = requireUser();
    const { content, lang } = body;
    if (!content || !content.trim()) throw fail(400, 'Post cannot be empty');
    const post = {
      id: db.id('p'), userId: u.id, content: content.trim().slice(0, 500),
      lang: lang || (u.learningLangs[0] || 'en'), createdAt: Date.now(), likes: [], comments: [],
    };
    store.posts.push(post);
    const newly = syncAchievements(u, store);
    db.save();
    return { status: 201, json: { post: feedPost(post, store, u), newAchievements: newly } };
  }

  const likeMatch = path.match(/^\/api\/feed\/([\w-]+)\/like$/);
  if (likeMatch && method === 'POST') {
    const u = requireUser();
    const post = store.posts.find((p) => p.id === likeMatch[1]);
    if (!post) throw fail(404, 'Post not found');
    const i = post.likes.indexOf(u.id);
    if (i >= 0) post.likes.splice(i, 1); else post.likes.push(u.id);
    const newly = syncAchievements(u, store);
    db.save();
    return { json: { post: feedPost(post, store, u), newAchievements: newly } };
  }

  const commentMatch = path.match(/^\/api\/feed\/([\w-]+)\/comment$/);
  if (commentMatch && method === 'POST') {
    const u = requireUser();
    const post = store.posts.find((p) => p.id === commentMatch[1]);
    if (!post) throw fail(404, 'Post not found');
    const text = (body.text || '').trim();
    if (!text) throw fail(400, 'Comment cannot be empty');
    post.comments.push({ id: db.id('c'), userId: u.id, text: text.slice(0, 300), createdAt: Date.now() });
    db.save();
    return { json: { post: feedPost(post, store, u) } };
  }

  /* ---------------- public profile ---------------- */
  const userMatch = path.match(/^\/api\/users\/([\w-]+)$/);
  if (userMatch && method === 'GET') {
    const u = store.users.find((x) => x.id === userMatch[1]);
    if (!u) throw fail(404, 'User not found');
    const posts = store.posts.filter((p) => p.userId === u.id).sort((a, b) => b.createdAt - a.createdAt).map((p) => feedPost(p, store, user));
    const byLang = {};
    (u.learningLangs || []).forEach((lang) => {
      byLang[lang] = {
        level: currentLevel(u, lang),
        courses: COURSES.filter((c) => c.lang === lang).map((c) => Object.assign({ id: c.id, title: c.title, level: c.level }, courseCompletion(u, c))),
      };
    });
    return { json: { user: publicUser(u, store), stats: computeStats(u, store), posts, byLang } };
  }

  /* ---------------- platform stats ---------------- */
  if (path === '/api/platform' && method === 'GET') {
    return {
      json: {
        learners: store.users.length,
        posts: store.posts.length,
        courses: COURSES.length,
        lessons: COURSES.reduce((n, c) => n + c.totalLessons, 0),
        languages: Object.values(LANGUAGES).map((l) => ({ code: Object.keys(LANGUAGES).find((k) => LANGUAGES[k] === l), name: l.name, native: l.native, flag: l.flag })),
      },
    };
  }

  return null;
}

/* ------------------------------------------------------------------ */
/* small helpers                                                       */
/* ------------------------------------------------------------------ */
function cookieFor(token) {
  return `sid=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${60 * 60 * 24 * 30}`;
}

function xpForLang(user, lang) {
  let xp = 0;
  for (const [lid, rec] of Object.entries(user.lessons || {})) {
    const e = LESSON_MAP[lid];
    if (e && e.course.lang === lang) xp += e.lesson.xp;
  }
  return xp;
}

function feedPost(p, store, viewer) {
  const author = store.users.find((u) => u.id === p.userId) || { username: 'Unknown', avatar: '❓' };
  return {
    id: p.id, content: p.content, lang: p.lang, createdAt: p.createdAt,
    author: { id: author.id, username: author.username, avatar: author.avatar },
    likes: p.likes.length, liked: viewer ? p.likes.includes(viewer.id) : false,
    comments: p.comments.map((c) => {
      const cu = store.users.find((u) => u.id === c.userId) || { username: 'Unknown', avatar: '❓' };
      return { id: c.id, text: c.text, createdAt: c.createdAt, author: { id: cu.id, username: cu.username, avatar: cu.avatar } };
    }),
  };
}

function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

module.exports = { handle };
