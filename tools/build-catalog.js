'use strict';
/**
 * Generates public/js/catalog.js (an ES module) from the server-side course
 * catalog in server/content.js, so the fully static / client-side build can
 * read the same courses without any server.
 *
 * Run:  node tools/build-catalog.js
 */
const fs = require('fs');
const path = require('path');

const content = require('../server/content.js');

const outFile = path.join(__dirname, '..', 'public', 'js', 'catalog.js');

const banner =
  '// AUTO-GENERATED from server/content.js — do not edit by hand.\n' +
  '// Regenerate with: node tools/build-catalog.js\n';

const body =
  `export const LANGUAGES = ${JSON.stringify(content.LANGUAGES)};\n` +
  `export const LEVELS = ${JSON.stringify(content.LEVELS)};\n` +
  `export const COURSES = ${JSON.stringify(content.COURSES)};\n` +
  `export const COURSE_MAP = ${JSON.stringify(content.COURSE_MAP)};\n` +
  `export const LESSON_MAP = ${JSON.stringify(content.LESSON_MAP)};\n`;

fs.writeFileSync(outFile, banner + body);
console.log(`Wrote ${outFile} (${(banner + body).length} bytes, ${content.COURSES.length} courses)`);
