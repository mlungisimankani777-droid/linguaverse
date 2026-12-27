// All page views + the shared top bar.
import { api, state, setToken } from './api.js';
import { esc, toast, modal, timeAgo, confetti, showAchievements, scoreColor, lvlTag } from './ui.js';
import { runSteps, lessonSteps, speechSupported } from './modules.js';
import { tts } from './speech.js';

const LANGS = [
  { code: 'en', name: 'English', native: 'English', flag: '🇬🇧' },
  { code: 'ja', name: 'Japanese', native: '日本語', flag: '🇯🇵' },
  { code: 'ko', name: 'Korean', native: '한국어', flag: '🇰🇷' },
  { code: 'es', name: 'Spanish', native: 'Español', flag: '🇪🇸' },
  { code: 'fr', name: 'French', native: 'Français', flag: '🇫🇷' },
  { code: 'de', name: 'German', native: 'Deutsch', flag: '🇩🇪' },
  { code: 'zh', name: 'Chinese', native: '中文', flag: '🇨🇳' },
];
const LANG_MAP = Object.fromEntries(LANGS.map((l) => [l.code, l]));
const go = (hash) => { location.hash = hash; };

/* ================================================================== */
/* Top bar                                                             */
/* ================================================================== */
export function renderTopbar(route) {
  const bar = document.getElementById('topbar');
  const u = state.user;
  const seg = route.split('/')[1] || '';
  const segToTab = { dashboard: 'dashboard', courses: 'courses', course: 'courses', lesson: 'courses', practice: 'practice', community: 'community', achievements: 'achievements', leaderboard: 'leaderboard' };
  const activeTab = segToTab[seg] || '';
  const links = [
    ['#/dashboard', 'Learn', 'dashboard'],
    ['#/courses', 'Courses', 'courses'],
    ['#/practice', 'Practice', 'practice'],
    ['#/community', 'Community', 'community'],
    ['#/achievements', 'Achievements', 'achievements'],
    ['#/leaderboard', 'Leaderboard', 'leaderboard'],
  ];
  const nav = links.map(([h, t, key]) =>
    `<a href="${h}" class="${activeTab === key ? 'active' : ''}">${t}</a>`).join('');
  const right = u
    ? `<div class="xp-chip" title="Total XP & streak">⚡ ${u.xp} <span class="flame">🔥 ${u.streak}</span></div>
       <button class="avatar-btn" id="userBtn" title="${esc(u.username)}">${u.avatar}</button>`
    : `<button class="btn sm" id="loginBtn">Log in</button><button class="btn sm primary" id="signupBtn">Get started</button>`;
  bar.innerHTML = `
    <div class="topbar-inner">
      <a href="#/" class="brand"><span class="logo">🌍</span><span>LinguaVerse<br><small>immersion learning</small></span></a>
      <nav class="nav">${nav}</nav>
      <div class="top-right">${right}</div>
    </div>`;
  bar.hidden = false;
  const lb = bar.querySelector('#loginBtn'); if (lb) lb.onclick = () => go('#/auth?mode=login');
  const sb = bar.querySelector('#signupBtn'); if (sb) sb.onclick = () => go('#/auth?mode=register');
  const ub = bar.querySelector('#userBtn'); if (ub) ub.onclick = () => openUserMenu(ub);
}

function openUserMenu(anchor) {
  const u = state.user;
  const m = modal(`
    <div class="row" style="gap:16px;margin-bottom:18px">
      <div class="profile-av" style="width:64px;height:64px;font-size:32px;border-radius:18px">${u.avatar}</div>
      <div><h3 style="font-size:19px">${esc(u.username)}</h3><div class="muted" style="font-size:13px">${esc(u.email || '')}</div></div>
    </div>
    <div class="grid g3" style="gap:10px;margin-bottom:18px">
      <div class="metric" style="padding:12px"><div class="v" style="font-size:20px">⚡ ${u.xp}</div><div class="k">Total XP</div></div>
      <div class="metric" style="padding:12px"><div class="v" style="font-size:20px">🔥 ${u.streak}</div><div class="k">Day streak</div></div>
      <div class="metric" style="padding:12px"><div class="v" style="font-size:20px">📚 ${u.lessonsDone}</div><div class="k">Lessons</div></div>
    </div>
    <button class="btn block" id="prof" style="margin-bottom:8px">👤 View profile</button>
    <button class="btn block" id="lg">Sign out</button>`);
  m.el.querySelector('#prof').onclick = () => { m.close(); go('#/profile'); };
  m.el.querySelector('#lg').onclick = async () => {
    try { await api.logout(); } catch (e) {}
    setToken(null); state.user = null; state.stats = null;
    m.close(); toast({ icon: '👋', title: 'Signed out' }); go('#/'); refresh();
  };
}

/* used to re-render after auth changes */
let _refresh = () => {};
export function bindRefresh(fn) { _refresh = fn; }
function refresh() { _refresh(); }

/* ================================================================== */
/* Landing                                                             */
/* ================================================================== */
export async function landing(app) {
  let stats = { learners: 0, courses: 0, lessons: 0, languages: LANGS };
  try { stats = await api.platform(); } catch (e) {}
  const features = [
    ['🎯', 'Leveled course system', 'Structured CEFR paths from A1 to C2 — always know your next step.'],
    ['🗂️', 'Vocabulary with SRS', 'Spaced-repetition flashcards that adapt to your memory.'],
    ['🧩', 'Grammar exercises', 'Context-rich drills with instant explanations.'],
    ['🎙️', 'Oral shadowing', 'Repeat after native audio and get real pronunciation feedback.'],
    ['🎧', 'Listening training', 'Natural-speed audio with comprehension checks.'],
    ['📈', 'Progress tracking', 'Streaks, XP, accuracy and 14-day activity at a glance.'],
    ['🧭', 'Personalised paths', 'Recommendations tuned to your level and weak spots.'],
    ['🏆', 'Community & badges', 'Learn together, share wins and unlock achievements.'],
  ];
  app.innerHTML = `
    <section class="hero fade-in">
      <div class="eyebrow">English · 日本語 · 한국어 · Español · Français · Deutsch · 中文</div>
      <h1 style="margin-top:14px">Learn a language by<br><span class="grad">living in it.</span></h1>
      <p>An immersive platform that blends leveled courses, adaptive practice and a supportive community — so every day moves you closer to fluency.</p>
      <div class="hero-cta">
        <button class="btn lg primary" id="cta">Start learning free →</button>
        <button class="btn lg" id="explore">Browse courses</button>
      </div>
      <div class="lang-marquee">
        ${LANGS.map((l) => `<div class="lang-pill"><span class="f">${l.flag}</span><span>${l.native}</span></div>`).join('')}
      </div>
      <div class="stat-strip">
        <div><div class="n">${stats.learners}</div><div class="l">learners</div></div>
        <div><div class="n">${stats.courses}</div><div class="l">courses</div></div>
        <div><div class="n">${stats.lessons}</div><div class="l">lessons</div></div>
        <div><div class="n">${stats.languages ? stats.languages.length : 7}</div><div class="l">languages</div></div>
      </div>
    </section>
    <section class="grid g4 feature-grid">
      ${features.map(([i, t, d]) => `<div class="card hover feature"><div class="ico">${i}</div><h3>${t}</h3><p>${d}</p></div>`).join('')}
    </section>`;
  app.querySelector('#cta').onclick = () => go(state.user ? '#/dashboard' : '#/auth?mode=register');
  app.querySelector('#explore').onclick = () => go('#/courses');
}

