'use strict';
/**
 * Authentication helpers: password hashing (scrypt) + token sessions.
 * No external deps - uses Node's built-in crypto.
 */
const crypto = require('crypto');
const db = require('./db');

const TOKEN_TTL = 1000 * 60 * 60 * 24 * 30; // 30 days

function hashPassword(password, salt) {
  const s = salt || crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, s, 64).toString('hex');
  return { salt: s, hash };
}

function verifyPassword(password, salt, hash) {
  const candidate = crypto.scryptSync(password, salt, 64).toString('hex');
  const a = Buffer.from(candidate, 'hex');
  const b = Buffer.from(hash, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function createSession(userId) {
  const store = db.get();
  const token = crypto.randomBytes(32).toString('hex');
  store.sessions[token] = { userId, createdAt: Date.now(), expiresAt: Date.now() + TOKEN_TTL };
  db.save();
  return token;
}

function destroySession(token) {
  const store = db.get();
  if (store.sessions[token]) {
    delete store.sessions[token];
    db.save();
  }
}

/** Resolve the user for a request token, or null. */
function userForToken(token) {
  if (!token) return null;
  const store = db.get();
  const sess = store.sessions[token];
  if (!sess) return null;
  if (sess.expiresAt && sess.expiresAt < Date.now()) {
    delete store.sessions[token];
    db.save();
    return null;
  }
  return store.users.find((u) => u.id === sess.userId) || null;
}

module.exports = { hashPassword, verifyPassword, createSession, destroySession, userForToken };
