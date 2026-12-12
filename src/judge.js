// Wait-mode judge: decides when the expected notes have been played, and spots wrong notes.
const Judge=(()=>{const LOWN=52;function create(d,o={}){let lastE=[],cs={},hist={},E=[],t0=0,armed=false,onT=-1,seen=new Set(),cnt={},wc={},preFr=null,prevFr=null,wrongDone=false,anyWrong=false;
 const settle=o.settle??0.055,NEED=o.need??3;
 const lv=(fr,m)=>fr?d.noteDb(fr,m).lv:-200;
 // voices put new energy an octave or a twelfth below the note; a piano key does not
 function subNew(fr,c){if(E.length>1)return false;const v=d.noteDb(fr,c);for(const k of [12,19,24]){const s=c-k;if(s<28||E.some(x=>(x-s)%12===0))continue;const a=d.noteDb(fr,s);if(a.c!==null&&Math.abs(a.c)<30&&a.h1>v.h1-20&&a.h1-lv(preFr,s)>6)return true}return false}
 function expect(notes,time){lastE=E;E=notes.slice();hist={};t0=time;armed=false;seen=new Set();cnt={}}
 // returns {hit:true,t} when all expected notes were played, {wrong:[notes]} for a fresh wrong note
 function step(fr){let out={};
  // backup onset: an expected note's own level jumps (catches soft repeats the broadband detector misses)
  let rose=false;if(!armed||fr.time-onT>0.15){for(const m of E){const h=(hist[m]=hist[m]||[]);const v=lv(fr,m);h.push(v);if(h.length>10)h.shift();const mn=Math.min(...h.slice(0,-1));if(h.length>3&&v-mn>7&&v>fr.floor+15)rose=true}}
  if(rose&&!fr.onset&&fr.time-0.03>t0+0.02&&!(armed&&fr.time-onT<0.15)){fr={...fr,onset:true,onsetT:fr.time-0.03}}
  if(fr.onset&&fr.onsetT>t0+0.02){armed=true;onT=fr.onsetT;seen=new Set();cnt={};cs={};wc={};preFr=prevFr;wrongDone=false;anyWrong=false}
  const age=fr.time-onT;
  if(armed&&age<0.8&&age>=settle){
   const pcs=E.map(m=>m%12);
   const w=d.sounding(fr,-12).filter(s=>{const v=d.noteDb(fr,s);return !pcs.includes(s%12)&&Math.abs(v.c??99)<=(o.wtol??25)&&(s<LOWN?Math.max(v.h1,v.h2??-200):v.h1)>fr.floor+(o.wfl??22)}).filter(s=>(lv(preFr,s)<fr.floor+12||lv(fr,s)-lv(preFr,s)>6));
   if(w.length)anyWrong=true;
   for(const m of E){let ok=false;for(const c of (E.length>1?[m]:[m,m-12,m+12])){if(d.present(fr,c,E)&&!subNew(fr,c)&&Math.abs(d.noteDb(fr,c).c??99)<=(E.length>1?(o.tolChord??30):(o.tol??20))&&d.noteDb(fr,c)[c<LOWN?'rel2':'rel']>(E.length>1?-20:-16)){const p=lv(preFr,c);if(p<fr.floor+12||lv(fr,c)-p>3||(!anyWrong&&lastE.includes(m))){ok=true;const cc=d.noteDb(fr,c).c;if(cc!==null)(cs[m]=cs[m]||[]).push(cc)}}}cnt[m]=(cnt[m]||0)+(ok?1:0);
    // a real piano note holds a steady pitch; voices glide and wobble
    const cl=(cs[m]||[]).slice(-NEED);const steady=cl.length>=NEED&&Math.max(...cl)-Math.min(...cl)<=(o.wobble??99);if(cnt[m]>=NEED&&steady)seen.add(m)}
   if(E.length&&E.every(m=>seen.has(m))){armed=false;out.hit=true;out.t=onT}
   else if(!wrongDone&&age<0.45){const nw={};for(const s of w)nw[s]=(wc[s]||0)+1;wc=nw;const firm=E.some(m=>cnt[m]>0)?[]:w.filter(s=>wc[s]>=3);if(firm.length){wrongDone=true;out.wrong=firm}}}
  prevFr=fr;return out}
 return{expect,step,get onT(){return onT}}}return{create}})();
if(typeof module!=='undefined')module.exports=Judge;