/* ================================================================== */
/* Auth                                                                */
/* ================================================================== */
export function authView(app, params) {
  let mode = params.get('mode') === 'login' ? 'login' : 'register';
  app.classList.add('narrow');
  const selected = new Set(['en']);
  app.innerHTML = `
    <div class="auth-wrap fade-in">
      <div class="card auth-card">
        <h2 id="title" class="center" style="margin-bottom:6px"></h2>
        <p class="center muted" style="margin-bottom:20px;font-size:14px">Join thousands of learners around the world.</p>
        <div class="tabs"><button data-m="login">Log in</button><button data-m="register">Sign up</button></div>
        <form id="form">
          <div id="regFields">
            <div class="field"><label>Username</label><input class="input" name="username" placeholder="e.g. luna_learns" autocomplete="username"></div>
            <div class="field"><label>Email</label><input class="input" name="email" type="email" placeholder="you@example.com" autocomplete="email"></div>
          </div>
          <div class="field" id="idField" hidden><label>Email or username</label><input class="input" name="identifier" placeholder="you@example.com" autocomplete="username"></div>
          <div class="field"><label>Password</label><input class="input" name="password" type="password" placeholder="At least 6 characters" autocomplete="current-password"></div>
          <div id="langField">
            <div class="field"><label>Which languages do you want to learn?</label>
              <div class="lang-picker" id="picker">
                ${LANGS.map((l) => `<button type="button" class="lang-opt ${l.code === 'en' ? 'on' : ''}" data-c="${l.code}"><span>${l.flag}</span>${l.native}</button>`).join('')}
              </div>
            </div>
          </div>
          <div class="err" id="err"></div>
          <button class="btn primary block lg" id="submit" style="margin-top:6px"></button>
        </form>
        <p class="hint center" style="margin-top:16px">Demo tip: any demo account uses password <b>demo1234</b></p>
      </div>
    </div>`;

  const titleEl = app.querySelector('#title');
  const submit = app.querySelector('#submit');
  const regFields = app.querySelector('#regFields');
  const idField = app.querySelector('#idField');
  const langField = app.querySelector('#langField');
  const tabs = [...app.querySelectorAll('.tabs button')];

  function sync() {
    tabs.forEach((t) => t.classList.toggle('on', t.dataset.m === mode));
    const isReg = mode === 'register';
    regFields.hidden = !isReg; idField.hidden = isReg; langField.hidden = !isReg;
    titleEl.textContent = isReg ? 'Create your account' : 'Welcome back';
    submit.textContent = isReg ? 'Create account' : 'Log in';
    app.querySelector('#err').textContent = '';
  }
  tabs.forEach((t) => (t.onclick = () => { mode = t.dataset.m; sync(); }));
  app.querySelectorAll('.lang-opt').forEach((b) => (b.onclick = () => {
    const c = b.dataset.c;
    if (selected.has(c)) { if (selected.size > 1) selected.delete(c); } else selected.add(c);
    b.classList.toggle('on', selected.has(c));
  }));

  app.querySelector('#form').onsubmit = async (e) => {
    e.preventDefault();
    const err = app.querySelector('#err');
    err.textContent = '';
    submit.disabled = true; submit.textContent = 'Please wait…';
    const fd = new FormData(e.target);
    try {
      let res;
      if (mode === 'register') {
        res = await api.register({
          username: fd.get('username'), email: fd.get('email'), password: fd.get('password'),
          learningLangs: [...selected],
        });
      } else {
        res = await api.login({ identifier: fd.get('identifier'), password: fd.get('password') });
      }
      setToken(res.token);
      state.user = res.user;
      confetti();
      toast({ icon: '🎉', title: mode === 'register' ? 'Welcome to LinguaVerse!' : 'Welcome back!', message: 'Let’s continue your journey.' });
      go('#/dashboard');
      refresh();
    } catch (ex) {
      err.textContent = ex.message;
      submit.disabled = false; submit.textContent = mode === 'register' ? 'Create account' : 'Log in';
    }
  };
  sync();
}

