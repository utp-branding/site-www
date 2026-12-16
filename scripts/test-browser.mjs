import { chromium } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import assert from 'node:assert/strict';
import {mkdir, readFile, writeFile} from 'node:fs/promises';
import {startServer} from './test-server.mjs';

const server = await startServer();
const out = '.review/previews';
await mkdir(out,{recursive:true});
const pages = JSON.parse(await readFile('src/data/pages.json','utf8'));
const paths=Object.keys(pages);
const names=Object.fromEntries(paths.map(p=>[p,p==='/'?'home':p.replace(/^\/|\/$/g,'').replace('.html','')]));
const screens=[{name:'desktop',width:1440,height:950},{name:'mobile',width:360,height:800}];
const themes=['dark','light'];
const result={checks:[],failures:[],screenshots:[],contrast:[]};
function fail(label,err){const message=err instanceof Error?err.message:String(err);result.failures.push({label,message});console.error('FAIL',label,message);}
const browser = await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/google-chrome',headless:true});
async function run(label,fn){try{await fn();result.checks.push(label);console.log('PASS',label)}catch(e){fail(label,e)}}
async function inspect(page,path,theme,surface,screen){
  const errors=[],external=[],failed=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',req=>{if(!req.url().startsWith(server.origin)&&!req.url().startsWith('data:'))external.push(req.url())});
  page.on('requestfailed',req=>failed.push(req.url()+': '+req.failure()?.errorText));
  const response=await page.goto(server.origin+path+'?surface='+surface,{waitUntil:'networkidle'});
  assert.equal(response.status(),path==='/404.html'?404:200);
  await page.locator('main h1').waitFor({state:'attached'});
  await page.evaluate(()=>document.fonts.ready);
  const destinationLabel=theme==='light'?'Dark theme':'Light theme';
  const destinationIcon=theme==='light'?'☾':'☀';
  const toggle=page.getByRole('button',{name:destinationLabel,exact:true});
  await toggle.waitFor({state:'visible'});
  assert.equal(await toggle.locator('.station-header__theme-icon').textContent(),destinationIcon);
  assert.equal(await page.locator('html').getAttribute('data-theme'),theme);
  assert.equal(await page.locator('html').getAttribute('data-surface'),surface==='glass'?'glass':null);
  assert.equal(await page.locator('main h1').textContent(),pages[path].title);
  assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),'https://www.uncletallest-productions.org'+path);
  const dimensions=await page.evaluate(()=>({
    viewport:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth,
    images:[...document.images].filter(i=>i.getClientRects().length).map(i=>({src:i.getAttribute('src'),loaded:i.complete&&i.naturalWidth>0}))
  }));
  assert(dimensions.scroll<=dimensions.viewport+1,'horizontal overflow: '+JSON.stringify(dimensions));
  assert(dimensions.images.every(i=>i.loaded),'broken images: '+JSON.stringify(dimensions.images));
  for(const img of dimensions.images) if(/-(light|dark)\.(svg|png)$/.test(img.src)) assert(img.src.endsWith('-'+theme+'.svg')||img.src.endsWith('-'+theme+'.png'),'incorrect themed mark: '+img.src);
  assert.equal(await page.locator('nav[aria-label=Primary] a[href="/work-with-me/"]').isVisible(),true);
  assert.deepEqual(errors,[],'page errors');
  assert.deepEqual(external,[],'runtime external requests');
  assert.deepEqual(failed,[],'failed resource requests');
  const file=names[path]+'-'+screen.name+'-'+theme+'-'+surface+'.png';
  await page.screenshot({path:out+'/'+file,fullPage:true,animations:'disabled'});
  result.screenshots.push({file,path,theme,surface,screen:screen.name});
  const axe=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
  assert.equal(axe.violations.length,0,JSON.stringify(axe.violations.map(({id,impact,nodes})=>({id,impact,targets:nodes.map(n=>n.target)}))));
  // Worst-case contrast over both extremes of the actual neutral substrate.
  const contrast=await page.evaluate(() => {
    const css=getComputedStyle(document.documentElement);
    const rgb=key=>{const canvas=document.createElement('canvas');const ctx=canvas.getContext('2d');ctx.fillStyle=css.getPropertyValue(key).trim();const hex=ctx.fillStyle;return [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));};
    const bg=rgb('--bg'),hover=rgb('--bg-hover'),card=rgb('--bg-card');
    const glass=document.documentElement.dataset.surface==='glass';
    const backgrounds=glass?[bg,hover,...[bg,hover].map(b=>b.map((v,i)=>.74*card[i]+.26*v))]:[bg,hover,card];
    const lum=c=>c.map(x=>{x=x/255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4}).reduce((sum,x,i)=>sum+x*[.2126,.7152,.0722][i],0);
    const ratio=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
    return Object.fromEntries(['--text','--text-muted','--link'].map(key=>[key,Math.min(...backgrounds.map(bg=>ratio(rgb(key),bg)))]));
  });
  result.contrast.push({path,theme,surface,screen:screen.name,ratios:contrast});
  assert(Object.values(contrast).every(value=>value>=4.5),'contrast below AA '+JSON.stringify(contrast));
}
try{
  for(const screen of screens) for(const theme of themes) for(const surface of ['solid','glass']){
    const context=await browser.newContext({colorScheme:theme,viewport:{width:screen.width,height:screen.height},deviceScaleFactor:1});
    for(const path of surface==='solid'?paths:['/','/projects/','/voices/']){
      const label=[path,screen.name,theme,surface].join(' ');
      await run(label,async()=>{const page=await context.newPage();try{await inspect(page,path,theme,surface,screen)}finally{await page.close()}});
    }
    await context.close();
  }
  for(const width of [320,768,1920]){
    const context=await browser.newContext({viewport:{width,height:900}});
    await run('responsive extremes '+width,async()=>{
      const p=await context.newPage();
      for(const path of paths){await p.goto(server.origin+path);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1),'overflow '+path);}
    });
    await context.close();
  }
  const nojs=await browser.newContext({javaScriptEnabled:false,viewport:{width:360,height:800}});
  await run('no JavaScript all direct pages, nav, and real HTTP 404',async()=>{
    const p=await nojs.newPage();
    for(const path of paths){const r=await p.goto(server.origin+path);assert.equal(r.status(),path==='/404.html'?404:200);assert.equal(await p.locator('main h1').textContent(),pages[path].title);assert(await p.locator('nav[aria-label=Primary] a[href="/projects/"]').isVisible());}
    const r=await p.goto(server.origin+'/missing-route/');assert.equal(r.status(),404);assert.equal(await p.locator('main h1').textContent(),'Page not found');
    await p.locator('main a[href="/projects/"]').click();assert.equal(await p.locator('main h1').textContent(),'Projects');
    await p.goto(server.origin+'/work-with-me/');assert.equal(await p.locator('main a[href="mailto:professional@uncletallest-productions.org"]').count(),1);
    await p.goto(server.origin+'/projects');assert(p.url().endsWith('/projects/'));
  });
  await nojs.close();
  const context=await browser.newContext({colorScheme:'dark',viewport:{width:360,height:800}});
  await run('theme control: keyboard, persistence, manual asset override, reduced motion/transparency',async()=>{
    const p=await context.newPage();await p.goto(server.origin+'/projects/?surface=solid');
    const toggle=p.getByRole('button',{name:'Light theme'});await toggle.waitFor();
    await toggle.focus();await p.keyboard.press('Space');
    const darkAction=p.getByRole('button',{name:'Dark theme',exact:true});
    await darkAction.waitFor();
    assert.equal(await darkAction.locator('.station-header__theme-icon').textContent(),'☾');
    assert.equal(await p.locator('html').getAttribute('data-theme'),'light');
    assert(await p.locator('img.theme-mark__light').first().isVisible());
    assert(!await p.locator('img.theme-mark__dark').first().isVisible());
    await darkAction.focus();await p.keyboard.press('Enter');
    await toggle.waitFor();assert.equal(await p.locator('html').getAttribute('data-theme'),'dark');
    assert.equal(await toggle.locator('.station-header__theme-icon').textContent(),'☀');
    await toggle.click();await darkAction.waitFor();
    await p.locator('nav[aria-label=Primary] a[href="/voices/"]').click();
    await p.getByRole('button',{name:'Dark theme',exact:true}).waitFor();
    assert.equal(await p.locator('html').getAttribute('data-theme'),'light');
    await p.emulateMedia({reducedMotion:'reduce'});
    await p.goto(server.origin+'/projects/?surface=glass');await p.getByRole('button',{name:'Dark theme',exact:true}).waitFor();
    assert.equal(await p.locator('.mark-card').first().evaluate(el=>getComputedStyle(el).backdropFilter),'none');
    assert.equal(await p.locator('html').evaluate(el=>getComputedStyle(el).scrollBehavior),'auto');
  });
  await context.close();
  const noStorage=await browser.newContext({colorScheme:'light'});
  await noStorage.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw new Error('storage unavailable')}}));
  await run('storage blocked: preference and toggle continue to work',async()=>{
    const p=await noStorage.newPage();await p.goto(server.origin+'/');const toggle=p.getByRole('button',{name:'Dark theme',exact:true});await toggle.waitFor();
    assert.equal(await p.locator('html').getAttribute('data-theme'),'light');await toggle.click();
    await p.getByRole('button',{name:'Light theme',exact:true}).waitFor();
    assert.equal(await p.locator('html').getAttribute('data-theme'),'dark');
  });
  await noStorage.close();
}finally{
  await browser.close();server.close();
  await writeFile('.review/browser-results.json',JSON.stringify(result,null,2)+'\n');
  const sections=paths.map(path=>'<section><h2>'+pages[path].title+'</h2><div class="grid">'+result.screenshots.filter(s=>s.path===path).map(s=>'<figure><a href="'+s.file+'"><img loading="lazy" src="'+s.file+'" alt="'+s.screen+' '+s.theme+' '+s.surface+'"></a><figcaption>'+s.screen+' · '+s.theme+' · '+s.surface+'</figcaption></figure>').join('')+'</div></section>').join('');
  await writeFile(out+'/index.html','<!doctype html><html lang="en"><meta charset="utf-8"><title>UTP local visual comparison</title><style>body{font:16px system-ui;margin:2rem;background:#171717;color:#eee}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:1rem}figure{margin:0}img{width:100%;max-height:500px;object-fit:contain;object-position:top;background:#222}a{color:lightblue}figcaption{margin:.4rem 0 1rem}</style><h1>UTP local visual comparison</h1><p>Open a screenshot to examine it at full size. Solid is the baseline.</p>'+sections+'</html>');
  console.log('Screenshots:',result.screenshots.length,'Checks passed:',result.checks.length,'Failures:',result.failures.length);
}
if(result.failures.length)process.exitCode=1;
