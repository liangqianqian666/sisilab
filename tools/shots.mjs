#!/usr/bin/env node
// tools/shots.mjs — capture Pop the Balloon! screenshots into shots/
//
// Usage: node tools/shots.mjs [--source <dir>] [--out <dir>] [--chrome <path>]
//
// Exports the source repo's HEAD with git archive to a temp dir (never touches
// the working tree), serves it over localhost, drives headless Chrome via raw
// CDP (no npm deps; Node >= 22), and writes 5 PNGs. See docs/agents/screenshots.md.

import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

function parseArgs(argv) {
  const opts = {
    source: path.join(os.homedir(), 'lxxpopup', 'baby-balloon-game'),
    out: path.join(REPO, 'shots'),
    chrome: null,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const next = () => argv[++i];
    if (a === '--source') opts.source = next();
    else if (a.startsWith('--source=')) opts.source = a.slice(9);
    else if (a === '--out') opts.out = next();
    else if (a.startsWith('--out=')) opts.out = a.slice(6);
    else if (a === '--chrome') opts.chrome = next();
    else if (a.startsWith('--chrome=')) opts.chrome = a.slice(9);
    else if (a === '--help' || a === '-h') {
      console.log('Usage: node tools/shots.mjs [--source <dir>] [--out <dir>] [--chrome <path>]');
      process.exit(0);
    } else {
      throw new Error('Unknown argument: ' + a);
    }
  }
  opts.source = path.resolve(opts.source.replace(/^~(?=\/|$)/, os.homedir()));
  opts.out = path.resolve(opts.out);
  return opts;
}

function findChrome(override) {
  const candidates = [
    override,
    process.env.CHROME_PATH,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
  ].filter(Boolean);
  const found = candidates.find(p => fs.existsSync(p));
  if (!found) throw new Error('Chrome not found; pass --chrome <path> or set CHROME_PATH');
  return found;
}

function snapshotSource(sourceDir, snapDir) {
  const git = spawnSync('git', ['-C', sourceDir, 'archive', 'HEAD'], {
    maxBuffer: 512 * 1024 * 1024,
  });
  if (git.status !== 0) {
    throw new Error(`git archive failed in ${sourceDir}: ${git.stderr?.toString().trim()}`);
  }
  fs.mkdirSync(snapDir, { recursive: true });
  const tar = spawnSync('tar', ['-x', '-C', snapDir], { input: git.stdout });
  if (tar.status !== 0) {
    throw new Error(`tar extract failed: ${tar.stderr?.toString().trim()}`);
  }
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.mp3': 'audio/mpeg',
  '.ico': 'image/x-icon',
};

function startServer(rootDir) {
  const server = http.createServer((req, res) => {
    let pathname = '/';
    try { pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); } catch {}
    const rel = pathname === '/' ? '/index.html' : pathname;
    const file = path.join(rootDir, rel);
    if (!file.startsWith(rootDir + path.sep)) {
      res.writeHead(403).end('forbidden');
      return;
    }
    fs.readFile(file, (err, data) => {
      if (err) { res.writeHead(404).end('not found'); return; }
      res.writeHead(200, { 'content-type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream' });
      res.end(data);
    });
  });
  return new Promise((resolve, reject) => {
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => resolve({
      server,
      baseUrl: `http://127.0.0.1:${server.address().port}`,
    }));
  });
}