/* ================================================================== */
/* Dashboard                                                           */
/* ================================================================== */
export async function dashboard(app) {
  app.classList.remove('narrow');
  if (!state.user) { go('#/auth?mode=login'); return; }
  app.innerHTML = `<div class="spinner"></div>`;
  let prog, recs;
  try {
    [prog, recs] = await Promise.all([api.progress(), api.recommendations()]);
  } catch (e) { app.innerHTML = `<div class="empty">${esc(e.message)}</div>`; return; }
  const s = prog.stats;
  const acc = (() => {
    let d = 0, c = 0;
    Object.values(prog.skill).forEach((v) => { d += v.done; c += v.correct; });
    return d ? Math.round((c / d) * 100) : 0;
  })();
  const maxXp = Math.max(1, ...prog.activity.map((a) => a.xp));
  const lvlAccent = { A1: '#38bdf8', A2: '#34d399', B1: '#fbbf24', B2: '#fb923c', C1: '#f472b6', C2: '#a78bfa' };
  const accent = lvlAccent[recs.level] || '#6d8cff';
  const primary = LANGS.find((l) => l.code === (state.user.learningLangs[0] || 'en')) || LANGS[0];

  app.innerHTML = `
    <section class="dash-hero fade-in">
      <div class="greeting">
        <div class="level-tag">${lvlTag('Level ' + recs.level, accent)}</div>
        <h1>${greet()}, ${esc(state.user.username)} ${state.user.avatar}</h1>
        <p class="muted">You’re learning <b>${primary.flag} ${primary.native}</b>. ${s.streak > 0 ? `Keep your ${s.streak}-day streak alive!` : 'Start a session to begin your streak.'}</p>
        <div class="row" style="margin-top:16px;gap:10px">
          <button class="btn primary" id="continue">▶ Continue learning</button>
          <button class="btn" id="practiceQuick">Quick practice</button>
        </div>
      </div>
      <div class="card streak-card">
        <div class="muted" style="font-size:13px">Current streak</div>
        <div class="streak-big">🔥 ${s.streak}<span style="font-size:16px;color:var(--muted)"> days</span></div>
        <div class="muted" style="font-size:13px;margin-top:10px">Longest: ${s.longestStreak} days</div>
        <div style="margin-top:16px">
          <div class="between" style="font-size:12.5px;margin-bottom:6px"><span class="muted">Today’s activity</span><span>${prog.activity[13].xp} XP</span></div>
          <div class="activity">
            ${prog.activity.map((a) => `<div class="col" title="${a.date}: ${a.xp} XP">
              <div class="bar-v" style="height:${Math.max(4, (a.xp / maxXp) * 74)}px;opacity:${a.xp ? 1 : .25}"></div>
              <div class="d">${new Date(a.date + 'T00:00').getDate()}</div></div>`).join('')}
          </div>
        </div>
      </div>
    </section>

    <section class="metric-row">
      ${metric('⚡', s.xp, 'Total XP')}
      ${metric('📚', s.lessonsDone, 'Lessons done')}
      ${metric('🎯', acc + '%', 'Accuracy')}
      ${metric('🏆', state.user.achievements.length, 'Badges')}
    </section>

    <section>
      <div class="between"><div><h2 class="section-title">Recommended for you</h2><div class="section-sub">Personalised to your level, streak and weakest skills</div></div>
      <button class="btn sm" id="refreshRec">↻ Refresh</button></div>
      <div class="rec-grid">
        ${recs.recommendations.map((r, i) => `
          <button class="rec" data-i="${i}">
            <div class="ico" style="background:${r.accent}22">${r.icon}</div>
            <div><h4>${esc(r.title)}</h4><div class="rs">${esc(r.subtitle)}</div><div class="reason">💡 ${esc(r.reason)}</div></div>
          </button>`).join('')}
      </div>
    </section>

    <section style="margin-top:26px">
      <h2 class="section-title">Your courses</h2>
      <div class="section-sub">Progress across everything you are learning</div>
      <div class="grid g3">
        ${Object.entries(prog.byLang).map(([lang, courses]) => `
          <div class="card hover">
            <div class="row" style="margin-bottom:14px"><span style="font-size:26px">${LANG_MAP[lang] ? LANG_MAP[lang].flag : '🌐'}</span><b>${LANG_MAP[lang] ? LANG_MAP[lang].native : lang}</b></div>
            ${courses.map((c) => `
              <div style="margin-bottom:12px">
                <div class="between" style="font-size:13px;margin-bottom:5px"><span>${lvlTag(c.level, c.accent)} <span class="muted">${esc(c.title)}</span></span><span>${c.pct}%</span></div>
                <div class="bar"><i style="width:${c.pct}%;background:${c.accent}"></i></div>
              </div>`).join('')}
            <button class="btn sm block" style="margin-top:6px" data-lang="${lang}">Open courses</button>
          </div>`).join('')}
      </div>
    </section>`;

  const cont = recs.recommendations.find((r) => r.id === 'continue');
  app.querySelector('#continue').onclick = () => { if (cont) handleRec(cont); else go('#/courses'); };
  app.querySelector('#practiceQuick').onclick = () => go('#/practice');
  app.querySelector('#refreshRec').onclick = () => dashboard(app);
  app.querySelectorAll('.rec').forEach((b) => (b.onclick = () => handleRec(recs.recommendations[+b.dataset.i])));
  app.querySelectorAll('[data-lang]').forEach((b) => (b.onclick = () => go('#/courses?lang=' + b.dataset.lang)));
}

function greet() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
}
function metric(ico, v, k) {
  return `<div class="metric"><div class="ico">${ico}</div><div class="v">${v}</div><div class="k">${k}</div></div>`;
}
function handleRec(r) {
  if (r.action.type === 'lesson') go('#/lesson/' + r.action.lessonId);
  else if (r.action.type === 'practice') go('#/practice/' + r.action.skill);
  else if (r.action.type === 'route') go(r.action.path);
}

/* ================================================================== */
/* Courses                                                             */
/* ================================================================== */
export async function coursesView(app, params) {
  app.classList.remove('narrow');
  const lang = params.get('lang') || 'all';
  app.innerHTML = `<div class="spinner"></div>`;
  const data = await api.courses();
  let list = data.courses;
  app.innerHTML = `
    <div class="page-head">
      <div class="eyebrow">Course catalog</div>
      <h1 class="section-title" style="font-size:30px">Leveled courses</h1>
      <p class="section-sub">CEFR-aligned paths (A1 → C2) across seven languages.</p>
    </div>
    <div class="filters" id="filters">
      <button class="chip ${lang === 'all' ? 'on' : ''}" data-lang="all">🌐 All</button>
      ${LANGS.map((l) => `<button class="chip ${lang === l.code ? 'on' : ''}" data-lang="${l.code}">${l.flag} ${l.native}</button>`).join('')}
    </div>
    <div class="grid g3" id="grid"></div>`;
  const draw = (lng) => {
    const items = lng === 'all' ? list : list.filter((c) => c.lang === lng);
    app.querySelector('#grid').innerHTML = items.map(courseCard).join('') || `<div class="empty"><div class="ico">📭</div>No courses yet</div>`;
    app.querySelectorAll('.course-card').forEach((el) => (el.onclick = () => go('#/course/' + el.dataset.id)));
  };
  app.querySelectorAll('#filters .chip').forEach((b) => (b.onclick = () => {
    app.querySelectorAll('#filters .chip').forEach((x) => x.classList.remove('on'));
    b.classList.add('on'); draw(b.dataset.lang);
  }));
  draw(lang);
}

