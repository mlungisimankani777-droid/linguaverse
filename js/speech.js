// Speech utilities: text-to-speech (immersive audio) + speech recognition
// for shadowing drills, plus a similarity scorer.

/* -------------------- Text to speech -------------------- */
let voices = [];
function loadVoices() {
  if (!('speechSynthesis' in window)) return;
  voices = window.speechSynthesis.getVoices();
}
if ('speechSynthesis' in window) {
  loadVoices();
  window.speechSynthesis.onvoiceschanged = loadVoices;
}

export const tts = {
  supported: 'speechSynthesis' in window,
  speaking: false,
  speaking(cb) { this._cb = cb; },
  pickVoice(lang) {
    if (!voices.length) loadVoices();
    const base = lang.split('-')[0];
    return (
      voices.find((v) => v.lang === lang) ||
      voices.find((v) => v.lang && v.lang.startsWith(base)) ||
      null
    );
  },
  speak(text, lang = 'en-US', { rate = 0.92, onend } = {}) {
    if (!this.supported) { if (!this._warned) { this._warned = true; console.warn('TTS not supported'); } return false; }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang;
    const v = this.pickVoice(lang);
    if (v) u.voice = v;
    u.rate = rate;
    u.pitch = 1;
    this.speaking = true;
    u.onend = () => { this.speaking = false; if (onend) onend(); if (this._cb) this._cb(false); };
    u.onerror = () => { this.speaking = false; if (this._cb) this._cb(false); };
    window.speechSynthesis.speak(u);
    if (this._cb) this._cb(true);
    return true;
  },
  stop() { if (this.supported) window.speechSynthesis.cancel(); this.speaking = false; },
  hasVoiceFor(lang) { return !!this.pickVoice(lang); },
};

/* -------------------- Speech recognition -------------------- */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
export const asrSupported = !!SR;

export function createRecognizer({ lang = 'en-US', onResult, onPartial, onEnd, onError } = {}) {
  if (!SR) return null;
  const rec = new SR();
  rec.lang = lang;
  rec.interimResults = true;
  rec.maxAlternatives = 3;
  rec.continuous = false;
  rec.onresult = (e) => {
    let final = '';
    let interim = '';
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const t = e.results[i][0].transcript;
      if (e.results[i].isFinal) final += t; else interim += t;
    }
    if (interim && onPartial) onPartial(interim);
    if (final && onResult) onResult(final.trim());
  };
  rec.onerror = (e) => { if (onError) onError(e.error); };
  rec.onend = () => { if (onEnd) onEnd(); };
  return rec;
}

/* -------------------- Scoring -------------------- */
const CJK = /[\u3000-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uac00-\ud7af]/;

export function normalize(s) {
  return (s || '')
    .toLowerCase()
    .replace(/[.,!?;:。、！？「」『』（）()"'’‘“”…・~〜\-]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function lev(a, b) {
  const m = a.length, n = b.length;
  if (!m) return n; if (!n) return m;
  let prev = Array.from({ length: n + 1 }, (_, i) => i);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[n];
}

export function similarity(target, said) {
  const a = normalize(target), b = normalize(said);
  if (!a) return 0;
  if (!b) return 0;
  const useChars = CJK.test(a);
  const A = useChars ? a.replace(/\s/g, '') : a;
  const B = useChars ? b.replace(/\s/g, '') : b;
  const dist = lev(A, B);
  const sim = 1 - dist / Math.max(A.length, B.length);
  return Math.max(0, Math.min(1, sim));
}

/** Word/char level diff for feedback display. */
export function diffTokens(target, said) {
  const useChars = CJK.test(target);
  const tTok = useChars ? [...normalize(target).replace(/\s/g, '')] : normalize(target).split(' ').filter(Boolean);
  const sTok = new Set(useChars ? [...normalize(said).replace(/\s/g, '')] : normalize(said).split(' ').filter(Boolean));
  return tTok.map((tok) => ({ tok, hit: sTok.has(tok) }));
}
