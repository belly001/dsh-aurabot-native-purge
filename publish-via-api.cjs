#!/usr/bin/env node
/**
 * 通过 GitHub REST API 创建仓库、提交文件、发布 Release。
 * 只需要一个具有 repo 权限的 Personal Access Token。
 *
 * 用法（PowerShell）：
 *   $env:GITHUB_TOKEN='ghp_xxx'; node publish-via-api.cjs
 *   $env:GITHUB_TOKEN='ghp_xxx'; $env:REPO_NAME='dsh-aurabot-native-purge'; node publish-via-api.cjs
 *
 * 可选：
 *   REPO_PRIVATE=1   创建私有仓库（默认公开）
 *   DRY_RUN=1        只打印将要提交的文件，不调用 GitHub
 */

const fs = require('fs');
const path = require('path');

const TOKEN = process.env.GITHUB_TOKEN;
const ROOT = 'C:/Users/蛟龙/Downloads/dsh-aurabot-native-purge-project';
const REPO_NAME = process.env.REPO_NAME || 'dsh-aurabot-native-purge';
const PRIVATE = process.env.REPO_PRIVATE === '1';
const DRY = process.env.DRY_RUN === '1';
const TAG = 'v1.1.0';
const RELEASE_TITLE = 'dsh-aurabot-native-purge v1.1.0';
const API = 'https://api.github.com';

if (!TOKEN && !DRY) {
  console.error('缺少 GITHUB_TOKEN。请先设置环境变量，例如：\n  $env:GITHUB_TOKEN=\'ghp_xxx\'');
  process.exit(1);
}

/* 仓库里要放的文件（相对 ROOT）。视频成片不进仓库，作为 Release 资产。 */
const FILES = [
  'README.md',
  'README_EN.md',
  'INSTALL.md',
  'CHANGELOG.md',
  'RELEASE_NOTES.md',
  'PUBLISHING.md',
  'package.json',
  'cordis.patch.yml',
  'dsh-aurabot-native-purge-1.1.0.zip',
  'github-preview.html',
  '.gitignore',
  'design-demos/directions.html',
  'design-demos/directions.md',
  'design-demos/directions.png',
  'preview/01-repo-home.png',
  'preview/02-repo-full.png',
  'preview/03-release.png',
  'preview/04-video.png',
  'video/旁白稿.md',
  'video/导演稿.md',
  'video/film.html',
  'video/timeline.json',
  'video/build-audio.cjs',
  'video/build-timeline.cjs',
  'video/tts-all-mansui.cjs',
  'video/render-film.cjs',
  'video/storyboard-sheet.png',
  'video/segments/mansui-durations.json'
];

/* Release 资产 */
const ASSETS = [
  'dsh-aurabot-native-purge-1.1.0.zip',
  'video/dsh-aurabot-native-purge-intro.mp4'
];

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

async function gh(method, endpoint, body, extraHeaders) {
  const url = endpoint.startsWith('http') ? endpoint : API + endpoint;
  const headers = Object.assign({
    Authorization: 'Bearer ' + TOKEN,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'dsh-aurabot-native-purge-publisher'
  }, extraHeaders || {});
  if (body && !(body instanceof Buffer)) headers['Content-Type'] = 'application/json';

  for (let attempt = 1; attempt <= 3; attempt++) {
    const res = await fetch(url, { method, headers, body: body instanceof Buffer ? body : (body ? JSON.stringify(body) : undefined) });
    const text = await res.text();
    let json = null;
    try { json = text ? JSON.parse(text) : null; } catch { /* non-json */ }
    if (res.ok) return json;
    if (res.status === 404 && method === 'GET') return null;
    if (res.status >= 500 && attempt < 3) { await sleep(1500 * attempt); continue; }
    const msg = json && json.message ? json.message : text.slice(0, 400);
    throw new Error(`${method} ${endpoint} -> ${res.status} ${msg}`);
  }
}

function collect() {
  const out = [];
  for (const rel of FILES) {
    const abs = path.join(ROOT, rel);
    if (!fs.existsSync(abs)) { console.warn('skip missing:', rel); continue; }
    const st = fs.statSync(abs);
    if (!st.isFile()) continue;
    out.push({ rel, abs, size: st.size });
  }
  return out;
}