function courseCard(c) {
  return `<div class="course-card" data-id="${c.id}">
    <div class="course-top"><span class="flag">${c.flag}</span>${lvlTag(c.level, c.accent)}</div>
    <h3>${esc(c.title)}</h3>
    <p>${esc(c.description)}</p>
    <div class="course-meta"><span>📚 ${c.totalLessons} lessons</span><span>⚡ ${c.totalXp} XP</span><span>${c.units} units</span></div>
    <div class="bar"><i style="width:${c.progress.pct}%;background:${c.accent}"></i></div>
    <div class="between" style="margin-top:8px;font-size:12.5px"><span class="muted">${c.progress.done}/${c.progress.total} complete</span><span style="color:${c.accent};font-weight:700">${c.progress.pct}%</span></div>
  </div>`;
}

/* ================================================================== */
/* Course detail                                                       */
/* ================================================================== */
export async function courseView(app, id) {
  app.classList.remove('narrow');
  app.innerHTML = `<div class="spinner"></div>`;
  let data;
  try { data = await api.course(id); } catch (e) { app.innerHTML = `<div class="empty"><div class="ico">🚫</div>${esc(e.message)}</div>`; return; }
  const c = data.course;
  app.innerHTML = `
    <button class="btn ghost sm" id="back" style="margin-bottom:16px">← All courses</button>
    <div class="card fade-in" style="margin-bottom:22px;background:linear-gradient(135deg,${c.accent}22,transparent)">
      <div class="between wrap">
        <div class="row" style="gap:16px">
          <div style="font-size:46px">${c.flag}</div>
          <div>
            <div class="row" style="gap:8px;margin-bottom:6px">${lvlTag(c.level + ' · ' + c.levelName, c.accent)} <span class="pill">${esc(c.nativeName)}</span></div>
            <h1 style="font-size:26px">${esc(c.title)}</h1>
            <p class="muted" style="margin-top:6px;max-width:560px">${esc(c.description)}</p>
          </div>
        </div>
        <div style="text-align:right;min-width:150px">
          <div style="font-size:30px;font-weight:850;color:${c.accent}">${data.progress ? data.progress.pct : 0}%</div>
          <div class="muted" style="font-size:13px">${data.progress ? data.progress.done : 0}/${c.totalLessons} lessons</div>
          <div class="bar" style="margin-top:10px"><i style="width:${data.progress ? data.progress.pct : 0}%;background:${c.accent}"></i></div>
        </div>
      </div>
    </div>
    <div id="units"></div>`;
  app.querySelector('#back').onclick = () => go('#/courses');
  app.querySelector('#units').innerHTML = c.units.map((u) => `
    <div class="unit-block">
      <div class="unit-head"><div class="ico">${u.icon}</div><div><h3 style="font-size:18px">${esc(u.title)}</h3><div class="muted" style="font-size:12.5px">${u.lessons.length} lessons</div></div></div>
      ${u.lessons.map((l) => `
        <div class="lesson-row" data-id="${l.id}">
          <div class="ico">${l.icon}</div>
          <div style="flex:1">
            <div style="font-weight:650">${esc(l.title)}</div>
            <div class="meta"><span>${l.type}</span><span>⏱ ${l.minutes} min</span><span>⚡ ${l.xp} XP</span></div>
          </div>
          ${l.completed ? `<span class="done" title="Best score ${l.bestScore}%">✓ ${l.bestScore}%</span>` : '<span class="muted">▶</span>'}
        </div>`).join('')}
    </div>`).join('');
  app.querySelectorAll('.lesson-row').forEach((el) => (el.onclick = () => go('#/lesson/' + el.dataset.id)));
}

/* ================================================================== */
/* Lesson player                                                       */
/* ================================================================== */
export async function lessonView(app, id) {
  app.classList.remove('narrow');
  app.innerHTML = `<div class="spinner"></div>`;
  let data;
  try { data = await api.lesson(id); } catch (e) { app.innerHTML = `<div class="empty"><div class="ico">🚫</div>${esc(e.message)}</div>`; return; }
  const { lesson, course } = data;
  app.innerHTML = `
    <div class="center" style="margin-bottom:18px">
      <div class="eyebrow">${esc(course.flag)} ${esc(course.title)} · ${esc(course.level)}</div>
      <h1 style="font-size:24px;margin-top:6px">${lesson.icon} ${esc(lesson.title)}</h1>
    </div>
    <div id="player"></div>`;
  const player = app.querySelector('#player');
  const steps = lessonSteps(lesson, course);
  runSteps(player, {
    steps, title: lesson.title,
    onExit: () => go('#/course/' + course.id),
    onFinish: async ({ correct, scored }) => {
      const score = scored ? Math.round((correct / scored) * 100) : 100;
      let res = null;
      try { res = await api.completeLesson(lesson.id, score); } catch (e) {}
      if (res) {
        state.user.xp = res.stats.xp;
        state.user.streak = res.stats.streak;
        state.user.lessonsDone = res.stats.lessonsDone;
        if (res.newAchievements && res.newAchievements.length) {
          state.user.achievements = state.user.achievements.concat(res.newAchievements);
        }
      }
      const lvlAccent = course.accent;
      player.innerHTML = `
        <div class="stage lesson-done fade-in">
          <div style="font-size:54px">${score >= 80 ? '🎉' : score >= 50 ? '👍' : '💪'}</div>
          <h2 style="font-size:26px;margin:10px 0">Lesson complete!</h2>
          <div class="row" style="justify-content:center;gap:34px;margin:22px 0">
            <div><div class="score-ring" style="color:${scoreColor(score)}">${score}%</div><div class="muted" style="font-size:12.5px">accuracy</div></div>
            <div><div class="score-ring">+${res ? res.gainedXp : lesson.xp}</div><div class="muted" style="font-size:12.5px">XP earned</div></div>
            <div><div class="score-ring">${correct}/${scored}</div><div class="muted" style="font-size:12.5px">correct</div></div>
          </div>
          ${res && res.newAchievements && res.newAchievements.length ? `<div class="row wrap" style="justify-content:center;gap:8px;margin-bottom:16px">${res.newAchievements.map((a) => `<span class="pill">${a.icon} ${esc(a.name)}</span>`).join('')}</div>` : ''}
          <div class="row" style="justify-content:center;gap:12px">
            <button class="btn" id="again">↻ Retry</button>
            <button class="btn" id="tocourse">Back to course</button>
            <button class="btn primary" id="nextBtn">Continue →</button>
          </div>
        </div>`;
      if (res && res.newAchievements && res.newAchievements.length) { confetti(); showAchievements(res.newAchievements); }
      else if (score >= 80) confetti();
      player.querySelector('#again').onclick = () => lessonView(app, id);
      player.querySelector('#tocourse').onclick = () => go('#/course/' + course.id);
      player.querySelector('#nextBtn').onclick = async () => {
        const cd = await api.course(course.id);
        const flat = [];
        cd.course.units.forEach((u) => u.lessons.forEach((l) => flat.push(l.id)));
        const i = flat.indexOf(id);
        const nx = flat[i + 1];
        go(nx ? '#/lesson/' + nx : '#/course/' + course.id);
      };
    },
  });
}

