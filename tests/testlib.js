// Tests the detector against real sampled piano notes (FluidR3, MIT) mixed into realistic scenes.
const fs=require('fs');const Det=require('./detector.js');
const SR=48000,DIR='/home/user/samples/';
const NAMES=['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B'];
const nm=m=>NAMES[m%12]+(Math.floor(m/12)-1);
const cache={};function smp(m){if(!cache[m]){const b=fs.readFileSync(DIR+nm(m)+'.f32');cache[m]=new Float32Array(b.buffer,b.byteOffset,b.length/4)}return cache[m]}
let seed=1;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
// notes: [{t,m,d,v}] ; d = held seconds (then damper release over 0.15s)
function scene(notes,len,o={}){seed=o.seed||12345;const out=new Float32Array(Math.ceil(len*SR));const det=Math.pow(2,(o.cents||0)/1200);
 for(const n of notes){const s=smp(n.m);const st=Math.floor(n.t*SR);const hold=(n.d||1)*SR,rel=0.15*SR;const v=n.v||0.8;
  for(let i=0;st+i<out.length;i++){const p=i*det;const k=Math.floor(p);if(k+1>=s.length)break;let g=v;if(i>hold){g*=Math.max(0,1-(i-hold)/rel);if(g<=0)break}out[st+i]+=g*(s[k]+(s[k+1]-s[k])*(p-k))}}
 // room reverb: sparse noise tail
 if(o.rev){const L=Math.floor(o.rev*SR),taps=[];for(let i=0;i<400;i++){const d=Math.floor(Math.pow(rnd(),1.6)*L)+240;taps.push([d,(rnd()*2-1)*0.25*Math.exp(-6.9*d/L)])}const y=Float32Array.from(out);for(const[d,g]of taps)for(let i=d;i<out.length;i++)y[i]+=g*out[i-d];out.set(y)}
 // mic: high-pass ~120 Hz, gain, noise
 let px=0,py=0;const a=Math.exp(-2*Math.PI*120/SR);const g=o.gain??0.3;for(let i=0;i<out.length;i++){const x=out[i];py=a*(py+x-px);px=x;out[i]=py*g+(rnd()*2-1)*(o.noise??0.0015)}
 return out}
function run(buf,cb,o={}){const d=Det.create(SR,o);const hop=800;for(let end=4096;end<=buf.length;end+=hop){const fr=d.frame(buf,end,end/SR);cb(fr,d)}return d}

module.exports={SR,nm,scene,run,Det};
