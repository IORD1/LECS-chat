// 22 s, 120 BPM, beat = .5 s, A minor / C major. Everything is scheduled in seconds from frame 0.
import fs from 'fs';
const R=48000,T=22,N=R*T,B=.5;const bus=()=>[new Float32Array(N),new Float32Array(N)];
const drums=bus(),bass=bus(),mus=bus(),fx=bus(),send=bus();
let seed=7;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/2147483648-1};
const hz=n=>440*2**((n-69)/12);
function put(b,t,d,g,pan,rev,f){const s=Math.round(t*R),n=Math.floor(d*R),l=Math.cos((pan+1)*Math.PI/4)*g,r=Math.sin((pan+1)*Math.PI/4)*g;for(let i=0;i<n&&s+i<N;i++){const fade=Math.min(1,(n-i)/(R*.01));const v=f(i/R,i)*fade;b[0][s+i]+=v*l;b[1][s+i]+=v*r;send[0][s+i]+=v*l*rev;send[1][s+i]+=v*r*rev}}
const sin=x=>Math.sin(2*Math.PI*x);
const lp=()=>{let y=0,z=0;return(x,fc)=>{const a=1-Math.exp(-2*Math.PI*fc/R);y+=a*(x-y);z+=a*(y-z);return z}};
const kick=(t,g=.62)=>put(drums,t,.32,g,0,0,x=>sin(48*x+ (110/28)*(1-Math.exp(-28*x)))*Math.exp(-9*x)*Math.min(1,x*600));
const clap=(t,g=.2)=>{const f=lp(),h=lp();put(drums,t,.22,g,0,.3,x=>{const n=rnd(),v=f(n,5200)-h(n,900);return v*2.2*Math.exp(-22*x)*Math.min(1,x*900)})};
const hat=(t,g=.05,pan=.2)=>{const h=lp(),f=lp();put(drums,t,.06,g,pan,.08,x=>{const n=rnd();return(f(n,10500)-h(n,6000))*2.5*Math.exp(-70*x)*Math.min(1,x*1500)})};
const bs=(t,n,d,g=.3)=>{const f=hz(n);put(bass,t,d,g,0,0,x=>Math.tanh(1.5*(sin(f*x)+.28*sin(2*f*x)))*Math.min(1,x*120)*Math.exp(-1.6*x)*Math.min(1,(d-x)*40))};
const pluck=(t,n,g=.12,pan=0,rev=.35,b=mus,dec=6)=>{const f=hz(n);put(b,t,1.1,g,pan,rev,x=>{let s=0;for(let k=1;k<7;k++)s+=sin(f*k*x+k*.13)/k**1.35*Math.exp(-x*(dec+k*3.2));return s*Math.min(1,x*350)})};
const pad=(t,ns,d,g=.035,fc=1300)=>ns.forEach((n,i)=>[-1,1].forEach(s=>{const f=hz(n)*(1+s*.0028),q=lp();put(mus,t,d,g,s*.6,.4,x=>q(2*((f*x+i*.31+s*.2+9)%1)-1,fc+500*Math.sin(x*1.5))*Math.min(1,x*6)*Math.min(1,(d-x)*8))}));
const air=(t,d,g,a,b,pan=0)=>{const h=lp(),f=lp();put(fx,t,d,g,pan,.5,x=>{const k=x/d,n=rnd(),c=a*(b/a)**k;return(f(n,c)-h(n,c*.35))*2*Math.sin(Math.PI*k**1.6)**2})};
const tick=(t,g=.035,pan=.3)=>{const f=lp();put(fx,t,.03,g,pan,.25,x=>f(rnd(),3200)*2*Math.exp(-160*x)+.25*sin(660*x)*Math.exp(-150*x))};
const bell=(t,ns,g=.07)=>ns.forEach((n,i)=>put(fx,t,1.2,g,(i-.5)*.4,.6,x=>(sin(hz(n)*x)+.25*sin(hz(n)*2*x)*Math.exp(-8*x))*Math.exp(-5*x)*Math.min(1,x*300)));
// harmony, one chord per 2 s bar
const Ch={Am:[45,[57,60,64,67]],F:[41,[57,60,65,67]],C:[36,[55,60,64,67]],G:[43,[55,59,62,67]],Dm:[38,[57,60,62,65]]};
const prog=['Am','F','C','G','Am','F','Dm','C','G','F','C'];
const mel={2:[[0,76],[1,79],[1.5,76],[2.5,74],[3,72]],3:[[0,74],[1,79],[2,83],[3,79],[3.5,74]],4:[[0,72],[1,76],[2.5,79],[3,76]],5:[[0,72],[1.5,77],[2.5,76],[3,72]],7:[[0,79],[1,76],[1.5,79],[2.5,84],[3,79]],8:[[0,74],[1,79],[1.5,83],[2.5,79],[3,74]],9:[[0,72],[1,72],[1.5,77]],10:[[0,79],[.5,84]]};
prog.forEach((c,b)=>{const t=b*2,[root,ns]=Ch[c],full=(b>=2&&b<6)||b===7||b===8,thin=b===6;
 if(b<10)pad(t,ns,2.04,thin||b<2?.022:.03,thin||b<2?750:1400);
 else pad(t,ns,2,.03,1200);
 const arp=[0,2,1,3,2,1,3,2];
 if(b<10)for(let i=0;i<8;i++){if(b<2&&i%2)continue;if(b===9&&i>3)continue;pluck(t+i*.25,ns[arp[i]]+(full?12:0),full?.05:.07,i%2?.45:-.45)}
 (mel[b]||[]).forEach(([q,n])=>pluck(t+q*B,n,.12,.05,.4,mus,4.5));
 if(full){for(let i=0;i<4;i++)kick(t+i*B);clap(t+B);clap(t+3*B);for(let i=0;i<8;i++)hat(t+i*.25,i%2?.075:.035,i%2?.25:-.2);
  [[0,.45],[.75,.2],[1,.4],[1.75,.22]].forEach(([q,d],i)=>bs(t+q,i===3?root+12:root,d))}
 else if(b<2){kick(t,.42);bs(t,root,1.2,.2);if(b===1){kick(t+1,.42);[0,.25,.5].forEach(x=>hat(t+1+x,.05))}}
 else if(thin){bs(t,root,1.3,.2);kick(t,.4)}
 else if(b===9){kick(t,.55);bs(t,root,.6,.26);clap(t+B,.14);kick(t+1,.5);bs(t+1,43,.8,.24)}
 else{kick(t,.6);bs(t,36,1.8,.3)}});
