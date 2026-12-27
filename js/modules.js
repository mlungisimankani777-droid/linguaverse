// Interactive learning engine.
// Turns lesson content into a sequence of interactive steps and runs them:
//   card    -> spaced-repetition flashcard (self-rated recall)
//   mcq     -> grammar / reading multiple-choice drill
//   listen  -> text-to-speech audio + comprehension question
//   speak   -> shadowing drill scored by speech recognition
//   rule / read -> informational pages (not scored)
import { esc, toast } from './ui.js';
import { tts, createRecognizer, asrSupported, similarity, diffTokens } from './speech.js';

/* ---- normalise a lesson into steps ---- */
export function lessonSteps(lesson, course) {
  const meta = { lang: course.lang, speech: course.speechCode, flag: course.flag };
  const steps = [];
  const t = lesson.type;
  if (t === 'vocab') {
    lesson.items.forEach((it) => steps.push({ type: 'card', front: it.term, reading: it.reading, back: it.translation, example: it.example, exampleTrans: it.exampleTranslation, ...meta }));
  } else if (t === 'grammar') {
    if (lesson.rule) steps.push({ type: 'rule', rule: lesson.rule, explanation: lesson.explanation, ...meta });
    lesson.exercises.forEach((e) => steps.push({ type: 'mcq', q: e.prompt, options: e.options, answer: e.answer, explanation: e.explanation, ...meta }));
  } else if (t === 'listening') {
    lesson.items.forEach((it) => steps.push({ type: 'listen', text: it.text, translation: it.translation, q: it.question, options: it.options, answer: it.answer, ...meta }));
  } else if (t === 'speaking') {
    lesson.items.forEach((it) => steps.push({ type: 'speak', text: it.text, translation: it.translation, tip: it.tip, ...meta }));
  } else if (t === 'reading') {
    steps.push({ type: 'read', passage: lesson.passage, translation: lesson.translation, ...meta });
    lesson.questions.forEach((q) => steps.push({ type: 'mcq', q: q.prompt, options: q.options, answer: q.answer, ...meta }));
  }
  return steps;
}

const SCORED = new Set(['card', 'mcq', 'listen', 'speak']);

/**
 * Run a sequence of steps.
 * cfg: { steps, title, onExit, onFinish({correct, scored, results}) }
 */
