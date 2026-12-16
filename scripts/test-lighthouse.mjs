import lighthouse from 'lighthouse';
import {launch} from 'chrome-launcher';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {startServer} from './test-server.mjs';
const server=await startServer(4184,true);
const pages=JSON.parse(await readFile('src/data/pages.json','utf8'));
const out='.review/lighthouse';
await mkdir(out,{recursive:true});
const chrome=await launch({chromePath:process.env.CHROME_PATH||'/usr/bin/google-chrome',chromeFlags:['--headless','--disable-dev-shm-usage','--no-first-run']});
const results=[];
try{
  for(const theme of ['dark','light']){
    for(const surface of ['solid','glass']){
      for(const path of surface==='solid'?Object.keys(pages).filter(p=>p!=='/404.html'):['/','/projects/','/voices/']){
        const url=server.origin+path+'?theme='+theme+'&surface='+surface;
        const label=(path==='/'?'home':path.replace(/^\/|\/$/g,''))+'-'+theme+'-'+surface;
        try{
          const report=await lighthouse(url,{port:chrome.port,output:'json',logLevel:'error',onlyCategories:['accessibility']});
          const score=Math.round(report.lhr.categories.accessibility.score*100);
          results.push({label,score,failed:Object.values(report.lhr.audits).filter(a=>a.score!==null&&a.score<1&&a.scoreDisplayMode==='binary').map(a=>a.id)});
          await writeFile(out+'/'+label+'.json',report.report);
          console.log(score>=95?'PASS':'FAIL',label,score);
        }catch(error){results.push({label,error:error.message});console.error('FAIL',label,error.message);}
      }
    }
  }
}finally{await chrome.kill();server.close();await writeFile('.review/lighthouse-results.json',JSON.stringify(results,null,2)+'\n');}
if(results.some(r=>r.error||r.score<95))process.exitCode=1;
