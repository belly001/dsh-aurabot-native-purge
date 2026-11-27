const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const { spawnSync } = require('child_process');

function arg(name, def) {
  const p = process.argv.find(a => a.startsWith('--' + name + '='));
  return p ? p.slice(name.length + 3) : def;
}

const HTML = process.argv[2];
if (!HTML) { console.error('usage: node render-film.cjs <html> [--fps=30] [--workers=4] [--scale=2]'); process.exit(1); }

const EDGE = process.env.FILM_EDGE || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const FPS = parseFloat(arg('fps', '30'));
const WORKERS = Math.max(1, parseInt(arg('workers', '4'), 10));
const WIDTH = parseInt(arg('width', '1920'), 10);
const HEIGHT = parseInt(arg('height', '1080'), 10);
const SCALE = Math.max(1, parseInt(arg('scale', '2'), 10));      // 超采样倍数
const QUALITY = parseInt(arg('quality', '96'), 10);
const CRF = arg('crf', '14');
const PRESET = arg('preset', 'veryslow');
const TMPROOT = arg('tmp', 'D:/dsh-film-tmp');

const abs = path.resolve(HTML);
const dir = path.dirname(abs);
const base = path.basename(HTML, path.extname(HTML));
const mp4 = path.join(dir, base + '.mp4');
const frameDir = path.join(TMPROOT, base + '-frames-' + Date.now());

(async () => {
  fs.mkdirSync(frameDir, { recursive: true });

  const browser = await chromium.launch({ headless: true, executablePath: EDGE });
  const probe = await browser.newPage({ viewport: { width: WIDTH, height: HEIGHT }, deviceScaleFactor: SCALE });
  await probe.goto('file:///' + abs.replace(/\\/g, '/'), { waitUntil: 'load' });
  await probe.waitForFunction(() => window.__ready === true && typeof window.__seek === 'function', { timeout: 20000 });
  const duration = await probe.evaluate(() => window.__duration);
  await probe.close();

  const total = Math.round(FPS * duration);
  console.log(`duration=${duration.toFixed(3)}s fps=${FPS} frames=${total} scale=${SCALE}x workers=${WORKERS}`);
  console.log('frames ->', frameDir);

  const chunks = Array.from({ length: WORKERS }, () => []);
  for (let f = 0; f < total; f++) chunks[f % WORKERS].push(f);

  await Promise.all(chunks.map(async (list, wi) => {
    const page = await browser.newPage({ viewport: { width: WIDTH, height: HEIGHT }, deviceScaleFactor: SCALE });
    await page.goto('file:///' + abs.replace(/\\/g, '/'), { waitUntil: 'load' });
    await page.waitForFunction(() => window.__ready === true && typeof window.__seek === 'function', { timeout: 20000 });
    for (const f of list) {
      await page.evaluate((tt) => window.__seek(tt), f / FPS);
      await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
      await page.screenshot({
        path: path.join(frameDir, 'f' + String(f).padStart(6, '0') + '.jpg'),
        type: 'jpeg',
        quality: QUALITY
      });
    }
    await page.close();
    console.log(`worker ${wi} done (${list.length} frames)`);
  }));

  await browser.close();

  const vf = SCALE > 1
    ? `scale=${WIDTH}:${HEIGHT}:flags=lanczos+accurate_rnd+full_chroma_int`
    : 'null';

  const args = [
    '-y', '-framerate', String(FPS),
    '-i', path.join(frameDir, 'f%06d.jpg')
  ];
  if (vf !== 'null') args.push('-vf', vf);
  args.push(
    '-c:v', 'libx264',
    '-preset', PRESET,
    '-crf', CRF,
    '-tune', 'stillimage',
    '-profile:v', 'high',
    '-level', '4.2',
    '-x264-params', 'aq-mode=3:deblock=-1,-1',
    '-pix_fmt', 'yuv420p',
    '-movflags', '+faststart',
    mp4
  );

  const ff = spawnSync('C:/ffmpeg/bin/ffmpeg.exe', args, { stdio: 'inherit' });
  if (ff.status !== 0) { console.error('encode failed'); process.exit(ff.status || 1); }
  console.log('video ->', mp4);

  try {
    fs.rmSync(frameDir, { recursive: true, force: true });
    console.log('temp frames removed');
  } catch (e) {
    console.warn('temp frames kept:', frameDir);
  }
})();