export function runSteps(root, cfg) {
  const { steps, title = 'Practice' } = cfg;
  let idx = 0;
  const results = [];
  let cleanups = [];

  function addCleanup(fn) { cleanups.push(fn); }
  function runCleanups() { cleanups.forEach((f) => { try { f(); } catch (e) {} }); cleanups = []; }

  function scoredSoFar() {
    return results.filter((r) => r.scored);
  }

  function render() {
    runCleanups();
    tts.stop();
    if (idx >= steps.length) {
      const scored = scoredSoFar();
      const correct = scored.filter((r) => r.correct).length;
      teardown();
      cfg.onFinish({ correct, scored: scored.length, results });
      return;
    }
    const step = steps[idx];
    const pct = Math.round((idx / steps.length) * 100);
    root.innerHTML = `
      <div class="player-wrap fade-in">
        <div class="player-top">
          <button class="btn ghost sm" id="pExit">✕ Exit</button>
          <div class="bar"><i style="width:${pct}%"></i></div>
          <div class="muted" style="min-width:44px;text-align:right">${idx + 1}/${steps.length}</div>
        </div>
        <div class="stage" id="stage"></div>
      </div>`;
    root.querySelector('#pExit').onclick = () => {
      if (confirm('Leave this session? Your progress on this lesson will be paused.')) { teardown(); cfg.onExit(); }
    };
    const stage = root.querySelector('#stage');
    ({ card: renderCard, mcq: renderMcq, listen: renderListen, speak: renderSpeak, rule: renderRule, read: renderRead }[step.type] || renderRead)(stage, step);
  }

  function advance(correct, scored) {
    if (idx >= steps.length) return; // guard against stale/duplicate interactions
    results[idx] = { scored, correct: scored ? !!correct : null, type: steps[idx].type };
    idx += 1;
    render();
  }

  function footer(stage, html) {
    const f = document.createElement('div');
    f.className = 'stage-footer';
    f.innerHTML = html;
    stage.appendChild(f);
    return f;
  }

  /* ---------------- card ---------------- */
  function renderCard(stage, s) {
    stage.innerHTML = `
      <div class="flashcard" id="fc">
        <div class="flashcard-inner">
          <div class="face front">
            <button class="speak-btn" id="say">🔊</button>
            <div class="term">${esc(s.front)}</div>
            ${s.reading ? `<div class="reading">${esc(s.reading)}</div>` : ''}
            <div class="muted" style="margin-top:14px;font-size:13px">Tap “Show answer” to reveal the meaning</div>
          </div>
          <div class="face back">
            <div class="trans">${esc(s.back)}</div>
            ${s.example ? `<div class="ex">${esc(s.example)}${s.exampleTrans ? `<br><span class="muted">${esc(s.exampleTrans)}</span>` : ''}</div>` : ''}
          </div>
        </div>
      </div>`;
    const fc = stage.querySelector('#fc');
    const say = stage.querySelector('#say');
    say.onclick = (e) => { e.stopPropagation(); speakBtn(say, s.front, s.speech); };
    fc.onclick = () => { if (!fc.classList.contains('flipped')) { fc.classList.add('flipped'); showRating(); } };
    const f = footer(stage, `<button class="btn primary block" id="reveal">Show answer</button>`);
    function showRating() {
      f.innerHTML = `
        <div class="muted" style="font-size:13px">How well did you recall it?</div>
        <div class="row" style="gap:8px">
          <button class="btn sm" data-r="again">😕 Again</button>
          <button class="btn sm" data-r="good">🙂 Good</button>
          <button class="btn sm primary" data-r="easy">😎 Easy</button>
        </div>`;
      f.querySelector('[data-r="again"]').onclick = () => advance(false, true);
      f.querySelector('[data-r="good"]').onclick = () => advance(true, true);
      f.querySelector('[data-r="easy"]').onclick = () => advance(true, true);
    }
    f.querySelector('#reveal').onclick = () => { fc.classList.add('flipped'); showRating(); speakBtn(say, s.front, s.speech); };
    setTimeout(() => speakBtn(say, s.front, s.speech), 250);
  }

  /* ---------------- mcq (shared by grammar + reading questions) ---------------- */
  function renderMcq(stage, s) {
    stage.innerHTML = `
      ${s.rule ? `<div class="eyebrow center">Grammar · ${esc(s.rule)}</div>` : ''}
      <div class="quiz-q">${esc(s.q)}</div>
      <div class="quiz-options" id="opts">
        ${s.options.map((o, i) => `<button class="option" data-i="${i}"><span class="key">${i + 1}</span><span>${esc(o)}</span></button>`).join('')}
      </div>
      <div id="explain"></div>`;
    let answered = false;
    const opts = stage.querySelector('#opts');
    const onPick = (i) => {
      if (answered) return;
      answered = true;
      const correct = i === s.answer;
      [...opts.children].forEach((b, bi) => {
        b.classList.remove('sel');
        if (bi === s.answer) b.classList.add('correct');
        else if (bi === i) b.classList.add('wrong');
      });
      if (s.explanation) stage.querySelector('#explain').innerHTML = `<div class="explain">${correct ? '✅ ' : '❌ '}${esc(s.explanation)}</div>`;
      footer(stage, `<div class="muted">Press <b>Enter</b> to continue</div><button class="btn primary" id="nx">Continue</button>`);
      stage.querySelector('#nx').onclick = () => advance(correct, true);
      submit = () => advance(correct, true);
    };
    [...opts.children].forEach((b, i) => (b.onclick = () => onPick(i)));
  }

  /* ---------------- listen ---------------- */
  function renderListen(stage, s) {
    stage.innerHTML = `
      <div class="quiz-audio">
        <button class="speak-btn" id="play">🔊</button>
        <div class="muted" style="font-size:13px;margin-top:6px">Listen carefully, then answer</div>
      </div>
      <div class="quiz-q">${esc(s.q)}</div>
      <div class="quiz-options" id="opts">
        ${s.options.map((o, i) => `<button class="option" data-i="${i}"><span class="key">${i + 1}</span><span>${esc(o)}</span></button>`).join('')}
      </div>
      <div id="reveal"></div>`;
    const play = stage.querySelector('#play');
    play.onclick = () => speakBtn(play, s.text, s.speech);
    setTimeout(() => speakBtn(play, s.text, s.speech), 300);
    let answered = false;
    const opts = stage.querySelector('#opts');
    const onPick = (i) => {
      if (answered) return;
      answered = true;
      const correct = i === s.answer;
      [...opts.children].forEach((b, bi) => {
        if (bi === s.answer) b.classList.add('correct');
        else if (bi === i) b.classList.add('wrong');
      });
      stage.querySelector('#reveal').innerHTML = `<div class="explain">🗣️ “${esc(s.text)}”<br><span class="muted">${esc(s.translation || '')}</span></div>`;
      footer(stage, `<div class="muted">Press <b>Enter</b> to continue</div><button class="btn primary" id="nx">Continue</button>`);
      stage.querySelector('#nx').onclick = () => advance(correct, true);
      submit = () => advance(correct, true);
    };
    [...opts.children].forEach((b, i) => (b.onclick = () => onPick(i)));
  }

  /* ---------------- rule ---------------- */
  function renderRule(stage, s) {
    stage.innerHTML = `
      <div class="center">
        <div class="eyebrow">Grammar rule</div>
        <div class="quiz-q" style="margin-top:12px">${esc(s.rule)}</div>
        <div class="explain" style="text-align:left;max-width:520px;margin:0 auto">${esc(s.explanation)}</div>
      </div>`;
    const f = footer(stage, `<span></span><button class="btn primary" id="nx">Start exercises →</button>`);
    f.querySelector('#nx').onclick = () => advance(null, false);
  }

  /* ---------------- reading ---------------- */
  function renderRead(stage, s) {
    stage.innerHTML = `
      <div class="eyebrow center" style="margin-bottom:14px">📖 Reading passage</div>
      <div class="reading-passage">${esc(s.passage)}
        ${s.translation ? `<div class="trans">${esc(s.translation)}</div>` : ''}
      </div>`;
    const f = footer(stage, `<span class="muted" style="font-size:13px">Read at your own pace</span><button class="btn primary" id="nx">Answer questions →</button>`);
    f.querySelector('#nx').onclick = () => advance(null, false);
  }

  /* ---------------- speak (shadowing) ---------------- */
  function renderSpeak(stage, s) {
    stage.innerHTML = `
      <div class="shadow-card">
        <button class="speak-btn" id="play" style="margin:0 auto 14px">🔊</button>
        <div class="shadow-text">${esc(s.text)}</div>
        <div class="shadow-trans">${esc(s.translation || '')}</div>
        ${s.tip ? `<div class="shadow-tip">💡 ${esc(s.tip)}</div>` : ''}
      </div>
      <div class="center" id="micWrap">
        <button class="mic-btn" id="mic">🎙️</button>
        <div class="muted" style="font-size:13px" id="micHint">${asrSupported ? 'Tap the mic and repeat the sentence' : 'Speech recognition unavailable — listen & repeat aloud'}</div>
        <div class="wave" id="wave" hidden><i></i><i></i><i></i><i></i><i></i></div>
      </div>
      <div class="center" id="speakResult" style="margin-top:10px"></div>`;
    const play = stage.querySelector('#play');
    play.onclick = () => speakBtn(play, s.text, s.speech);
    setTimeout(() => speakBtn(play, s.text, s.speech), 300);

    const mic = stage.querySelector('#mic');
    const hint = stage.querySelector('#micHint');
    const wave = stage.querySelector('#wave');
    const out = stage.querySelector('#speakResult');
    let best = 0, attempts = 0, finished = false;
    let rec = null;

    const f = footer(stage, `<span class="muted" style="font-size:13px">Match the sentence as closely as you can</span><button class="btn primary" id="skip" disabled>Next</button>`);
    const nextBtn = f.querySelector('#skip');
    nextBtn.onclick = () => advance(best >= 0.6, true);

    function finishAttempt() {
      mic.classList.remove('rec'); wave.hidden = true;
      attempts += 1;
      const score = best;
      const pct = Math.round(score * 100);
      const diff = diffTokens(s.text, lastSaid).map((d) => `<span class="${d.hit ? 'ok' : 'miss'}">${esc(d.tok)}</span>`).join(' ');
      out.innerHTML = `
        <div class="score-ring" style="color:${score >= 0.85 ? 'var(--good)' : score >= 0.6 ? 'var(--warn)' : 'var(--bad)'}">${pct}%</div>
        <div class="muted" style="font-size:12.5px;margin-bottom:8px">${pct >= 85 ? 'Excellent pronunciation! 🌟' : pct >= 60 ? 'Good — keep practising! 👍' : 'Keep trying, you are getting closer'}</div>
        <div class="diff">${diff}</div>`;
      nextBtn.disabled = false;
      if (score >= 0.6 || attempts >= 3) {
        nextBtn.textContent = 'Continue';
        nextBtn.onclick = () => advance(best >= 0.6, true);
      } else {
        nextBtn.textContent = 'Try again →';
        nextBtn.onclick = () => {
          out.innerHTML = '';
          hint.textContent = 'Tap the mic to try again';
          nextBtn.disabled = true;
        };
      }
      speakBtn(play, s.text, s.speech);
    }

    let lastSaid = '';
    mic.onclick = () => {
      if (!asrSupported) { best = 1; nextBtn.disabled = false; nextBtn.textContent = 'Continue'; hint.textContent = 'Well done — repeat the sentence aloud!'; return; }
      if (rec) { try { rec.stop(); } catch (e) {} return; }
      mic.classList.add('rec'); wave.hidden = false; hint.textContent = 'Listening…';
      rec = createRecognizer({
        lang: s.speech,
        onPartial: (t) => { hint.textContent = '“' + t + '”'; },
        onResult: (t) => {
          lastSaid = t;
          const sc = similarity(s.text, t);
          best = Math.max(best, sc);
          rec = null;
          finishAttempt();
        },
        onError: (err) => {
          rec = null;
          mic.classList.remove('rec'); wave.hidden = true;
          hint.textContent = err === 'not-allowed' ? 'Microphone permission denied' : 'Did not catch that — try again';
        },
        onEnd: () => {
          rec = null;
          mic.classList.remove('rec'); wave.hidden = true;
          if (!nextBtn.disabled && lastSaid === '') hint.textContent = 'Tap the mic to try again';
          if (best > 0 && out.innerHTML === '') finishAttempt();
        },
      });
      try { rec.start(); } catch (e) { rec = null; }
    };
    addCleanup(() => { if (rec) { try { rec.stop(); } catch (e) {} } });
    addCleanup(() => tts.stop());
  }

  let submit = null;
  function keyHandler(e) {
    if (e.key === 'Enter' && submit) { e.preventDefault(); const s = submit; submit = null; s(); return; }
    if (['1', '2', '3', '4'].includes(e.key)) {
      const b = root.querySelector(`.option[data-i="${+e.key - 1}"]`);
      if (b) b.click();
    }
  }
  document.addEventListener('keydown', keyHandler);
  function teardown() {
    runCleanups(); tts.stop();
    document.removeEventListener('keydown', keyHandler);
  }

  render();
  return { destroy: teardown };
}

/* Helper: a speak button with playing animation. */
export function speakBtn(btn, text, lang) {
  if (!tts.supported) { toast({ icon: '🔇', title: 'Audio unavailable', message: 'Your browser does not support speech synthesis.' }); return; }
  const wasOn = btn.classList.contains('playing');
  tts.stop();
  btn.classList.remove('playing');
  if (wasOn) return;
  btn.classList.add('playing');
  tts.speak(text, lang || 'en-US', { onend: () => btn.classList.remove('playing') });
}

export function speechSupported() { return tts.supported; }