/* ================================================================== */
/* Practice hub + run                                                  */
/* ================================================================== */
const MODULES = [
  { skill: 'vocab', icon: '🗂️', title: 'Vocabulary memorization', desc: 'Spaced-repetition flashcards that resurface words at the right moment.' },
  { skill: 'grammar', icon: '🧩', title: 'Grammar exercises', desc: 'Targeted drills with instant, plain-language explanations.' },
  { skill: 'listening', icon: '🎧', title: 'Listening training', desc: 'Native-speed audio plus comprehension questions.' },
  { skill: 'speaking', icon: '🎙️', title: 'Oral shadowing', desc: 'Repeat after the audio and get scored on pronunciation.' },
  { skill: 'reading', icon: '📖', title: 'Reading practice', desc: 'Short passages with comprehension checks.' },
];

export function practiceHub(app) {
  app.classList.remove('narrow');
  if (!state.user) { go('#/auth?mode=login'); return; }
  app.innerHTML = `
    <div class="page-head">
      <div class="eyebrow">Practice studio</div>
      <h1 class="section-title" style="font-size:30px">Interactive modules</h1>
      <p class="section-sub">Four skills, one habit. Pick a module and drill for a few minutes.</p>
    </div>
    ${speechSupported() ? '' : `<div class="card" style="margin-bottom:18px;border-color:var(--warn)">🔈 Speech synthesis is unavailable in this browser — listening & shadowing audio will be silent. Try Chrome or Edge for the full experience.</div>`}
    <div class="grid g3">
      ${MODULES.map((m) => `<div class="module-card hover" data-s="${m.skill}"><div class="ico">${m.icon}</div><h3>${m.title}</h3><p>${m.desc}</p><div class="row" style="margin-top:14px"><span class="pill">Start drill →</span></div></div>`).join('')}
    </div>`;
  app.querySelectorAll('.module-card').forEach((c) => (c.onclick = () => go('#/practice/' + c.dataset.s)));
}

export async function practiceRun(app, skill) {
  app.classList.remove('narrow');
  if (!state.user) { go('#/auth?mode=login'); return; }
  const mod = MODULES.find((m) => m.skill === skill) || MODULES[0];
  app.innerHTML = `<div class="spinner"></div>`;
  let data;
  try { data = await api.practicePool(skill, state.user.learningLangs[0]); } catch (e) { app.innerHTML = `<div class="empty">${esc(e.message)}</div>`; return; }
  if (!data.items.length) { app.innerHTML = `<div class="empty"><div class="ico">📭</div>No ${mod.title.toLowerCase()} items available yet.</div>`; return; }
  app.innerHTML = `
    <div class="center" style="margin-bottom:18px"><div class="eyebrow">${mod.icon} ${mod.title}</div></div>
    <div id="player"></div>`;
  const player = app.querySelector('#player');
  const items = data.items.slice(0, 8);
  runSteps(player, {
    steps: items,
    title: mod.title,
    onExit: () => go('#/practice'),
    onFinish: async ({ correct, scored }) => {
      const score = scored ? Math.round((correct / scored) * 100) : 100;
      let res = null;
      try { res = await api.recordPractice(skill, scored, correct); } catch (e) {}
      if (res) {
        state.user.xp = res.stats.xp;
        state.user.streak = res.stats.streak;
        if (res.newAchievements && res.newAchievements.length) state.user.achievements = state.user.achievements.concat(res.newAchievements);
      }
      player.innerHTML = `
        <div class="stage lesson-done fade-in">
          <div style="font-size:54px">${score >= 80 ? '🌟' : '👍'}</div>
          <h2 style="font-size:24px;margin:10px 0">Drill complete!</h2>
          <div class="row" style="justify-content:center;gap:34px;margin:20px 0">
            <div><div class="score-ring" style="color:${scoreColor(score)}">${score}%</div><div class="muted" style="font-size:12.5px">accuracy</div></div>
            <div><div class="score-ring">+${res ? res.gainedXp : 0}</div><div class="muted" style="font-size:12.5px">XP earned</div></div>
            <div><div class="score-ring">${correct}/${scored}</div><div class="muted" style="font-size:12.5px">correct</div></div>
          </div>
          ${res && res.newAchievements && res.newAchievements.length ? `<div class="row wrap" style="justify-content:center;gap:8px;margin-bottom:16px">${res.newAchievements.map((a) => `<span class="pill">${a.icon} ${esc(a.name)}</span>`).join('')}</div>` : ''}
          <div class="row" style="justify-content:center;gap:12px">
            <button class="btn" id="again">↻ Another round</button>
            <button class="btn primary" id="hub">Back to modules</button>
          </div>
        </div>`;
      if (res && res.newAchievements && res.newAchievements.length) showAchievements(res.newAchievements);
      player.querySelector('#again').onclick = () => practiceRun(app, skill);
      player.querySelector('#hub').onclick = () => go('#/practice');
    },
  });
}

