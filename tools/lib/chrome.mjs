// Drives the Chrome that is already installed, through its DevTools socket. Plus the small local server the page loads from.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { ROOT, die } from './util.mjs';

export function findChrome() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  const pf = [process.env.PROGRAMFILES, process.env['PROGRAMFILES(X86)'], process.env.LOCALAPPDATA].filter(Boolean), list = [];
  for (const d of pf) list.push(`${d}/Google/Chrome/Application/chrome.exe`, `${d}/Chromium/Application/chrome.exe`, `${d}/Microsoft/Edge/Application/msedge.exe`, `${d}/BraveSoftware/Brave-Browser/Application/brave.exe`);
  for (const n of ['Google Chrome', 'Chromium', 'Microsoft Edge', 'Brave Browser']) list.push(`/Applications/${n}.app/Contents/MacOS/${n}`, `${os.homedir()}/Applications/${n}.app/Contents/MacOS/${n}`);
  for (const d of (process.env.PATH || '').split(path.delimiter)) for (const n of ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'microsoft-edge']) list.push(path.join(d, n));
  // browsers installed by Playwright or Puppeteer (common in cloud sandboxes)
  for (const base of [process.env.PLAYWRIGHT_BROWSERS_PATH, '/opt/pw-browsers', `${os.homedir()}/.cache/ms-playwright`, `${os.homedir()}/Library/Caches/ms-playwright`, `${process.env.LOCALAPPDATA}/ms-playwright`, `${os.homedir()}/.cache/puppeteer/chrome`]) {
    if (!base || !fs.existsSync(base)) continue;
    for (const d of fs.readdirSync(base)) for (const s of ['chrome-linux/chrome', 'chrome-linux64/chrome', 'chrome-win/chrome.exe', 'chrome-win64/chrome.exe', 'chrome-headless-shell-linux64/chrome-headless-shell']) list.push(path.join(base, d, s));
  }
  return list.find((f) => fs.existsSync(f)) || null;
}

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.gif': 'image/gif', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.m4a': 'audio/mp4', '.ogg': 'audio/ogg' };
export async function serve({ port = 0, onPost } = {}) {
  const srv = http.createServer((q, s) => {
    if (q.method === 'POST' && onPost) { const b = []; q.on('data', (c) => b.push(c)); q.on('end', async () => { try { await onPost(q.url, Buffer.concat(b)); s.writeHead(204).end(); } catch (e) { s.writeHead(500).end(String(e)); } }); return; }
    let f; try { f = path.normalize(path.join(ROOT, decodeURIComponent(q.url.split('?')[0]))); } catch { return s.writeHead(400).end(); }
    if (f !== ROOT && !f.startsWith(ROOT + path.sep)) return s.writeHead(403).end();
    if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
    if (!fs.existsSync(f)) return s.writeHead(404).end();
    const size = fs.statSync(f).size, h = { 'content-type': MIME[path.extname(f).toLowerCase()] || 'application/octet-stream', 'cache-control': 'no-store', 'accept-ranges': 'bytes' }, m = /bytes=(\d+)-(\d*)/.exec(q.headers.range || '');
    if (m) { const a = +m[1], b = m[2] ? Math.min(+m[2], size - 1) : size - 1; s.writeHead(206, { ...h, 'content-range': `bytes ${a}-${b}/${size}`, 'content-length': b - a + 1 }); return fs.createReadStream(f, { start: a, end: b }).pipe(s); }
    s.writeHead(200, { ...h, 'content-length': size }); fs.createReadStream(f).pipe(s);
  });
  srv.keepAliveTimeout = 0; srv.requestTimeout = 0;
  await new Promise((r, j) => srv.on('error', j).listen(port, '127.0.0.1', r));
  return { url: `http://127.0.0.1:${srv.address().port}`, close: () => { srv.closeAllConnections?.(); srv.close(); } };
}

export async function openPage(url) {
  const bin = findChrome(); if (!bin) die('no Chrome, Edge or Chromium found. Run: node tools/doctor.mjs');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'free-motion-'));
  const flags = ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${dir}`, '--no-first-run', '--no-default-browser-check', '--mute-audio', '--hide-scrollbars', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--autoplay-policy=no-user-gesture-required', '--force-color-profile=srgb'];
  if (process.platform === 'linux') flags.push('--disable-dev-shm-usage', ...(process.getuid?.() === 0 || process.env.CHROME_NO_SANDBOX ? ['--no-sandbox'] : []));
  const proc = spawn(bin, [...flags, 'about:blank'], { stdio: 'ignore' }), pf = path.join(dir, 'DevToolsActivePort');
  let port; for (let i = 0; i < 150 && !port; i++) { await new Promise((r) => setTimeout(r, 100)); try { port = fs.readFileSync(pf, 'utf8').split('\n')[0]; } catch {} }
  if (!port) die('the browser did not start: ' + bin);
  const tab = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((x) => x.type === 'page');
  const ws = new WebSocket(tab.webSocketDebuggerUrl); await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  let id = 0; const wait = new Map(), errors = [], warnings = new Set(); let loaded; const onLoad = new Promise((r) => { loaded = r; });
  ws.onmessage = ({ data }) => {
    const m = JSON.parse(data);
    if (m.id) { const w = wait.get(m.id); wait.delete(m.id); m.error ? w.j(new Error(m.error.message)) : w.r(m.result); }
    else if (m.method === 'Page.loadEventFired') loaded();
    else if (m.method === 'Runtime.exceptionThrown') { const d = m.params.exceptionDetails; errors.push(d.exception?.description || d.text); }
    else if (m.method === 'Runtime.consoleAPICalled' && ['warning', 'error'].includes(m.params.type)) warnings.add(m.params.args.map((a) => a.value ?? a.description).join(' '));
  };
  const send = (method, params = {}) => new Promise((r, j) => { wait.set(++id, { r, j }); ws.send(JSON.stringify({ id, method, params })); });
  ws.onclose = () => { for (const w of wait.values()) w.j(new Error('the browser closed unexpectedly')); };
  await send('Page.enable'); await send('Runtime.enable'); await send('Page.navigate', { url }); await onLoad;
  const run = async (expression) => {
    const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result.value;
  };
  const close = async () => { try { await send('Browser.close'); } catch {} proc.kill(); await new Promise((r) => setTimeout(r, 300)); try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch {} };
  return { run, close, errors, warnings };
}
