const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const KEY = process.env.BREEZE_KEY;
const VOICE = 'voc_rvkpsx5fyxj9'; // 满穗
const SEG = 'C:/Users/蛟龙/Downloads/dsh-aurabot-native-purge-project/video/segments';
const FF = 'C:/ffmpeg/bin/ffmpeg.exe';
const FFPROBE = 'C:/ffmpeg/bin/ffprobe.exe';
const COUNT = 12;

const probe = (f) =>
  parseFloat(execFileSync(FFPROBE, ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', f]).toString().trim());

async function tts(text, outMp3) {
  const url = `https://api.breeze.blue/v1/text-to-speech/${VOICE}/stream?output_format=mp3`;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'xi-api-key': KEY, 'content-type': 'application/json' },
        body: JSON.stringify({ text, language_code: 'zh' })
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}: ${(await res.text()).slice(0, 200)}`);
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length < 2000) throw new Error('payload too small: ' + buf.length);
      fs.writeFileSync(outMp3, buf);
      return buf.length;
    } catch (e) {
      if (attempt === 3) throw e;
      await new Promise(r => setTimeout(r, 1200 * attempt));
    }
  }
}

(async () => {
  const results = [];
  for (let i = 1; i <= COUNT; i++) {
    const text = fs.readFileSync(path.join(SEG, `seg-${i}.txt`), 'utf8').trim();
    const mp3 = path.join(SEG, `mansui-${i}.mp3`);
    const wav = path.join(SEG, `mansui-${i}.wav`);
    const bytes = await tts(text, mp3);
    execFileSync(FF, ['-y', '-i', mp3, '-ar', '22050', '-ac', '1', '-c:a', 'pcm_s16le', wav], { stdio: 'ignore' });
    const d = probe(wav);
    results.push({ i, bytes, dur: d });
    console.log(`seg-${i}: ${bytes}B -> ${d.toFixed(3)}s`);
  }
  const total = results.reduce((a, b) => a + b.dur, 0) + 0.35 * (COUNT - 1);
  console.log('sum+gap =', total.toFixed(3));
  fs.writeFileSync(path.join(SEG, 'mansui-durations.json'), JSON.stringify(results, null, 2));
})().catch(e => { console.error('FAILED', e.message); process.exit(1); });


