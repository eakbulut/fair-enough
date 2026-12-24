// node build.mjs: page.html + core.js + langs/*.json -> index.html, one file that works offline.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
const read = f => readFileSync(new URL(f, import.meta.url), 'utf8');
const langs = Object.fromEntries(readdirSync(new URL('langs', import.meta.url)).filter(f => f.endsWith('.json')).map(f => [f.slice(0, -5), JSON.parse(read('langs/' + f))]));
writeFileSync(new URL('index.html', import.meta.url), read('page.html').replace('/*LANGS*/', () => JSON.stringify(langs).replace(/</g, '\\u003c')).replace('/*CORE*/', () => read('core.js')));
