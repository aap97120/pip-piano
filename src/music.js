// Music helpers: parsing, note names, staff drawing (SVG), synth.
const LET='CDEFGAB',SEMI=[0,2,4,5,7,9,11];
const DUR={w:4,h:2,q:1,e:.5,s:.25};
function pm(p){// 'C#4' -> {m,step,acc}
 const r=/^([A-G])([#b]?)(-?\d)$/.exec(p);if(!r)throw new Error('bad pitch '+p);const li=LET.indexOf(r[1]),o=+r[3];const acc=r[2]==='#'?1:r[2]==='b'?-1:0;return{m:12*(o+1)+SEMI[li]+acc,step:o*7+li,acc,name:r[1]+(r[2]==='#'?'♯':r[2]==='b'?'♭':''),p}}
const NN=['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];
const mName=m=>NN[m%12];
const mOct=m=>NN[m%12]+(Math.floor(m/12)-1);
function parseLine(str){const ev=[];let beat=0,bars=[0];for(const tok of str.trim().split(/\s+/)){if(!tok)continue;if(tok==='|'){bars.push(beat);continue}
 const r=/^(.*?)([whqes])(\.?)$/.exec(tok);if(!r)throw new Error('bad token '+tok);let d=DUR[r[2]]*(r[3]?1.5:1);
 if(r[1]==='r'){ev.push({beat,d,rest:true})}else{ev.push({beat,d,notes:r[1].split('+').map(pm)})}beat+=d}
 return{ev,len:beat,bars}}
function song(id){const s=SONGS.find(x=>x.id===id);if(!s)return null;const base=s.src?SONGS.find(x=>x.id===s.src):s;
 const rh=base.rh?parseLine(base.rh):null;const lhs=base.lh||base.lh2;const lh=lhs?parseLine(lhs):null;
 return{...s,rhP:rh,lhP:lh,len:Math.max(rh?rh.len:0,lh?lh.len:0),bars:(rh||lh).bars,lhOptional:!base.lh&&!!base.lh2,defHands:s.both?'both':base.rh?'R':'L'}}
// events filtered by hands: [{beat, notes:[{m,step,acc,hand,d}]}]
function events(S,hands){const map=new Map();const add=(P,h)=>{if(!P)return;for(const e of P.ev){if(e.rest)continue;const k=e.beat.toFixed(3);if(!map.has(k))map.set(k,{beat:e.beat,notes:[]});for(const n of e.notes)map.get(k).notes.push({...n,hand:h,d:e.d})}};
 if(hands!=='L')add(S.rhP,'R');if(hands!=='R'||!S.rhP)add(S.lhP,'L');return[...map.values()].sort((a,b)=>a.beat-b.beat)}
// ---------- staff drawing ----------
const G=12;// line gap px
const TOP={t:38,b:26};// step of top line (F5 / A3)
function stepY(step,clef,y0){return y0+(TOP[clef]-step)*G/2}
function staffLines(x1,x2,y0){let s='';for(let i=0;i<5;i++)s+=`<line x1="${x1}" x2="${x2}" y1="${y0+i*G}" y2="${y0+i*G}" class="sl"/>`;return s}
function clefSym(clef,x,y0){return clef==='t'?`<text x="${x}" y="${y0+3*G}" class="clef" font-size="${G*3.6}">𝄞</text>`:`<text x="${x}" y="${y0+G}" class="clef" font-size="${G*3.4}">𝄢</text>`}
function ledgers(step,clef,x,y0){let s='';const b=clef==='t'?30:18,t=TOP[clef];if(step<=b-2){for(let k=b-2;k>=step;k-=2)s+=`<line x1="${x-11}" x2="${x+11}" y1="${stepY(k,clef,y0)}" y2="${stepY(k,clef,y0)}" class="ll"/>`}
 if(step>=t+2){for(let k=t+2;k<=step;k+=2)s+=`<line x1="${x-11}" x2="${x+11}" y1="${stepY(k,clef,y0)}" y2="${stepY(k,clef,y0)}" class="ll"/>`}return s}
// one note or chord, returns svg; cls for colour; d=beats
function noteSvg(notes,d,clef,x,y0,cls='',label=false){let s='';const open=d>=2,stem=d<4,flag=d<1;const steps=notes.map(n=>n.step);const mid=clef==='t'?34:22;
 const avg=steps.reduce((a,b)=>a+b,0)/steps.length;const up=avg<mid;
 for(const n of notes){const y=stepY(n.step,clef,y0);s+=ledgers(n.step,clef,x,y0);
  if(n.acc)s+=`<text x="${x-20}" y="${y+5}" class="acc" font-size="${G*1.5}">${n.acc>0?'♯':'♭'}</text>`;
  s+=`<ellipse cx="${x}" cy="${y}" rx="${G*.62}" ry="${G*.45}" transform="rotate(-20 ${x} ${y})" class="nh ${open?'open':''}"/>`;
  if(d%1===.5||d===3||d===1.5)s+=`<circle cx="${x+G*1.05}" cy="${y-(n.step%2===0?G/2:0)}" r="2" class="dot"/>`;
  if(label)s+=`<text x="${x}" y="${(up?y+G*1.9:y-G*1.3)}" class="lbl" text-anchor="middle">${n.name}</text>`}
 if(stem){const ys=steps.map(st=>stepY(st,clef,y0));const lo=Math.max(...ys),hi=Math.min(...ys);const sx=up?x+G*.55:x-G*.55;const y1=up?lo:hi,y2=up?hi-G*3.3:lo+G*3.3;s+=`<line x1="${sx}" x2="${sx}" y1="${y1}" y2="${y2}" class="stem"/>`;
  if(flag)s+=up?`<path d="M${sx} ${y2} q ${G*.2} ${G*1.4} ${G*1.1} ${G*2.2}" class="flag"/>`:`<path d="M${sx} ${y2} q ${G*.2} ${-G*1.4} ${G*1.1} ${-G*2.2}" class="flag"/>`}
 return`<g class="n ${cls}">${s}</g>`}
function restSvg(d,x,y0){const m=y0+2*G;if(d>=4)return`<rect x="${x-G*.6}" y="${y0+G}" width="${G*1.2}" height="${G*.5}" class="rest"/>`;if(d>=2)return`<rect x="${x-G*.6}" y="${m-G*.5}" width="${G*1.2}" height="${G*.5}" class="rest"/>`+(d===3?`<circle cx="${x+G}" cy="${m-G*.3}" r="2" class="dot"/>`:'');
 if(d>=1)return`<path d="M${x-3} ${m-G*1.5} l6 7 l-6 6 l6 7 q-8 -3 -4 6" class="restp"/>`+(d===1.5?`<circle cx="${x+G}" cy="${m}" r="2" class="dot"/>`:'');return`<circle cx="${x-3}" cy="${m-G*.6}" r="3" class="rest"/><path d="M${x-3} ${m-G*.6} q6 2 7 -3 l-5 ${G*1.6}" class="restp"/>`}
// Lay out a whole song: returns {svg,w,h,xs:[x per event index], ex:Map beat->x}
function layoutSong(S,hands,label){const twoStaff=hands==='both'&&S.rhP&&S.lhP;const clefs=twoStaff?['t','b']:[hands==='L'||!S.rhP?'b':'t'];
 // x positions: proportional to beats with a minimum gap
 const beats=new Set([0]);for(const P of [S.rhP,S.lhP])if(P)for(const e of P.ev)beats.add(+e.beat.toFixed(3));for(const b of S.bars)beats.add(+b.toFixed(3));beats.add(+S.len.toFixed(3));
 const bl=[...beats].sort((a,b)=>a-b);const X=new Map();let x=110;const ppb=44;for(let i=0;i<bl.length;i++){X.set(bl[i].toFixed(3),x);if(i<bl.length-1){const gap=bl[i+1]-bl[i];x+=Math.max(34,gap*ppb)+(S.bars.some(b=>Math.abs(b-bl[i+1])<1e-6)?14:0)}}
 const W=x+60;const y0s=clefs.map((c,i)=>34+i*G*9);const H=y0s[y0s.length-1]+G*4+44;
 let s='';const xAt=b=>X.get((+b.toFixed(3)).toFixed(3));
 clefs.forEach((c,i)=>{const y0=y0s[i];s+=staffLines(16,W-20,y0)+clefSym(c,20,y0)+`<text x="74" y="${y0+G*1.85}" class="ts">${S.ts}</text><text x="74" y="${y0+G*3.85}" class="ts">4</text>`});
 if(twoStaff)s+=`<line x1="16" x2="16" y1="${y0s[0]}" y2="${y0s[1]+4*G}" class="bl"/>`;
 for(const b of S.bars.slice(1)){const bx=xAt(b)-16;s+=clefs.map((c,i)=>`<line x1="${bx}" x2="${bx}" y1="${y0s[i]}" y2="${y0s[i]+4*G}" class="bl"/>`).join('')}
 const end=xAt(S.len)+10;s+=clefs.map((c,i)=>`<line x1="${end}" x2="${end}" y1="${y0s[i]}" y2="${y0s[i]+4*G}" class="bl"/><line x1="${end+5}" x2="${end+5}" y1="${y0s[i]}" y2="${y0s[i]+4*G}" class="bl2"/>`).join('');
 const parts=twoStaff?[[S.rhP,'t',y0s[0],'R'],[S.lhP,'b',y0s[1],'L']]:[[clefs[0]==='t'?S.rhP:S.lhP,clefs[0],y0s[0],clefs[0]==='t'?'R':'L']];
 for(const[P,c,y0,h]of parts){if(!P)continue;for(const e of P.ev){const ex=xAt(e.beat);s+=e.rest?restSvg(e.d,ex,y0):`<g data-b="${e.beat.toFixed(3)}" data-h="${h}">${noteSvg(e.notes,e.d,c,ex,y0,'',label)}</g>`}}
 return{svg:s,w:W,h:H,xAt}}
function staffSnippet(notes,clef,w=260){// small static staff for lessons and the note reader
 const clefs=clef==='tb'?['t','b']:[clef];const y0s=clefs.map((c,i)=>30+i*G*9);const H=y0s[y0s.length-1]+G*4+40;let s='';
 clefs.forEach((c,i)=>{s+=staffLines(10,w-10,y0s[i])+clefSym(c,14,y0s[i])});
 const items=notes.map(p=>p.split('+').map(pm));const gap=(w-90)/Math.max(1,items.length);
 items.forEach((ns,k)=>{const x=80+gap*(k+.5);const c=clefs.length>1?(ns[0].step>=28?'t':'b'):clefs[0];s+=noteSvg(ns,1,c,x,y0s[clefs.indexOf(c)],'',false)});
 return`<svg viewBox="0 0 ${w} ${H}" class="snip">${s}</svg>`}
function rhythmSvg(pat,w=320,marks=null){// single-line rhythm; marks: array of 'ok'|'off'|'' per note
 const toks=pat.split(/\s+/);let tot=0;const items=toks.map(t=>{const r=/^(r?)([whqe])(\.?)$/.exec(t);const d=DUR[r[2]]*(r[3]?1.5:1);const o={rest:!!r[1],d,b:tot};tot+=d;return o});
 const y=50;let s=`<line x1="10" x2="${w-10}" y1="${y}" y2="${y}" class="sl"/>`;let ni=0;
 items.forEach(it=>{const x=30+(w-60)*(it.b/tot)+12;if(it.rest)s+=restSvg(it.d,x,y-2*G);else{const c=marks?marks[ni++]||'':'';s+=noteSvg([{step:33,acc:0,name:''}],it.d,'t',x,y-(38-33)*G/2,c)}});
 return{svg:`<svg viewBox="0 0 ${w} 100" class="snip rhy">${s}</svg>`,items,tot}}
// ---------- synth (soft piano-like) ----------
const AU={ctx:null,master:null};
function audio(){if(!AU.ctx){const C=window.AudioContext||window.webkitAudioContext;AU.ctx=new C();AU.master=AU.ctx.createGain();AU.master.gain.value=.5;AU.master.connect(AU.ctx.destination);
  const n=24,re=new Float32Array(n),im=new Float32Array(n);for(let h=1;h<n;h++)im[h]=Math.pow(.62,h-1)*(h%2?1:.7)/1;AU.wave=AU.ctx.createPeriodicWave(re,im)}
 if(AU.ctx.state!=='running')AU.ctx.resume();return AU.ctx}
function tone(m,when=0,dur=.8,vel=.6){const c=audio();const t=Math.max(c.currentTime,when||c.currentTime);const f=440*Math.pow(2,(m-69)/12);
 const o=c.createOscillator();o.setPeriodicWave(AU.wave);o.frequency.value=f;const o2=c.createOscillator();o2.type='sine';o2.frequency.value=f*2.003;
 const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.setValueAtTime(Math.min(12000,f*9),t);lp.frequency.exponentialRampToValueAtTime(Math.max(300,f*2),t+dur+.4);
 const g=c.createGain(),g2=c.createGain();g2.gain.value=.12;const v=vel*Math.min(1,320/f+.35)*.5;
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(v*.35,t+.35);g.gain.setTargetAtTime(v*.15,t+.35,dur*.6);g.gain.setTargetAtTime(0.0001,t+dur,.09);
 o.connect(lp);o2.connect(g2).connect(lp);lp.connect(g).connect(AU.master);o.start(t);o2.start(t);o.stop(t+dur+.6);o2.stop(t+dur+.6)}
function click(when,hi){const c=audio();const t=when||c.currentTime;const o=c.createOscillator();o.type='square';o.frequency.value=hi?1760:1180;const g=c.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(hi?.25:.15,t+.002);g.gain.exponentialRampToValueAtTime(.0001,t+.05);o.connect(g).connect(AU.master);o.start(t);o.stop(t+.06)}
function chime(ok){const c=audio();const t=c.currentTime;(ok?[76,79,84]:[64,60]).forEach((m,i)=>tone(m,t+i*.09,.25,.35))}