async function launchChrome(chromePath, profileDir) {
  fs.rmSync(profileDir, { recursive: true, force: true });
  const chrome = spawn(chromePath, [
    '--headless=new',
    '--disable-gpu',
    '--hide-scrollbars',
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-background-networking',
    '--disable-features=Translate,MediaRouter',
    '--autoplay-policy=no-user-gesture-required',
    '--remote-debugging-port=0',
    `--user-data-dir=${profileDir}`,
    'about:blank',
  ], { stdio: 'ignore' });

  const portFile = path.join(profileDir, 'DevToolsActivePort');
  let port = null;
  for (let i = 0; i < 100; i++) {
    if (fs.existsSync(portFile)) {
      const first = fs.readFileSync(portFile, 'utf8').split('\n')[0].trim();
      if (first) { port = Number(first); break; }
    }
    await sleep(100);
  }
  if (!port) {
    chrome.kill('SIGTERM');
    throw new Error('Chrome DevTools port not ready');
  }
  for (let i = 0; i < 50; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${port}/json/list`);
      if (r.ok) {
        const list = await r.json();
        const page = list.find(t => t.type === 'page');
        if (page) return { chrome, wsUrl: page.webSocketDebuggerUrl };
      }
    } catch {}
    await sleep(100);
  }
  chrome.kill('SIGTERM');
  throw new Error('Chrome page target not ready');
}

function createClient(wsUrl) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(wsUrl);
    let nextId = 1;
    const pending = new Map();
    const listeners = new Map();
    ws.onerror = reject;
    ws.onmessage = (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id) {
        const p = pending.get(msg.id);
        if (p) {
          pending.delete(msg.id);
          msg.error ? p.reject(new Error(JSON.stringify(msg.error))) : p.resolve(msg.result);
        }
      } else if (msg.method) {
        (listeners.get(msg.method) || []).forEach(fn => fn(msg.params));
      }
    };
    ws.onopen = () => {
      const send = (method, params = {}) => new Promise((res, rej) => {
        const id = nextId++;
        pending.set(id, { resolve: res, reject: rej });
        ws.send(JSON.stringify({ id, method, params }));
      });
      const on = (method, fn) => {
        if (!listeners.has(method)) listeners.set(method, []);
        listeners.get(method).push(fn);
      };
      const evaluate = async (expression) => {
        const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
        if (r.exceptionDetails) throw new Error('eval error: ' + JSON.stringify(r.exceptionDetails));
        return r.result.value;
      };
      resolve({ ws, send, on, evaluate });
    };
  });
}

// ---- page-side snippets -----------------------------------------------------

const NEUTRALIZE = `
  (() => {
    localStorage.setItem('balloon-profiles', JSON.stringify(['Kid']));
    localStorage.setItem('balloon-current-profile', 'Kid');
  })();
`;

const PATCH_PERSONAL_TEXT = `
  const sub = document.querySelector('.brand-sub');
  if (sub) sub.textContent = 'Made with love · For little learners';
`;

const DISABLE_AUDIO = `
  try {
    AudioManager.preloadLevel = () => {};
    AudioManager.speakGeneric = () => {};
    AudioManager.speakColor = () => {};
    AudioManager.playPop = () => {};
    AudioManager.playCheer = () => {};
    AudioManager.playWrong = () => {};
    AudioManager.playStreakBonus = () => {};
    AudioManager.speakPraise = () => {};
    AudioManager.speakHint = () => {};
  } catch (e) {}
`;

// Synthetic warm-room backdrop used as a fake camera feed: no real people or
// private space. Marked 界面示意 on the site; replace with real capture later.
const CAMERA_STUB = `
  Camera.init = async () => {
    const c = document.createElement('canvas');
    c.width = 1280; c.height = 800;
    const x = c.getContext('2d');
    let g = x.createLinearGradient(0, 0, 1280, 800);
    g.addColorStop(0, '#f4e8d4'); g.addColorStop(0.55, '#e6d0ad'); g.addColorStop(1, '#c9a97f');
    x.fillStyle = g; x.fillRect(0, 0, 1280, 800);
    x.save();
    x.filter = 'blur(26px)';
    x.fillStyle = 'rgba(255, 249, 231, 0.85)'; x.fillRect(70, 40, 330, 360);
    x.fillStyle = 'rgba(255, 238, 196, 0.55)'; x.fillRect(430, 90, 120, 260);
    x.filter = 'blur(3px)';
    x.fillStyle = 'rgba(120, 92, 66, 0.32)';
    x.fillRect(228, 40, 16, 360); x.fillRect(70, 208, 330, 14);
    x.filter = 'blur(10px)';
    x.fillStyle = 'rgba(86, 122, 82, 0.55)';
    for (const [cx, cy, r] of [[1010, 300, 86], [1085, 250, 66], [960, 360, 58], [1120, 330, 54]]) {
      x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill();
    }
    x.fillStyle = 'rgba(196, 134, 84, 0.65)';
    x.beginPath(); x.roundRect(956, 420, 150, 92, 16); x.fill();
    x.fillStyle = 'rgba(122, 88, 60, 0.35)'; x.fillRect(820, 512, 460, 18);
    const bookColors = ['#c96f4a', '#6f8fbf', '#d9b45f', '#8f7ab8', '#6fa184'];
    for (let i = 0; i < 7; i++) {
      x.fillStyle = bookColors[i % bookColors.length];
      x.fillRect(846 + i * 32, 422 + (i % 3) * 8, 22, 88 - (i % 3) * 8);
    }
    for (const [cx, cy, r, a] of [[520, 150, 90, 0.16], [700, 240, 130, 0.12], [360, 520, 150, 0.10], [1120, 620, 170, 0.10]]) {
      const rg = x.createRadialGradient(cx, cy, 0, cx, cy, r);
      rg.addColorStop(0, 'rgba(255,248,230,' + a + ')');
      rg.addColorStop(1, 'rgba(255,248,230,0)');
      x.fillStyle = rg; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill();
    }
    x.filter = 'none';
    const vg = x.createRadialGradient(640, 400, 240, 640, 400, 860);
    vg.addColorStop(0, 'rgba(60,38,20,0)');
    vg.addColorStop(1, 'rgba(60,38,20,0.34)');
    x.fillStyle = vg; x.fillRect(0, 0, 1280, 800);
    x.restore();
    const stream = c.captureStream(30);
    const video = document.getElementById('pose-video');
    video.srcObject = stream;
    await video.play();
    Camera.video = video; Camera.ready = true;
  };
`;

// Pick a target whose hint color is readable on the cream word card, freeze the
// loop with the cursor pressing the target so the charge ring is visible.
const FREEZE_ON_TARGET = (dwell) => `
  (() => {
    const lum = (hex) => {
      const n = parseInt(hex.slice(1), 16);
      return (0.2126 * (n >> 16 & 255) + 0.7152 * (n >> 8 & 255) + 0.0722 * (n & 255)) / 255;
    };
    for (let i = 0; i < 40 && lum(game.targetItem.color) > 0.68; i++) game.pickTarget();
    let b = game.balloons.find(b => b.item.id === game.targetItem.id && !b.popping);
    if (b && lum(b.item.color) > 0.68) {
      const better = game.balloons.find(x => !x.popping && lum(x.item.color) <= 0.68);
      if (better) { game.targetItem = better.item; UI.showTarget(better.item); b = better; }
    }
    stopLoop();
    if (b) { b.dwellTime = ${dwell}; game.handCursor.leftHand = { x: b.x, y: b.y, visible: true }; }
    renderer.draw();
  })();
`;

// ---- capture routines -------------------------------------------------------

async function createCapturer(client, baseUrl, outDir) {
  const { send, on, evaluate } = client;

  const viewport = async (width, height, { dsf = 1, mobile = false, touch = false } = {}) => {
    await send('Emulation.setDeviceMetricsOverride', {
      width, height, deviceScaleFactor: dsf, mobile,
      screenWidth: width, screenHeight: height,
    });
    await send('Emulation.setTouchEmulationEnabled', touch ? { enabled: true, maxTouchPoints: 5 } : { enabled: false });
  };

  const goto = async (url) => {
    const loaded = new Promise(res => {
      on('Page.loadEventFired', () => res());
      setTimeout(res, 8000);
    });
    await send('Page.navigate', { url });
    await loaded;
    await sleep(350);
  };

  const shot = async (name) => {
    const r = await send('Page.captureScreenshot', { format: 'png', fromSurface: true });
    const file = path.join(outDir, name);
    fs.writeFileSync(file, Buffer.from(r.data, 'base64'));
    const shown = path.relative(REPO, file);
    console.log('saved', shown.startsWith('..') ? file : shown);
  };

  const clickLevel = async (label) => {
    await evaluate(`
      (() => {
        const btn = [...document.querySelectorAll('.level-btn')].find(b => b.textContent.includes(${JSON.stringify(label)}));
        if (!btn) throw new Error('level not found: ' + ${JSON.stringify(label)});
        btn.click();
      })();
    `);
  };

  const correctPops = async (count) => {
    for (let i = 0; i < count; i++) {
      await evaluate(`
        (() => {
          const b = game.balloons.find(b => b.item.id === game.targetItem.id);
          if (b) game.onCorrect(b);
        })();
      `);
      await sleep(2300);
    }
  };

  const openHome = async (input, opts) => {
    await viewport(opts.width, opts.height, opts);
    const url = `${baseUrl}/index.html?input=${input}`;
    await goto(url);
    await evaluate(NEUTRALIZE);
    await goto(url);
    await evaluate(PATCH_PERSONAL_TEXT);
  };

  return {
    async desktopHome() {
      await openHome('camera', { width: 1280, height: 800, dsf: 1 });
      await sleep(300);
      await shot('balloon-desktop-home.png');
    },

    async desktopCamera() {
      await viewport(1280, 800, { dsf: 1 });
      await goto(`${baseUrl}/index.html?input=camera`);
      await evaluate(NEUTRALIZE);
      await goto(`${baseUrl}/index.html?input=camera`);
      await evaluate(PATCH_PERSONAL_TEXT);
      await evaluate(DISABLE_AUDIO);
      await evaluate(CAMERA_STUB);
      await sleep(250);
      await clickLevel('Colors');
      await sleep(1300);
      await correctPops(3);
      await evaluate(FREEZE_ON_TARGET(8));
      await sleep(200);
      await shot('balloon-desktop-camera.png');
    },

    async mobileHome() {
      await openHome('touch', { width: 390, height: 844, dsf: 2, mobile: true, touch: true });
      await sleep(300);
      await shot('balloon-mobile-home.png');
    },

    async mobileGame() {
      await openHome('touch', { width: 390, height: 844, dsf: 2, mobile: true, touch: true });
      await evaluate(DISABLE_AUDIO);
      await clickLevel('Animals');
      await sleep(1200);
      await correctPops(2);
      await evaluate(FREEZE_ON_TARGET(8));
      await sleep(120);
      await shot('balloon-mobile-game.png');
    },

    async cover() {
      // 16:10 card cover: touch gameplay at desktop size (CCmama night sky).
      await viewport(1280, 800, { dsf: 1 });
      await goto(`${baseUrl}/index.html?input=touch`);
      await evaluate(NEUTRALIZE);
      await goto(`${baseUrl}/index.html?input=touch`);
      await evaluate(DISABLE_AUDIO);
      await clickLevel('Animals');
      await sleep(1200);
      await correctPops(2);
      await evaluate(FREEZE_ON_TARGET(5));
      await sleep(150);
      await shot('balloon-cover.png');
    },
  };
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (typeof WebSocket === 'undefined') {
    throw new Error('Node >= 22 is required (global WebSocket)');
  }
  if (!fs.existsSync(path.join(opts.source, '.git'))) {
    throw new Error('Source repo not found: ' + opts.source);
  }
  fs.mkdirSync(opts.out, { recursive: true });

  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'sisilab-shots-'));
  const snapDir = path.join(tmpRoot, 'app');
  const profileDir = path.join(tmpRoot, 'chrome');
  let server, chrome;
  try {
    snapshotSource(opts.source, snapDir);
    const srv = await startServer(snapDir);
    server = srv.server;
    const launched = await launchChrome(findChrome(opts.chrome), profileDir);
    chrome = launched.chrome;
    const client = await createClient(launched.wsUrl);
    try {
      await client.send('Page.enable');
      await client.send('Runtime.enable');
      const capturer = await createCapturer(client, srv.baseUrl, opts.out);
      await capturer.desktopHome();
      await capturer.desktopCamera();
      await capturer.mobileHome();
      await capturer.mobileGame();
      await capturer.cover();
    } finally {
      try { client.ws.close(); } catch {}
    }
  } finally {
    if (chrome) chrome.kill('SIGTERM');
    if (server) server.close();
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }
}

main().catch(err => {
  console.error(err.message || err);
  process.exit(1);
});
