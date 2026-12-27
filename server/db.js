'use strict';
/**
 * Zero-dependency JSON persistence layer.
 * All user-generated data lives in a single store file that is written
 * atomically (write temp -> rename) to avoid corruption.
 */
const fs = require('fs');
const path = require('path');

const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, '..', 'data');
const STORE_FILE = path.join(DATA_DIR, 'store.json');

const DEFAULT_STORE = {
  users: [],
  sessions: {},
  posts: [],
  meta: { createdAt: Date.now() },
};

let store = null;
let saveTimer = null;

function load() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (fs.existsSync(STORE_FILE)) {
    try {
      store = JSON.parse(fs.readFileSync(STORE_FILE, 'utf8'));
      // Backfill any missing top-level collections.
      for (const k of Object.keys(DEFAULT_STORE)) {
        if (store[k] === undefined) store[k] = JSON.parse(JSON.stringify(DEFAULT_STORE[k]));
      }
    } catch (e) {
      console.error('[db] store file corrupted, starting fresh:', e.message);
      store = JSON.parse(JSON.stringify(DEFAULT_STORE));
    }
  } else {
    store = JSON.parse(JSON.stringify(DEFAULT_STORE));
    persistNow();
  }
  return store;
}

function persistNow() {
  if (!store) return;
  const tmp = STORE_FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(store, null, 2));
  fs.renameSync(tmp, STORE_FILE);
}

/** Debounced save to batch rapid writes (e.g. progress ticks). */
function save() {
  if (saveTimer) return;
  saveTimer = setTimeout(() => {
    saveTimer = null;
    try { persistNow(); } catch (e) { console.error('[db] save failed:', e.message); }
  }, 120);
}

function flush() {
  if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; }
  persistNow();
}

function get() { return store || load(); }

// ---- id helpers -------------------------------------------------------
let counter = 0;
function id(prefix = 'id') {
  counter += 1;
  return `${prefix}_${Date.now().toString(36)}${counter.toString(36)}${Math.random()
    .toString(36).slice(2, 6)}`;
}

module.exports = { load, get, save, flush, persistNow, id, DATA_DIR };