/* ================================================================== */
/* Community                                                           */
/* ================================================================== */
export async function communityView(app, params) {
  app.classList.remove('narrow');
  const lang = params.get('lang') || '';
  app.innerHTML = `<div class="spinner"></div>`;
  let data;
  try { data = await api.feed(lang); } catch (e) { app.innerHTML = `<div class="empty">${esc(e.message)}</div>`; return; }
  const u = state.user;
  app.innerHTML = `
    <div class="page-head">
      <div class="eyebrow">Community</div>
      <h1 class="section-title" style="font-size:30px">Learn together</h1>
      <p class="section-sub">Share wins, ask questions and cheer each other on.</p>
    </div>
    ${u ? `
    <div class="compose">
      <div class="row" style="gap:12px;align-items:flex-start">
        <div class="avatar-btn" style="cursor:default">${u.avatar}</div>
        <div style="flex:1">
          <textarea class="input" id="compose" placeholder="What did you learn today?"></textarea>
          <div class="between" style="margin-top:10px">
            <select id="postLang" style="width:auto">${LANGS.map((l) => `<option value="${l.code}">${l.flag} ${l.native}</option>`).join('')}</select>
            <button class="btn primary sm" id="postBtn">Post</button>
          </div>
        </div>
      </div>
    </div>` : `<div class="card" style="margin-bottom:18px">👋 <a href="#/auth?mode=login" style="color:var(--brand)">Log in</a> to post and react.</div>`}
    <div class="filters" id="lfilters">
      <button class="chip ${!lang ? 'on' : ''}" data-lang="">🌐 All</button>
      ${data.activeLangs.map((c) => `<button class="chip ${lang === c ? 'on' : ''}" data-lang="${c}">${LANG_MAP[c] ? LANG_MAP[c].flag + ' ' + LANG_MAP[c].native : c}</button>`).join('')}
    </div>
    <div id="feed"></div>`;
  const draw = (posts) => {
    app.querySelector('#feed').innerHTML = posts.map(postCard).join('') || `<div class="empty"><div class="ico">💬</div>No posts yet — be the first!</div>`;
    wireFeed(app, posts);
  };
  draw(data.posts);
  app.querySelectorAll('#lfilters .chip').forEach((b) => (b.onclick = () => go('#/community' + (b.dataset.lang ? '?lang=' + b.dataset.lang : ''))));
  const postBtn = app.querySelector('#postBtn');
  if (postBtn) postBtn.onclick = async () => {
    const content = app.querySelector('#compose').value.trim();
    if (!content) return;
    postBtn.disabled = true;
    try {
      const res = await api.post(content, app.querySelector('#postLang').value);
      app.querySelector('#compose').value = '';
      toast({ icon: '📣', title: 'Posted!', message: 'Your win is live in the community.' });
      if (res.newAchievements && res.newAchievements.length) { state.user.achievements = state.user.achievements.concat(res.newAchievements); showAchievements(res.newAchievements); }
      communityView(app, params);
    } catch (e) { toast({ icon: '⚠️', title: 'Could not post', message: e.message }); postBtn.disabled = false; }
  };
}

function postCard(p) {
  return `<div class="post" data-id="${p.id}">
    <div class="post-head">
      <a class="av" href="#/u/${p.author.id}">${p.author.avatar}</a>
      <div style="flex:1"><b>${esc(p.author.username)}</b> <span class="muted" style="font-size:12.5px">· ${timeAgo(p.createdAt)}</span>
        <div><span class="tag" style="background:var(--surface-2)">${LANG_MAP[p.lang] ? LANG_MAP[p.lang].flag + ' ' + LANG_MAP[p.lang].native : p.lang}</span></div></div>
    </div>
    <div class="post-body">${esc(p.content)}</div>
    <div class="post-actions">
      <button class="act like ${p.liked ? 'liked' : ''}" data-id="${p.id}">${p.liked ? '❤️' : '🤍'} ${p.likes}</button>
      <button class="act cmt" data-id="${p.id}">💬 ${p.comments.length}</button>
    </div>
    <div class="comments" id="c-${p.id}">
      ${p.comments.map((c) => `<div class="comment"><a class="av" href="#/u/${c.author.id}">${c.author.avatar}</a><div><b>${esc(c.author.username)}</b> ${esc(c.text)}<div class="muted" style="font-size:11px">${timeAgo(c.createdAt)}</div></div></div>`).join('')}
      <div class="comment-form" hidden><input class="input" placeholder="Write a comment…"><button class="btn sm primary">Send</button></div>
    </div>
  </div>`;
}

function wireFeed(app, posts) {
  app.querySelectorAll('.act.like').forEach((b) => (b.onclick = async () => {
    if (!state.user) { go('#/auth?mode=login'); return; }
    try {
      const res = await api.like(b.dataset.id);
      if (res.newAchievements && res.newAchievements.length) { state.user.achievements = state.user.achievements.concat(res.newAchievements); showAchievements(res.newAchievements); }
      const post = res.post;
      const wrap = app.querySelector(`.post[data-id="${b.dataset.id}"]`);
      wrap.querySelector('.act.like').outerHTML = `<button class="act like ${post.liked ? 'liked' : ''}" data-id="${post.id}">${post.liked ? '❤️' : '🤍'} ${post.likes}</button>`;
      wireFeed(app, posts);
    } catch (e) {}
  }));
  app.querySelectorAll('.act.cmt').forEach((b) => (b.onclick = () => {
    if (!state.user) { go('#/auth?mode=login'); return; }
    const form = app.querySelector(`#c-${b.dataset.id} .comment-form`);
    form.hidden = !form.hidden;
    if (!form.hidden) form.querySelector('input').focus();
  }));
  app.querySelectorAll('.comment-form').forEach((form) => {
    const id = form.parentElement.id.slice(2);
    const send = async () => {
      const input = form.querySelector('input');
      const text = input.value.trim();
      if (!text) return;
      try { await api.comment(id, text); communityView(app, new URLSearchParams(location.hash.split('?')[1] || '')); }
      catch (e) { toast({ icon: '⚠️', title: 'Could not comment', message: e.message }); }
    };
    form.querySelector('button').onclick = send;
    form.querySelector('input').onkeydown = (e) => { if (e.key === 'Enter') send(); };
  });
}

