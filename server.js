// Tiny local server: serves ./public and checks whether guessed profile URLs exist.
// No dependencies, no files written, bound to this computer only.
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = Number(process.env.PORT) || 3000;
const HOST = '127.0.0.1';
const ROOT = path.join(__dirname, 'public');
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json' };

// Only allow checks of public https hosts (this server must never reach into your own network).
function okUrl(u) {
  try {
    const x = new URL(u);
    if (x.protocol !== 'https:' || x.username || x.password || x.port) return false;
    const h = x.hostname.toLowerCase();
    if (!h.includes('.') || /^[\d.]+$/.test(h) || h.includes(':')) return false;
    if (/(^|\.)(local|localhost|internal|lan|home|corp)$/.test(h)) return false;
    return true;
  } catch { return false; }
}

const decode = s => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim();

async function probe(url) {
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), 7000);
  try {
    const r = await fetch(url, { signal: ac.signal, redirect: 'follow', headers: { 'user-agent': UA, accept: 'text/html,*/*' } });
    if (r.status === 404 || r.status === 410) return { status: 'miss' };
    if (!r.ok) return { status: 'unknown' };
    let body = '', n = 0;
    if (r.body) {
      const rd = r.body.getReader(), dec = new TextDecoder();
      while (n < 65536) {
        const { done, value } = await rd.read();
        if (done) break;
        n += value.length;
        body += dec.decode(value, { stream: true });
      }
      rd.cancel().catch(() => {});
    }
    const m = body.match(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']*)/i) || body.match(/<title[^>]*>([^<]*)/i);
    const title = m ? decode(m[1]).slice(0, 160) : '';
    if (/not found|doesn.t exist|does not exist|isn.t available|no such user|user not found|nothing here|\b404\b/i.test(title)) return { status: 'miss' };
    const was = new URL(url).pathname, now = new URL(r.url).pathname;
    if (/log-?in|sign-?in|sign-?up|accounts|challenge|consent/i.test(now) && !/log-?in|sign-?in|sign-?up/i.test(was)) return { status: 'unknown' };
    return { status: 'hit', title };
  } catch { return { status: 'unknown' }; }
  finally { clearTimeout(timer); }
}

function readBody(req, limit = 200000) {
  return new Promise((res, rej) => {
    let s = '';
    req.on('data', c => { s += c; if (s.length > limit) { rej(new Error('too big')); req.destroy(); } });
    req.on('end', () => res(s));
    req.on('error', rej);
  });
}

http.createServer(async (req, res) => {
  // Block other websites from talking to this server (DNS rebinding / cross-site calls).
  const host = (req.headers.host || '').toLowerCase();
  if (host !== `localhost:${PORT}` && host !== `127.0.0.1:${PORT}`) { res.writeHead(403); return res.end('forbidden'); }
  const url = new URL(req.url, 'http://x');

  if (url.pathname === '/api/ping') {
    res.writeHead(200, { 'content-type': 'application/json' });
    return res.end('{"ok":true}');
  }

  if (url.pathname === '/api/check' && req.method === 'POST') {
    const origin = req.headers.origin;
    if (origin && new URL(origin).host !== host) { res.writeHead(403); return res.end('forbidden'); }
    let items;
    try { items = JSON.parse(await readBody(req)).items; } catch { res.writeHead(400); return res.end('bad request'); }
    if (!Array.isArray(items)) { res.writeHead(400); return res.end('bad request'); }
    items = items.filter(i => i && typeof i.id === 'string' && typeof i.url === 'string' && okUrl(i.url)).slice(0, 500);
    res.writeHead(200, { 'content-type': 'application/x-ndjson', 'cache-control': 'no-store' });
    let gone = false;
    res.on('close', () => { gone = true; });
    let next = 0;
    const worker = async () => {
      while (!gone && next < items.length) {
        const it = items[next++];
        const out = await probe(it.url);
        if (!gone) res.write(JSON.stringify({ id: it.id, url: it.url, ...out }) + '\n');
      }
    };
    await Promise.all(Array.from({ length: 10 }, worker));
    return res.end();
  }

  // Static files
  let p = decodeURIComponent(url.pathname);
  if (p === '/') p = '/index.html';
  const file = path.join(ROOT, path.normalize(p));
  if (!file.startsWith(ROOT + path.sep)) { res.writeHead(403); return res.end('forbidden'); }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); return res.end('not found'); }
    res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' });
    res.end(data);
  });
}).listen(PORT, HOST, () => console.log(`People Finder running at http://localhost:${PORT}`));