// effects, tied to picture
pluck(0,69,.12,0,.5,fx,5);pluck(.0,76,.07,0,.5,fx,5);
[1,1.25].forEach((t,i)=>{tick(t,.07,0);pluck(t,[60,57][i],.12,0,.4,fx,9)});
air(3.5,.52,.2,300,3500);air(7.5,.52,.17,400,4200);air(13.45,.5,.12,500,2500,.4);air(17.5,.52,.17,350,3800);
[5,5.5,6].forEach((t,i)=>pluck(t,[72,76,79][i],.06,.4,.5,fx,8));tick(7.5,.09,.3);
for(let t=8.5;t<9.7;t+=.125)tick(t,.03,.35);tick(9.9+.1,.06,.4);
bell(10,[79,84],.055);                         // valid: a rising fourth
tick(12.75,.07,-.3);[13,13.25].forEach((t,i)=>{tick(t,.07,-.3);pluck(t,[62,57][i],.11,-.3,.4,fx,9)});
bell(14,[60,67],.06);put(fx,14,.5,.2,0,.4,x=>sin(65.4*x+1.2*(1-Math.exp(-20*x)))*Math.exp(-7*x)*Math.min(1,x*300)); // caught
pluck(16,79,.07,.4,.5,fx,8);bell(20,[72,76,79],.04);
// shared room: 4 combs + 2 allpass per side
function room(x,o){const y=new Float32Array(N);for(const d of[1687,1931,2203,2473]){const b=new Float32Array(d+o);let p=0,l=0;for(let i=0;i<N;i++){const v=b[p];l+=.32*(v-l);b[p]=x[i]+l*.79;y[i]+=v*.25;p=(p+1)%b.length}}for(const d of[347,113]){const b=new Float32Array(d+o);let p=0;for(let i=0;i<N;i++){const v=b[p],w=y[i]+v*.6;b[p]=w;y[i]=v-w*.6;p=(p+1)%b.length}}return y}
const rv=[room(send[0],0),room(send[1],23)];
const kt=[];prog.forEach((c,b)=>{if((b>=2&&b<6)||b===7||b===8)for(let i=0;i<4;i++)kt.push(b*2+i*B)});
const duck=new Float32Array(N).fill(1);for(const t of kt)for(let i=0,s=Math.round(t*R);i<.28*R&&s+i<N;i++)duck[s+i]=Math.min(duck[s+i],1-.38*Math.exp(-i/R*12)*Math.min(1,i/200));
const out=Buffer.alloc(44+N*4);const st=[0,1].map(c=>{let h=0;const y=new Float32Array(N);for(let i=0;i<N;i++){const v=drums[c][i]*.8+bass[c][i]*duck[i]+(mus[c][i]+rv[c][i]*.55)*duck[i]*1.25+fx[c][i]*.9;h+=.0035*(v-h);y[i]=v-h}return y});
let pk=0;for(const y of st)for(const v of y)pk=Math.max(pk,Math.abs(v));
out.write('RIFF',0);out.writeUInt32LE(36+N*4,4);out.write('WAVEfmt ',8);out.writeUInt32LE(16,16);out.writeUInt16LE(1,20);out.writeUInt16LE(2,22);out.writeUInt32LE(R,24);out.writeUInt32LE(R*4,28);out.writeUInt16LE(4,32);out.writeUInt16LE(16,34);out.write('data',36);out.writeUInt32LE(N*4,40);
for(let i=0;i<N;i++){const f=Math.min(1,(N-i)/(R*.7),i/60);for(let c=0;c<2;c++)out.writeInt16LE(Math.round(Math.tanh(st[c][i]/pk*1.15)*.8*f*32767),44+i*4+c*2)}
fs.writeFileSync('music.wav',out);console.log('peak before',pk.toFixed(2));
