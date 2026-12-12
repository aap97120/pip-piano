// False-advance test: non-piano sounds while the app waits for Mary Had a Little Lamb.
const JO=JSON.parse(process.argv[2]||'{}');
const {SR,nm,scene,Det}=require('./testlib.js');const Judge=require('./judge.js');
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
function voice(len,{f0lo=170,f0hi=320,vib=0,steadyM=null,level=.05,syll=true}){const n=Math.floor(len*SR),out=new Float32Array(n);let ph=0,t=0,f=(f0lo+f0hi)/2,target=f,env=0,on=true,next=0;
 // formants for a few vowels
 const V=[[700,1200,2600],[300,2300,3000],[500,1000,2500],[400,1900,2550],[600,1700,2400]];let vw=V[0];
 for(let i=0;i<n;i++){const tt=i/SR;if(tt>=next){if(syll){on=rnd()<.8;next=tt+.12+rnd()*.25;target=f0lo+rnd()*(f0hi-f0lo);vw=V[Math.floor(rnd()*V.length)]}else{next=1e9;on=true}}
  if(steadyM!==null){f=440*Math.pow(2,(steadyM-69)/12)*Math.pow(2,vib*Math.sin(2*Math.PI*5.5*tt)/1200)}else f+=(target-f)*.0006;
  env+=((on?1:0)-env)*.004;ph+=2*Math.PI*f/SR;let s=0;for(let h=1;h*f<4000;h++){const hf=h*f;let g=0;for(const F of vw)g+=1/(1+Math.pow((hf-F)/120,2));s+=Math.sin(h*ph)*g/h}out[i]=s*env*level}
 return out}
function noiseBed(len,level,clicks){const n=Math.floor(len*SR),out=new Float32Array(n);let b=0;for(let i=0;i<n;i++){b=.98*b+.02*(rnd()*2-1);out[i]=b*level*6}
 if(clicks)for(let k=0;k<clicks;k++){const st=Math.floor(rnd()*(n-2000));for(let j=0;j<1500;j++)out[st+j]+=(rnd()*2-1)*.2*Math.exp(-j/200)}return out}
const mary=[64,62,60,62,64,64,64,62,62,62,64,67,67,64,62,60,62,64,64,64,64,62,62,64,62,60];
function run(buf,o={}){const d=Det.create(SR,o);const j=Judge.create(d,JO);let i=0;j.expect([mary[0]],0);const hits=[];for(let end=4096;end<=buf.length;end+=800){const fr=d.frame(buf,end,end/SR);const r=j.step(fr);if(r.hit){hits.push((end/SR).toFixed(1)+':'+nm(mary[i]));i=(i+1)%mary.length;j.expect([mary[i]],fr.time)}}return hits}
const L=30;const cases={
 'talking (child-pitch voice)':voice(L,{f0lo:200,f0hi:340,level:.06}),
 'talking (adult voice)':voice(L,{f0lo:100,f0hi:200,level:.06}),
 'humming the right notes with vibrato':(()=>{const o=new Float32Array(L*SR);for(let k=0;k<10;k++){const v=voice(2.5,{steadyM:mary[k],vib:30,level:.05,syll:false});o.set(v,k*3*SR)}return o})(),
 'fan noise + knocks':noiseBed(L,.004,12),
 'loud room hiss (auto-gain)':noiseBed(L,.02,0),
};
for(const [name,buf] of Object.entries(cases)){const h=run(buf,{});console.log(name.padEnd(40),'false advances:',h.length,h.slice(0,6).join(' '))}
