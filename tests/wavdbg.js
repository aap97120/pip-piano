const fs=require('fs');const {SR,run,Det}=require('./testlib');const Judge=require('./judge.js');
const w=fs.readFileSync(process.argv[2]);const n=(w.length-44)/2;const s16=new Int16Array(n);for(let i=0;i<n;i++)s16[i]=w.readInt16LE(44+2*i);
const buf=new Float32Array(n);for(let i=0;i<n;i++)buf[i]=s16[i]/32768;
const mary=[64,62,60,62,64,64,64,62,62,62,64,67,67];let i=0,j=null;
run(buf,(fr,d)=>{if(!j){j=Judge.create(d,JSON.parse(process.argv[3]||'{}'));j.expect([mary[0]],fr.time)}const r=j.step(fr);if(r.wrong)console.log('WRONG',r.wrong,fr.time.toFixed(2),JSON.stringify(fr.peaks.slice(0,6).map(p=>[+p.f.toFixed(1),+p.db.toFixed(0)])));if(r.hit){console.log('HIT',mary[i],fr.time.toFixed(2),JSON.stringify(fr.peaks.slice(0,6).map(p=>[+p.f.toFixed(1),+p.db.toFixed(0)])),'floor',fr.floor.toFixed(0));i++;j.expect([mary[i]],fr.time)}},{});
