// Servidor local da pré-visualização (as três propostas em _site/): node scripts/servir.mjs [porta] [pasta]
// Responde a pedidos com Range (o Safari só toca vídeos assim) e manda sempre no-cache.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { createReadStream } from 'node:fs';
import { join, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
const porta = Number(process.argv[2] || 8996);
const raiz = process.argv[3] || join(fileURLToPath(new URL('..', import.meta.url)), '_site');
const TIPOS = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp',
  '.woff2': 'font/woff2', '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml', '.mp4': 'video/mp4' };
createServer(async (req, res) => {
  try {
    const caminho = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, '');
    let f = join(raiz, caminho);
    let s = await stat(f).catch(() => null);
    if (s?.isDirectory()) { f = join(f, 'index.html'); s = await stat(f).catch(() => null); }
    if (!s) { res.writeHead(404, { 'Content-Type': TIPOS['.html'] }); res.end(await readFile(join(raiz, '404.html')).catch(() => 'não existe')); return; }
    const tipo = TIPOS[extname(f)] || 'application/octet-stream';
    const intervalo = /bytes=(\d*)-(\d*)/.exec(req.headers.range || '');
    if (intervalo) {
      const ini = intervalo[1] ? Number(intervalo[1]) : s.size - Number(intervalo[2]);
      const fim = intervalo[1] && intervalo[2] ? Math.min(Number(intervalo[2]), s.size - 1) : s.size - 1;
      res.writeHead(206, { 'Content-Type': tipo, 'Content-Range': `bytes ${ini}-${fim}/${s.size}`, 'Accept-Ranges': 'bytes', 'Content-Length': fim - ini + 1, 'Cache-Control': 'no-cache' });
      createReadStream(f, { start: ini, end: fim }).pipe(res); return;
    }
    res.writeHead(200, { 'Content-Type': tipo, 'Content-Length': s.size, 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-cache' });
    createReadStream(f).pipe(res);
  } catch (e) { res.writeHead(500); res.end(String(e)); }
}).listen(porta, '127.0.0.1', () => console.log(`http://127.0.0.1:${porta}/ (${raiz})`));
