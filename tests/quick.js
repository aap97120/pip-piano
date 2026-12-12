const {SR,nm,scene,Det}=require('./testlib.js');const Judge=require('./judge.js');
const jo=JSON.parse(process.argv[2]||'{}'),dopt=JSON.parse(process.argv[3]||'{}');
function wm(buf,events){const d=Det.create(SR,dopt);const j=Judge.create(d,jo);let i=0;j.expect(events[0],0);for(let end=4096;end<=buf.length&&i<events.length;end+=800){const fr=d.frame(buf,end,end/SR);const r=j.step(fr);if(r.hit){i++;if(i<events.length)j.expect(events[i],fr.time)}}return i}
let tot=0,ok=0;const chords=[[60,64,67],[53,57,60],[55,59,62],[48,64,67],[57,60,64]];
for(const o of [{},{rev:.9,noise:.001},{rev:1.4,noise:.0006,gain:.1}])for(const seed of [11,22])for(const ch of chords){tot++;ok+=wm(scene(ch.map(m=>({t:.4,m,d:1.2,v:.6})),2,{...o,seed}),[ch])}
const ode=[64,64,65,67,67,65,64,62,60,60,62,64,64,62,62];let o2=0;for(const o of [{},{rev:.9,noise:.001}]){o2+=wm(scene(ode.map((m,k)=>({t:.4+k*.5,m,d:.48})),9,{...o,seed:11}),ode.map(m=>[m]))}
console.log('chords',ok+'/'+tot,'ode',o2+'/30')