/* ================================================================== */
/* Achievements                                                        */
/* ================================================================== */
export async function achievementsView(app) {
  app.classList.remove('narrow');
  app.innerHTML = `<div class="spinner"></div>`;
  const data = await api.achievements();
  app.innerHTML = `
    <div class="page-head">
      <div class="eyebrow">Achievements</div>
      <h1 class="section-title" style="font-size:30px">Badges & milestones</h1>
      <p class="section-sub">${data.unlockedCount} of ${data.total} unlocked${state.user ? ' — keep going!' : '. Log in to start collecting.'}</p>
      <div class="bar" style="max-width:340px;margin-top:10px"><i style="width:${(data.unlockedCount / data.total) * 100}%"></i></div>
    </div>
    <div class="ach-grid">
      ${data.achievements.map((a) => `
        <div class="ach ${a.unlocked ? 'on' : ''}">
          <div class="ico">${a.icon}</div>
          <h4>${esc(a.name)}</h4>
          <p>${esc(a.desc)}</p>
          <div class="tier ${a.tier}">${a.tier}</div>
        </div>`).join('')}
    </div>`;
}

/* ================================================================== */
/* Leaderboard                                                         */
/* ================================================================== */
export async function leaderboardView(app, params) {
  app.classList.remove('narrow');
  const lang = params.get('lang') || '';
  app.innerHTML = `<div class="spinner"></div>`;
  const data = await api.leaderboard(lang);
  app.innerHTML = `
    <div class="page-head">
      <div class="eyebrow">Leaderboard</div>
      <h1 class="section-title" style="font-size:30px">Top learners</h1>
      <p class="section-sub">Ranked by XP. A little friendly competition goes a long way.</p>
    </div>
    <div class="filters" id="filters">
      <button class="chip ${!lang ? 'on' : ''}" data-lang="">🌐 Global</button>
      ${LANGS.map((l) => `<button class="chip ${lang === l.code ? 'on' : ''}" data-lang="${l.code}">${l.flag} ${l.native}</button>`).join('')}
    </div>
    <div id="rows">
      ${data.leaderboard.map((r) => `
        <a class="lb-row ${state.user && state.user.id === r.id ? 'me' : ''}" href="#/u/${r.id}">
          <div class="lb-rank ${r.rank === 1 ? 'g' : r.rank === 2 ? 's' : r.rank === 3 ? 'b' : ''}">${r.rank <= 3 ? ['🥇', '🥈', '🥉'][r.rank - 1] : r.rank}</div>
          <div class="avatar-btn">${r.avatar}</div>
          <div style="flex:1"><b>${esc(r.username)}</b>${state.user && state.user.id === r.id ? ' <span class="pill">you</span>' : ''}
            <div class="muted" style="font-size:12.5px">${r.langs.map((c) => LANG_MAP[c] ? LANG_MAP[c].flag : c).join(' ')} · 🔥 ${r.streak}</div></div>
          <div style="text-align:right"><b style="font-size:17px">${r.xp}</b><div class="muted" style="font-size:11px">XP</div></div>
        </a>`).join('') || `<div class="empty"><div class="ico">🏁</div>No learners yet</div>`}
    </div>`;
  app.querySelectorAll('#filters .chip').forEach((b) => (b.onclick = () => go('#/leaderboard' + (b.dataset.lang ? '?lang=' + b.dataset.lang : ''))));
}

/* ================================================================== */
/* Profile                                                             */
/* ================================================================== */
export async function profileView(app) {
  app.classList.remove('narrow');
  if (!state.user) { go('#/auth?mode=login'); return; }
  app.innerHTML = `<div class="spinner"></div>`;
  const [me, prog] = await Promise.all([api.me(), api.progress()]);
  state.user = me.user;
  const u = me.user, s = prog.stats;
  app.innerHTML = `
    <div class="card fade-in" style="margin-bottom:18px">
      <div class="profile-head">
        <div class="profile-av">${u.avatar}</div>
        <div style="flex:1">
          <h1 style="font-size:26px">${esc(u.username)}</h1>
          <p class="muted" style="font-size:14px;margin-top:4px">${esc(u.bio || 'Add a short bio to introduce yourself.')}</p>
          <div class="row wrap" style="gap:8px;margin-top:12px">
            ${u.learningLangs.map((c) => `<span class="pill">${LANG_MAP[c] ? LANG_MAP[c].flag + ' ' + LANG_MAP[c].native : c}</span>`).join('')}
          </div>
        </div>
        <button class="btn sm" id="edit">✎ Edit</button>
      </div>
      <div class="grid g4" style="margin-top:6px">
        ${metric('⚡', s.xp, 'Total XP')}${metric('🔥', s.streak, 'Day streak')}${metric('📚', s.lessonsDone, 'Lessons')}${metric('🏆', u.achievements.length, 'Badges')}
      </div>
    </div>
    <div class="grid g2">
      <div class="card">
        <h3 style="margin-bottom:14px">Course progress</h3>
        ${Object.entries(prog.byLang).map(([lang, courses]) => `
          <div style="margin-bottom:16px">
            <div class="row" style="margin-bottom:8px"><span style="font-size:20px">${LANG_MAP[lang] ? LANG_MAP[lang].flag : '🌐'}</span><b>${LANG_MAP[lang] ? LANG_MAP[lang].native : lang}</b></div>
            ${courses.map((c) => `<div style="margin-bottom:9px"><div class="between" style="font-size:12.5px;margin-bottom:4px"><span>${lvlTag(c.level, c.accent)} <span class="muted">${esc(c.title)}</span></span><span>${c.pct}%</span></div><div class="bar"><i style="width:${c.pct}%;background:${c.accent}"></i></div></div>`).join('')}
          </div>`).join('')}
      </div>
      <div class="card">
        <h3 style="margin-bottom:14px">Recent activity</h3>
        ${prog.recent.length ? prog.recent.map((r) => `
          <div class="row" style="padding:10px 0;border-bottom:1px solid var(--border)">
            <span style="font-size:20px">${r.icon}</span>
            <div style="flex:1"><div style="font-weight:600;font-size:14px">${esc(r.title)}</div><div class="muted" style="font-size:11.5px">${r.flag} ${esc(r.courseTitle)} · ${timeAgo(r.lastAt)}</div></div>
            <span style="color:${scoreColor(r.score)};font-weight:700">${r.score}%</span>
          </div>`).join('') : '<div class="empty" style="padding:20px">No activity yet — start a lesson!</div>'}
      </div>
    </div>
    <div class="card" style="margin-top:18px">
      <h3 style="margin-bottom:14px">Badges earned</h3>
      ${u.achievements.length ? `<div class="row wrap" style="gap:10px">${u.achievements.map((a) => `<span class="pill" title="${esc(a.desc)}">${a.icon} ${esc(a.name)}</span>`).join('')}</div>` : '<div class="muted">No badges yet — complete a lesson to earn your first!</div>'}
    </div>`;
  app.querySelector('#edit').onclick = () => editProfile(app);
}

