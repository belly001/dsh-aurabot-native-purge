const fs = require('fs');
const path = require('path');

const DIR = 'C:/Users/蛟龙/Downloads/dsh-aurabot-native-purge-project/video';
const filmPath = path.join(DIR, 'film.html');
const durations = JSON.parse(fs.readFileSync(path.join(DIR, 'segments', 'mansui-durations.json'), 'utf8'));

const lines = durations.map(d => `  { id: ${d.i}, dur: ${d.dur.toFixed(6)} }`).join(',\n');
const block = `const SEG = [\n${lines}\n];`;

let html = fs.readFileSync(filmPath, 'utf8');
const re = /const SEG = \[[\s\S]*?\];/;
if (!re.test(html)) throw new Error('SEG block not found in film.html');
html = html.replace(re, block);
fs.writeFileSync(filmPath, html, 'utf8');

const total = durations.reduce((a, b) => a + b.dur, 0) + 0.35 * (durations.length - 1) + 1.6;
console.log('patched film.html · segments', durations.length);
console.log('narration+gap:', (total - 1.6).toFixed(3), '· film total:', total.toFixed(3));