(async () => {
  const files = collect();
  const totalMB = files.reduce((a, b) => a + b.size, 0) / 1048576;
  console.log(`待提交 ${files.length} 个文件，共 ${totalMB.toFixed(2)} MB`);
  files.forEach(f => console.log('  ', f.rel, (f.size / 1024).toFixed(0) + ' KB'));

  if (DRY) { console.log('\nDRY_RUN，未调用 GitHub。'); return; }

  /* 1. 身份 */
  const me = await gh('GET', '/user');
  const owner = me.login;
  console.log(`\n登录身份：${owner}`);

  /* 2. 仓库 */
  let repo = await gh('GET', `/repos/${owner}/${REPO_NAME}`);
  if (!repo) {
    repo = await gh('POST', '/user/repos', {
      name: REPO_NAME,
      description: 'Aurabot QQ 的 DSH 原生 Purge 预设包：按消息来源切换私聊/群聊规则，保留记忆、心情与时间上下文',
      private: PRIVATE,
      has_issues: true,
      has_wiki: false,
      auto_init: false
    });
    console.log('已创建仓库：' + repo.html_url);
    await sleep(1200);
  } else {
    console.log('仓库已存在：' + repo.html_url);
  }

  const branch = repo.default_branch || 'main';
  console.log('默认分支：' + branch);

  /* 3. 逐个上传 blob */
  const treeItems = [];
  for (const f of files) {
    const content = fs.readFileSync(f.abs);
    const isBinary = /\.(png|jpg|jpeg|zip|mp3|wav|mp4)$/i.test(f.rel);
    const blob = await gh('POST', `/repos/${owner}/${REPO_NAME}/git/blobs`, {
      content: content.toString('base64'),
      encoding: 'base64'
    });
    treeItems.push({ path: f.rel.replace(/\\/g, '/'), mode: '100644', type: 'blob', sha: blob.sha });
    process.stdout.write('.');
    if (isBinary) await sleep(120);
  }
  console.log(`\n已上传 ${treeItems.length} 个 blob`);

  /* 4. tree + commit + ref */
  const baseRef = await gh('GET', `/repos/${owner}/${REPO_NAME}/git/ref/heads/${branch}`);
  const parentSha = baseRef ? baseRef.object.sha : null;
  const parentCommit = parentSha ? await gh('GET', `/repos/${owner}/${REPO_NAME}/git/commits/${parentSha}`) : null;

  const tree = await gh('POST', `/repos/${owner}/${REPO_NAME}/git/trees`, {
    tree: treeItems,
    base_tree: parentCommit ? parentCommit.tree.sha : undefined
  });

  const commit = await gh('POST', `/repos/${owner}/${REPO_NAME}/git/commits`, {
    message: 'release: dsh-aurabot-native-purge v1.1.0\n\n独立 Purge 原生预设包，按消息来源分流私聊与群聊规则，保留 Aurabot 记忆、心情与时间上下文。附项目介绍片与发布材料。',
    tree: tree.sha,
    parents: parentSha ? [parentSha] : []
  });

  if (baseRef) {
    await gh('PATCH', `/repos/${owner}/${REPO_NAME}/git/refs/heads/${branch}`, { sha: commit.sha, force: false });
  } else {
    await gh('POST', `/repos/${owner}/${REPO_NAME}/git/refs`, { ref: `refs/heads/${branch}`, sha: commit.sha });
  }
  console.log('已提交：' + commit.sha.slice(0, 7));

  /* 5. Release */
  let release = await gh('GET', `/repos/${owner}/${REPO_NAME}/releases/tags/${TAG}`);
  if (!release) {
    release = await gh('POST', `/repos/${owner}/${REPO_NAME}/releases`, {
      tag_name: TAG,
      target_commitish: branch,
      name: RELEASE_TITLE,
      body: fs.readFileSync(path.join(ROOT, 'RELEASE_NOTES.md'), 'utf8'),
      draft: false,
      prerelease: false
    });
    console.log('已创建 Release：' + TAG);
  } else {
    console.log('Release 已存在：' + TAG);
  }

  /* 6. 上传资产 */
  for (const rel of ASSETS) {
    const abs = path.join(ROOT, rel);
    if (!fs.existsSync(abs)) { console.warn('资产缺失：' + rel); continue; }
    const name = path.basename(abs);
    const existing = (release.assets || []).find(a => a.name === name);
    if (existing) { console.log('资产已存在，跳过：' + name); continue; }
    const data = fs.readFileSync(abs);
    const up = await fetch(`https://uploads.github.com/repos/${owner}/${REPO_NAME}/releases/${release.id}/assets?name=${encodeURIComponent(name)}`, {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + TOKEN,
        'Content-Type': 'application/octet-stream',
        'Content-Length': String(data.length),
        'User-Agent': 'dsh-aurabot-native-purge-publisher'
      },
      body: data
    });
    if (!up.ok) {
      console.warn(`资产上传失败 ${name}: ${up.status} ${(await up.text()).slice(0, 200)}`);
      continue;
    }
    console.log('已上传资产：' + name + ' (' + (data.length / 1048576).toFixed(1) + ' MB)');
  }

  console.log('\n完成：');
  console.log('  仓库    ' + repo.html_url);
  console.log('  Release ' + repo.html_url + '/releases/tag/' + TAG);
})().catch(e => { console.error('\n发布失败：' + e.message); process.exit(1); });
