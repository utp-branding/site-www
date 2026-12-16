import {spawn} from 'node:child_process';
export async function startServer(port = 4183, review = true) {
  const child = spawn(process.execPath,['scripts/preview.mjs'],{env:{...process.env,PORT:String(port),REVIEW:review?'1':'0'},stdio:['ignore','pipe','inherit']});
  try {
    await new Promise((resolve,reject) => {
      const timer=setTimeout(()=>reject(new Error('Preview server did not start')),10000);
      child.once('error',err=>{clearTimeout(timer);reject(err)});
      child.once('exit',code=>{clearTimeout(timer);reject(new Error('Preview server exited '+code))});
      child.stdout.on('data',buf=>{if(buf.toString().includes('preview:')){clearTimeout(timer);resolve()}});
    });
    return {origin:'http://127.0.0.1:'+port,close:()=>child.kill()};
  } catch (err) {child.kill();throw err;}
}
