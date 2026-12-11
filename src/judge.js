// Wait-mode judge: decides when the expected notes have been played, and spots wrong notes.
const Judge=(()=>{function create(d,o={}){let hist={},E=[],t0=0,armed=false,onT=-1,seen=new Set(),cnt={},wc={},preFr=null,prevFr=null,wrongDone=false,anyWrong=false;
 const settle=o.settle??0.055;
 const lv=(fr,m)=>fr?d.noteDb(fr,m).lv:-200;
 function expect(notes,time){E=notes.slice();hist={};t0=time;armed=false;seen=new Set();cnt={}}
 // returns {hit:true,t} when all expected notes were played, {wrong:[notes]} for a fresh wrong note
 function step(fr){let out={};
  // backup onset: an expected note's own level jumps (catches soft repeats the broadband detector misses)
  let rose=false;if(!armed||fr.time-onT>0.15){for(const m of E){const h=(hist[m]=hist[m]||[]);const v=lv(fr,m);h.push(v);if(h.length>10)h.shift();const mn=Math.min(...h.slice(0,-1));if(h.length>3&&v-mn>7&&v>fr.floor+15)rose=true}}
  if(rose&&!fr.onset&&fr.time-0.03>t0+0.02&&!(armed&&fr.time-onT<0.15)){fr={...fr,onset:true,onsetT:fr.time-0.03}}
  if(fr.onset&&fr.onsetT>t0+0.02){armed=true;onT=fr.onsetT;seen=new Set();cnt={};wc={};preFr=prevFr;wrongDone=false;anyWrong=false}
  const age=fr.time-onT;
  if(armed&&age<0.8&&age>=settle){
   const pcs=E.map(m=>m%12);
   const w=d.sounding(fr,-12).filter(s=>!pcs.includes(s%12)&&(lv(preFr,s)<fr.floor+12||lv(fr,s)-lv(preFr,s)>6));
   if(w.length)anyWrong=true;
   for(const m of E){let ok=false;for(const c of (E.length>1?[m]:[m,m-12,m+12])){if(d.present(fr,c,E)&&d.noteDb(fr,c)[c<48?'rel2':'rel']>(E.length>1?-20:-16)){const p=lv(preFr,c);if(p<fr.floor+12||lv(fr,c)-p>3||!anyWrong)ok=true}}cnt[m]=(cnt[m]||0)+(ok?1:0);if(cnt[m]>=2)seen.add(m)}
   if(E.length&&E.every(m=>seen.has(m))){armed=false;out.hit=true;out.t=onT}
   else if(!wrongDone&&age<0.45){const nw={};for(const s of w)nw[s]=(wc[s]||0)+1;wc=nw;const firm=E.some(m=>cnt[m]>0)?[]:w.filter(s=>wc[s]>=3);if(firm.length){wrongDone=true;out.wrong=firm}}}
  prevFr=fr;return out}
 return{expect,step,get onT(){return onT}}}return{create}})();
if(typeof module!=='undefined')module.exports=Judge;
