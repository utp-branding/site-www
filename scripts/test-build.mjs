import assert from 'node:assert/strict';
import { readFile, readdir, stat, access } from 'node:fs/promises';
import { join, resolve, extname } from 'node:path';
import { createHash } from 'node:crypto';

const root = resolve('build/client');
const pages = JSON.parse(await readFile('src/data/pages.json', 'utf8'));
const links = JSON.parse(await readFile('src/data/links.json', 'utf8'));
const assets = JSON.parse(await readFile('asset-provenance.json','utf8'));
const checkFile = async path => assert((await stat(path)).isFile(), path+' must be a file');
const sha = blob => createHash('sha256').update(blob).digest('hex');
const htmlNames = [];
const localRefs = new Set();
const external = new Set();
for (const [path, page] of Object.entries(pages)) {
  const file = join(root, path === '/404.html' ? '404.html' : path, ...(path === '/404.html' ? [] : ['index.html']));
  await checkFile(file);
  htmlNames.push(file);
  const html = await readFile(file, 'utf8');
  const heading = path === '/' ? 'Uncle Tallest Productions' : page.title;
  assert.match(html, new RegExp('<h1(?: [^>]*)?>'+heading+'</h1>'), 'H1 missing '+path);
  assert.equal((html.match(/<h1(?:\s|>)/g)||[]).length, 1, 'one h1 '+path);
  assert(html.includes('<main id="main"'), 'main missing '+path);
  assert(html.includes('isSpaMode":false'), 'SPA fallback instead of static route '+path);
  assert(html.includes('<title>'+page.title+(path==='/'?'':' | Uncle Tallest Productions')+'</title>'));
  assert(html.includes('rel="canonical" href="'+links.canonical+path+'"'), 'canonical missing '+path);
  assert(html.includes('name="description"') && html.includes('property="og:image"'), 'metadata missing '+path);
  assert(html.indexOf('localStorage.getItem') < html.indexOf('rel="stylesheet"'), 'theme init before CSS '+path);
  assert(!html.includes('data-surface=') && !html.includes('utp-review-surface'), 'local comparison markup leaked '+path);
  assert(!html.includes('Hey developer'), 'hydration fallback '+path);
  for (const [,href] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (href.startsWith('/')) {
      localRefs.add(href);
      const target=join(root, href, ...(href.endsWith('/')?['index.html']:[]));
      await checkFile(target);
      if (href.match(/^\/[a-z-]+$/)) assert.fail('noncanonical trailing slash: '+href);
    } else if (href.startsWith('http')) external.add(href);
    else if (href.startsWith('mailto:')) {
      assert.match(href,/^mailto:(professional|support|contact)@(?:[a-z-]+\.)?uncletallest-productions\.org$/);
    }
  }
  console.log('PASS static content, heading, metadata, local refs:', path);
}
assert(!await access(join(root,'__spa-fallback.html')).then(()=>true,()=>false),'unexpected SPA fallback');
const sitemap = await readFile(join(root,'sitemap.xml'),'utf8');
for (const path of Object.keys(pages)) assert.equal(sitemap.includes('<loc>'+links.canonical+path+'</loc>'), path!=='/404.html');
for (const entry of assets) {
  assert.equal(sha(await readFile(entry.file)),entry.sha256,'source asset hash '+entry.file);
  if (entry.file.startsWith('public/')) assert.equal(sha(await readFile(join(root,entry.file.slice(7)))),entry.sha256,'published asset hash '+entry.file);
}
const banned = [
  /\/home\/[^/\s]+\/Datasets/i, /\/srv\/[^\s"\x27]+/i, /\.ts\.net\b/i,
  /\b(?:10\.\d{1,3}\.\d{1,3}\.\d{1,3}|192\.168\.\d{1,3}\.\d{1,3}|172\.(?:1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3})\b/,
  /\b(?:ghp_|github_pat_|sk-ant-)[A-Za-z0-9_]{12,}/, /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
  /(?:tallest|jerry)@uncletallest-productions\.org/i, /(?:site-www-brief|site-www-outline|TODO\(Jerry\)|TODO\(Scriptor\))/i,
  /(?:https?:\/\/[^\s"'<>]*forgejo|c2pa)/i
];
const shippedArt = new Set(assets.filter(a=>a.file.startsWith('public/assets/')).map(a=>resolve(root,a.file.slice(7))));
const fixedFiles = new Set([...htmlNames.map(f=>resolve(f)), ...['CNAME','robots.txt','sitemap.xml'].map(f=>resolve(root,f)),...shippedArt]);
const fontSource = resolve('node_modules/@fontsource/fredoka/files');
const fontHashes = new Set();
for (const weight of [400,500,600]) for (const ext of ['woff','woff2']) fontHashes.add(sha(await readFile(join(fontSource,'fredoka-latin-'+weight+'-normal.'+ext))));
const types = new Set(['.html','.xml','.txt','.css','.js','.svg','.png','.woff','.woff2']);
const knownControl = '/home/alice/Datasets/Private';
assert(banned.some(regex=>regex.test(knownControl)),'known-hit control failed');
const scan = async dir => {
  let n=0;
  for (const entry of await readdir(dir,{withFileTypes:true})) {
    const path = join(dir,entry.name);
    if (entry.isDirectory()) { n+=await scan(path);continue; }
    assert(!entry.name.startsWith('.'),'hidden file: '+path);
    assert(types.has(extname(path)) || entry.name==='CNAME','unexpected public file: '+path);
    const bytes=await readFile(path);
    const extension=extname(path);
    const generated = path.startsWith(join(root,'assets')+'/') && /-[A-Za-z0-9_-]{8,}\.(?:js|css|woff2?)$/.test(entry.name);
    assert(fixedFiles.has(resolve(path)) || generated, 'non-allow-listed artifact: '+path);
    if (extension === '.woff' || extension === '.woff2') assert(fontHashes.has(sha(bytes)), 'font not identical to installed Fredoka: '+path);
    if (extension === '.png') {
      let offset=8;
      while (offset<bytes.length) {
        const length=bytes.readUInt32BE(offset),type=bytes.subarray(offset+4,offset+8).toString();
        assert(!['tEXt','zTXt','iTXt','eXIf','caBX'].includes(type),'unexpected image metadata in '+path+': '+type);
        offset+=12+length;
      }
    }
    assert(!bytes.includes(Buffer.from('c2pa','ascii')) && !bytes.includes(Buffer.from('C2PA','ascii')),'C2PA byte marker '+path);
    if (!['.png','.woff','.woff2'].includes(extname(path))) {
      const value=bytes.toString('utf8');
      for (const regex of banned) assert(!regex.test(value),'sanitization hit '+path+' '+regex);
    }
    n++;
  }
  return n;
};
const cssFiles=(await readdir(join(root,'assets'))).filter(name=>name.endsWith('.css'));
const css=(await Promise.all(cssFiles.map(name=>readFile(join(root,'assets',name),'utf8')))).join('\n');
assert(css.includes('backdrop-filter:blur(8px)'),'approved glass CSS missing');
assert(css.includes('prefers-reduced-transparency'),'opaque fallback CSS missing');
assert(!css.includes('data-surface'),'local comparison CSS leaked');
const count=await scan(root);
console.log('PASS sitemap, 404 file, '+assets.length+' source hashes, '+localRefs.size+' unique local references, '+count+' allow-listed artifact files and scan known-hit control.');
console.log('External URL roster (not a network test):\n'+[...external].sort().join('\n'));