function editProfile(app) {
  const u = state.user;
  const sel = new Set(u.learningLangs);
  const m = modal(`
    <h3 style="margin-bottom:16px">Edit profile</h3>
    <div class="field"><label>Avatar</label>
      <div class="row wrap" style="gap:8px" id="avs">
        ${['🦊', '🐼', '🐧', '🦉', '🐨', '🐯', '🦁', '🐸', '🐙', '🦄', '🐢', '🦋', '🐺', '🐵', '🐳', '🦕'].map((a) => `<button type="button" class="avatar-btn ${a === u.avatar ? 'sel' : ''}" data-a="${a}" style="${a === u.avatar ? 'border-color:var(--brand)' : ''}">${a}</button>`).join('')}
      </div>
    </div>
    <div class="field"><label>Bio</label><textarea class="input" id="bio" placeholder="A short introduction…">${esc(u.bio || '')}</textarea></div>
    <div class="field"><label>Learning languages</label>
      <div class="lang-picker">${LANGS.map((l) => `<button type="button" class="lang-opt ${sel.has(l.code) ? 'on' : ''}" data-c="${l.code}"><span>${l.flag}</span>${l.native}</button>`).join('')}</div>
    </div>
    <button class="btn primary block" id="save">Save changes</button>`);
  let avatar = u.avatar;
  m.el.querySelectorAll('#avs .avatar-btn').forEach((b) => (b.onclick = () => {
    avatar = b.dataset.a;
    m.el.querySelectorAll('#avs .avatar-btn').forEach((x) => x.style.borderColor = '');
    b.style.borderColor = 'var(--brand)';
  }));
  m.el.querySelectorAll('.lang-opt').forEach((b) => (b.onclick = () => {
    const c = b.dataset.c;
    if (sel.has(c)) { if (sel.size > 1) sel.delete(c); } else sel.add(c);
    b.classList.toggle('on', sel.has(c));
  }));
  m.el.querySelector('#save').onclick = async () => {
    try {
      const res = await api.updateMe({ avatar, bio: m.el.querySelector('#bio').value, learningLangs: [...sel] });
      state.user = res.user;
      m.close(); toast({ icon: '✅', title: 'Profile updated' }); profileView(app); _refresh();
    } catch (e) { toast({ icon: '⚠️', title: 'Update failed', message: e.message }); }
  };
}

/* ================================================================== */
/* Public user profile                                                 */
/* ================================================================== */
export async function userProfileView(app, id) {
  app.classList.remove('narrow');
  app.innerHTML = `<div class="spinner"></div>`;
  let data;
  try { data = await api.user(id); } catch (e) { app.innerHTML = `<div class="empty"><div class="ico">🚫</div>${esc(e.message)}</div>`; return; }
  const u = data.user, s = data.stats;
  app.innerHTML = `
    <div class="card fade-in" style="margin-bottom:18px">
      <div class="profile-head">
        <div class="profile-av">${u.avatar}</div>
        <div style="flex:1"><h1 style="font-size:26px">${esc(u.username)}</h1>
          <p class="muted" style="font-size:14px;margin-top:4px">${esc(u.bio || 'No bio yet.')}</p>
          <div class="row wrap" style="gap:8px;margin-top:12px">${u.learningLangs.map((c) => `<span class="pill">${LANG_MAP[c] ? LANG_MAP[c].flag + ' ' + LANG_MAP[c].native : c}</span>`).join('')}</div>
        </div>
      </div>
      <div class="grid g4">${metric('⚡', s.xp, 'Total XP')}${metric('🔥', s.streak, 'Streak')}${metric('📚', s.lessonsDone, 'Lessons')}${metric('🏆', u.achievements.length, 'Badges')}</div>
    </div>
    <div class="grid g2">
      <div class="card"><h3 style="margin-bottom:14px">Languages & levels</h3>
        ${Object.entries(data.byLang).map(([lang, info]) => `
          <div style="margin-bottom:14px"><div class="between"><div class="row" style="gap:8px"><span style="font-size:20px">${LANG_MAP[lang] ? LANG_MAP[lang].flag : '🌐'}</span><b>${LANG_MAP[lang] ? LANG_MAP[lang].native : lang}</b></div>${lvlTag(info.level, '#6d8cff')}</div>
          ${info.courses.map((c) => `<div style="margin-top:8px"><div class="between" style="font-size:12px;margin-bottom:3px"><span class="muted">${esc(c.title)}</span><span>${c.pct}%</span></div><div class="bar"><i style="width:${c.pct}%"></i></div></div>`).join('')}
          </div>`).join('')}
      </div>
      <div class="card"><h3 style="margin-bottom:14px">Badges</h3>
        ${u.achievements.length ? `<div class="row wrap" style="gap:10px">${u.achievements.map((a) => `<span class="pill" title="${esc(a.desc)}">${a.icon} ${esc(a.name)}</span>`).join('')}</div>` : '<div class="muted">No badges yet.</div>'}
      </div>
    </div>
    <div class="card" style="margin-top:18px"><h3 style="margin-bottom:14px">Recent posts</h3>
      ${data.posts.length ? data.posts.map((p) => `<div style="padding:12px 0;border-bottom:1px solid var(--border)"><div class="muted" style="font-size:12px;margin-bottom:5px">${LANG_MAP[p.lang] ? LANG_MAP[p.lang].flag : ''} ${timeAgo(p.createdAt)}</div>${esc(p.content)}</div>`).join('') : '<div class="muted">No posts yet.</div>'}
    </div>`;
}
