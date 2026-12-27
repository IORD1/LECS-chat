// node cap.mjs stills t1 t2 ... | node cap.mjs all
import {spawn} from 'child_process';import http from 'http';import fs from 'fs';import path from 'path';import os from 'os';
const root=path.dirname(new URL(import.meta.url).pathname),FPS=30,N=660;
const types={html:'text/html',js:'text/javascript',css:'text/css',json:'application/json',woff2:'font/woff2'};
const srv=http.createServer((q,r)=>{const f=path.join(root,path.normalize(new URL(q.url,'http://x').pathname));if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':types[f.split('.').pop()]||'application/octet-stream'});r.end(fs.readFileSync(f))}).listen(0,'127.0.0.1');
await new Promise(r=>srv.on('listening',r));const port=srv.address().port;
const prof=fs.mkdtempSync(path.join(os.tmpdir(),'brag-'));
const ch=spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',['--headless=new','--remote-debugging-port=0',`--user-data-dir=${prof}`,'--no-first-run','--disable-background-timer-throttling','--disable-backgrounding-occluded-windows','--disable-renderer-backgrounding','--hide-scrollbars','--force-color-profile=srgb','about:blank'],{stdio:['ignore','ignore','pipe']});
const url=await new Promise(r=>{let b='';ch.stderr.on('data',c=>{b+=c;const m=b.match(/listening on (ws:\S+)/);m&&r(m[1])})});
const ws=new WebSocket(url);await new Promise(r=>ws.onopen=r);let id=0;const pend=new Map();
ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){const[a,b]=pend.get(m.id);pend.delete(m.id);m.error?b(new Error(m.error.message)):a(m.result)}else if(m.method==='Runtime.exceptionThrown')console.log('PAGE ERROR',m.params.exceptionDetails.exception?.description)};
const send=(method,params={},sessionId)=>new Promise((a,b)=>{pend.set(++id,[a,b]);ws.send(JSON.stringify({id,method,params,sessionId}))});
async function tab(log){const{targetId}=await send('Target.createTarget',{url:'about:blank',newWindow:true});const{sessionId}=await send('Target.attachToTarget',{targetId,flatten:true});const s=(m,p)=>send(m,p,sessionId);
 await s('Runtime.enable');await s('Page.enable');await s('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1.5,mobile:false});await s('Page.navigate',{url:`http://127.0.0.1:${port}/video.html`});
 const ev=async x=>{const r=await s('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw new Error(r.exceptionDetails.exception?.description);return r.result.value};
 for(let i=0;i<100;i++){if(await ev('location.pathname=="/video.html"&&document.readyState=="complete"&&typeof init=="function"'))break;await new Promise(r=>setTimeout(r,50))}
 const info=await ev('init()');if(log)console.log(info.join('\n'));
 return async(t,file)=>{await ev(`seek(${t});new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))`);const{data}=await s('Page.captureScreenshot',{format:'png'});fs.writeFileSync(file,Buffer.from(data,'base64'))}}
try{const[mode,...a]=process.argv.slice(2);
if(mode==='stills'){const g=await tab(true);for(const t of a)await g(+t,`${root}/stills/${(+t).toFixed(2).padStart(5,'0')}.png`)}
else{const t0=Date.now();let next=0;await Promise.all([0,1,2,3].map(async i=>{const g=await tab(false);while(next<N){const f=next++;await g(f/FPS,`${root}/frames/${String(f).padStart(4,'0')}.png`)}}));console.log('frames',N,(Date.now()-t0)/1000+'s')}
}finally{ws.close();ch.kill();srv.close();await new Promise(r=>setTimeout(r,400));try{fs.rmSync(prof,{recursive:true,force:true,maxRetries:5})}catch{}}
process.exit(0);
