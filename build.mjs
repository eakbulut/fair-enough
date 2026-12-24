// node build.mjs: page.html + core.js + pie.js + langs/*.json + fonts/ -> index.html, one file that works offline.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
const read = f => readFileSync(new URL(f, import.meta.url), 'utf8');
const langs = Object.fromEntries(readdirSync(new URL('langs', import.meta.url)).filter(f => f.endsWith('.json')).map(f => [f.slice(0, -5), JSON.parse(read('langs/' + f))]));
const RANGES = {   // Alegreya, SIL Open Font License, see fonts/OFL.txt
  'latin-ext': 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF',
  cyrillic: 'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116',
  latin: 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD'};
const fonts = Object.entries(RANGES).map(([k, r]) => `@font-face{font-family:Alegreya;font-weight:400 900;src:url(data:font/woff2;base64,${readFileSync(new URL(`fonts/alegreya-${k}-wght-normal.woff2`, import.meta.url)).toString('base64')}) format("woff2");unicode-range:${r}}`).join('\n');
writeFileSync(new URL('index.html', import.meta.url), read('page.html').replace('/*LANGS*/', () => JSON.stringify(langs).replace(/</g, '\\u003c')).replace('/*FONTS*/', () => fonts).replace('/*PIE*/', () => read('pie.js')).replace('/*CORE*/', () => read('core.js')));
