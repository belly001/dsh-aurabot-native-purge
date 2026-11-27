const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const FF = 'C:/ffmpeg/bin/ffmpeg.exe';
const FFPROBE = 'C:/ffmpeg/bin/ffprobe.exe';
const VIDEO_DIR = 'C:/Users/蛟龙/Downloads/dsh-aurabot-native-purge-project/video';
const SEG_DIR = path.join(VIDEO_DIR, 'segments');
const SFX = 'C:/Users/蛟龙/.dsh/profiles/desktop/node_modules/huashu-design/assets/sfx';
const BGM = 'C:/Users/蛟龙/.dsh/profiles/desktop/node_modules/huashu-design/assets/bgm-tutorial.mp3';

const GAP = 0.35;
const PREFIX = process.env.VOICE_PREFIX || 'mansui';
const COUNT = 12;
const probe = (f) => parseFloat(execFileSync(FFPROBE, ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', f]).toString().trim());

const segs = [];
let acc = 0;
const starts = [];
for (let i = 1; i <= COUNT; i++) {
  const f = path.join(SEG_DIR, `${PREFIX}-${i}.wav`);
  const d = probe(f);
  starts.push({ i, start: acc, end: acc + d, dur: d });
  segs.push(f);
  acc += d + GAP;
}
const TOTAL = acc - GAP + 1.6;
console.log('total', TOTAL.toFixed(3));

const silence = path.join(SEG_DIR, 'gap.wav');
if (!fs.existsSync(silence)) {
  execFileSync(FF, ['-y', '-f', 'lavfi', '-i', 'anullsrc=r=22050:cl=mono', '-t', String(GAP), '-c:a', 'pcm_s16le', silence]);
}

const listFile = path.join(SEG_DIR, 'narration.txt');
const lines = [];
segs.forEach((f, i) => {
  lines.push(`file '${f.replace(/\\/g, '/')}'`);
  if (i < segs.length - 1) lines.push(`file '${silence.replace(/\\/g, '/')}'`);
});
fs.writeFileSync(listFile, lines.join('\n'), 'utf8');
const narration = path.join(VIDEO_DIR, 'narration-full.wav');
execFileSync(FF, ['-y', '-f', 'concat', '-safe', '0', '-i', listFile, '-c:a', 'pcm_s16le', narration], { stdio: 'ignore' });
console.log('narration', probe(narration).toFixed(3));

const T = {};
starts.forEach(s => { T['s' + s.i] = s.start; });

const cues = [
  [0.5, 'container/modal-open.mp3', 0.30],
  [1.4, 'impact/drop-thud.mp3', 0.20],
  [T.s1 + 1.5, 'ui/tap-finger.mp3', 0.18],
  [T.s1 + 2.7, 'ui/tap-finger.mp3', 0.18],
  [T.s2 + 0.7, 'transition/slide-in.mp3', 0.22],
  [T.s2 + 1.6, 'ui/click-soft.mp3', 0.22],
  [T.s3 + 0.7, 'transition/slide-in.mp3', 0.22],
  [T.s3 + 1.6, 'ui/click-soft.mp3', 0.22],
  [T.s4 + 0.6, 'magic/transform.mp3', 0.24],
  [T.s4 + 4.5, 'impact/brand-stamp.mp3', 0.26],
  [T.s5 + 0.8, 'ui/tap-finger.mp3', 0.20],
  [T.s5 + 1.2, 'ui/tap-finger.mp3', 0.20],
  [T.s5 + 1.6, 'ui/tap-finger.mp3', 0.20],
  [T.s5 + 2.0, 'ui/tap-finger.mp3', 0.20],
  [T.s5 + 2.4, 'ui/focus.mp3', 0.22],
  [T.s6 + 0.7, 'container/card-snap.mp3', 0.24],
  [T.s6 + 1.7, 'keyboard/type.mp3', 0.18],
  [T.s7 + 0.8, 'transition/swipe-horizontal.mp3', 0.24],
  [T.s7 + 1.5, 'transition/swipe-horizontal.mp3', 0.24],
  [T.s8 + 0.8, 'ui/tap-finger.mp3', 0.22],
  [T.s8 + 1.9, 'ui/tap-finger.mp3', 0.22],
  [T.s8 + 3.0, 'ui/tap-finger.mp3', 0.22],
  [T.s9 + 0.8, 'ui/tap-finger.mp3', 0.18],
  [T.s9 + 1.3, 'ui/tap-finger.mp3', 0.18],
  [T.s9 + 1.8, 'ui/tap-finger.mp3', 0.18],
  [T.s9 + 2.3, 'ui/tap-finger.mp3', 0.18],
  [T.s10 + 0.7, 'progress/generate-start.mp3', 0.20],
  [T.s10 + 4.3, 'ui/focus.mp3', 0.22],
  [T.s11 + 0.7, 'progress/loading-tick.mp3', 0.18],
  [T.s11 + 1.6, 'progress/loading-tick.mp3', 0.18],
  [T.s11 + 2.5, 'progress/loading-tick.mp3', 0.18],
  [T.s11 + 3.4, 'ui/toggle-on.mp3', 0.24],
  [T.s11 + 10.3, 'feedback/success-chime.mp3', 0.22],
  [T.s12 + 0.5, 'impact/logo-reveal-v2.mp3', 0.28]
];

const inputs = [];
const filters = [];
const mixed = [];
inputs.push('-i', narration);
let idx = 1;
mixed.push('[nar]');

cues.forEach((c, k) => {
  const [at, rel, gain] = c;
  const f = path.join(SFX, rel);
  if (!fs.existsSync(f)) { console.warn('missing sfx', rel); return; }
  inputs.push('-i', f);
  const ms = Math.max(0, Math.round(at * 1000));
  filters.push(`[${idx}:a]volume=${gain},adelay=${ms}|${ms}[s${k}]`);
  mixed.push(`[s${k}]`);
  idx++;
});

inputs.push('-stream_loop', '-1', '-i', BGM);
const bgmIdx = idx;
filters.push(`[${bgmIdx}:a]volume=0.08,afade=t=in:st=0:d=2.5,afade=t=out:st=${Math.max(0, TOTAL - 3.5)}:d=3.5[bgm]`);

const mixInputs = mixed.join('') + '[bgm]';
const n = mixed.length + 1;
filters.push(`${mixInputs}amix=inputs=${n}:duration=longest:dropout_transition=0:normalize=0[mixed]`);
filters.push(`[mixed]alimiter=limit=0.94,loudnorm=I=-16:TP=-1.5:LRA=11[out]`);

const audioOut = path.join(VIDEO_DIR, 'film-audio.wav');
const args = ['-y', ...inputs, '-filter_complex', filters.join(';'), '-map', '[out]', '-t', String(TOTAL), '-ar', '48000', '-ac', '2', audioOut];
console.log('mixing audio...');
try {
  execFileSync(FF, args, { stdio: ['ignore', 'ignore', 'pipe'] });
} catch (e) {
  console.error('FFMPEG FAILED:\n' + (e.stderr ? e.stderr.toString().split('\n').slice(-20).join('\n') : e));
  process.exit(1);
}
console.log('audio', probe(audioOut).toFixed(3), '->', audioOut);
fs.writeFileSync(path.join(VIDEO_DIR, 'timeline.json'), JSON.stringify({ total: TOTAL, starts, cues }, null, 2));
