import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';

const root = resolve('build/client');
const port = Number(process.env.PORT || 4173);
const mime = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.woff2':'font/woff2','.woff':'font/woff','.xml':'application/xml; charset=utf-8','.txt':'text/plain; charset=utf-8'};
const review = process.env.REVIEW === '1';
const glass = review ? await readFile('scripts/glass-review.css', 'utf8') : '';
const server = createServer(async (req,res) => {
  try {
    const url = new URL(req.url,'http://localhost');
    let pathname = decodeURIComponent(url.pathname);
    let file = resolve(root, '.' + pathname);
    if (file !== root && !file.startsWith(root + sep)) { res.writeHead(403).end(); return; }
    let status = 200;
    try {
      const info = await stat(file);
      if (info.isDirectory()) {
        if (!pathname.endsWith('/')) { res.writeHead(308,{Location:url.pathname+'/' + url.search}).end(); return; }
        file = resolve(file,'index.html'); await stat(file);
      }
    } catch { file=resolve(root,'404.html'); status=404; }
    if (pathname === '/404.html') status=404;
    let body = await readFile(file);
    if (review && extname(file)==='.html') {
      // Local only: preserve the requested treatment across ordinary anchor loads by preference cookie.
      const cookieGlass = /(?:^|;\s*)utp-review-surface=glass(?:;|$)/.test(req.headers.cookie || '');
      const requested = url.searchParams.get('surface');
      const useGlass = requested === 'glass' || (requested !== 'solid' && cookieGlass);
      if (requested === 'solid' || requested === 'glass') res.setHeader('Set-Cookie','utp-review-surface='+requested+'; Path=/; SameSite=Lax');
      const theme = url.searchParams.get('theme');
      if (theme === 'light' || theme === 'dark') {
        body = Buffer.from(body.toString().replace('<head>', '<head><script>try{localStorage.setItem("ut-theme",'+JSON.stringify(theme)+')}catch{}</script>'));
      }
      if (useGlass) {
        body = Buffer.from(body.toString().replace('<html ', '<html data-surface="glass" ').replace('</head>','<style>'+glass+'</style></head>'));
      }
    }
    res.writeHead(status,{'Content-Type':mime[extname(file)] || 'application/octet-stream', 'Cache-Control':'no-store'});
    res.end(req.method === 'HEAD' ? undefined : body);
  } catch (err) { res.writeHead(500).end('Preview error'); console.error(err.message); }
});
server.listen(port,'127.0.0.1',()=>console.log('Static '+(review?'comparison':'site')+' preview: http://127.0.0.1:'+port+'/'));
