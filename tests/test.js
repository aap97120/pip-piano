const {SR,nm,scene,run,Det}=require("./testlib.js");
let pass=0,fail=0;const report=[];function ok(name,c,info=''){c?pass++:fail++;report.push((c?'PASS ':'FAIL ')+name+(info?'  '+info:''))}
const scenes0=[{name:'clean',o:{}},{name:'room',o:{rev:0.9,noise:0.001}},{name:'soft playing, live room',o:{rev:1.4,noise:0.0006,gain:0.1}},{name:'piano 35c flat',o:{rev:0.8,cents:-35}}];
const scenes=[];for(const sc of scenes0)for(const seed of [11,22,33])scenes.push({name:sc.name+" #"+seed,o:{...sc.o,seed}});
const Judge=require('./judge.js');
function waitMode(buf,events,o={}){const d=Det.create(SR,o);const j=Judge.create(d);let i=0,res=[],wrong=0;j.expect(events[0],0);
 for(let end=4096;end<=buf.length&&i<events.length;end+=800){const fr=d.frame(buf,end,end/SR);const r=j.step(fr);if(r.wrong)wrong++;if(r.hit){res.push({i,t:r.t});i++;if(i<events.length)j.expect(events[i],fr.time)}}
 return{res,wrong,done:i}}
const C4=60;
// 1. single notes C3..C6 every semitone (each alone), 'best' pitch & present
for(const sc of scenes){let good=0,tot=0,bad=[];for(let m=48;m<=84;m++){const buf=scene([{t:0.3,m,d:1}],1.4,sc.o);let hits=0,fr0=0,wrongBest=0,run3={};run(buf,(fr,d)=>{if(fr.time>0.36&&fr.time<0.66){fr0++;const so=d.sounding(fr,-12).filter(x=>x%12!==m%12);const nr={};for(const x of so)nr[x]=(run3[x]||0)+1;run3=nr;if(d.present(fr,m,[m]))hits++;if(so.some(x=>nr[x]>=3))wrongBest++}},{cents:sc.o.cents||0});tot++;if(hits>fr0*.6&&wrongBest<fr0*.2)good++;else bad.push(nm(m)+'('+hits+'/'+fr0+',wb'+wrongBest+')')}
 ok('single notes C3-C6 '+sc.name,good>=tot-1,good+'/'+tot+' '+bad.join(' '))}
// 2. false positives: neighbours not present when one note plays
for(const sc of scenes){let fp=0,checks=0,ex=[];for(let m=55;m<=79;m+=2){const buf=scene([{t:0.3,m,d:1}],1.3,sc.o);run(buf,(fr,d)=>{if(fr.time>0.36&&fr.time<1.1){for(const k of [m-2,m-1,m+1,m+2,m+3,m+4,m+5,m+7,m+19]){checks++;if(d.present(fr,k,[k])){fp++;ex.push(nm(m)+'>'+nm(k))}}}},{cents:sc.o.cents||0})}
 ok('no phantom notes '+sc.name,fp/checks<0.02,`${fp}/${checks} ${[...new Set(ex)].slice(0,8).join(' ')}`)}
// 3. melody in wait mode (legato, Ode to Joy opening) incl repeated notes
const ode=[64,64,65,67,67,65,64,62,60,60,62,64,64,62,62];
for(const sc of scenes){const notes=ode.map((m,k)=>({t:0.4+k*0.5,m,d:0.48}));const buf=scene(notes,0.4+ode.length*0.5+1,sc.o);const r=waitMode(buf,ode.map(m=>[m]),{cents:sc.o.cents||0});
 const terr=r.res.map((x,k)=>Math.abs(x.t-notes[k].t));ok('Ode to Joy wait mode '+sc.name,r.done===ode.length&&r.wrong===0,`${r.done}/${ode.length} wrong=${r.wrong} onset lag avg ${(terr.reduce((a,b)=>a+b,0)/Math.max(1,terr.length)*1000|0)}ms`)}
// 4. fast repeated notes (eighths at 100 bpm)
for(const sc of scenes){const seq=[67,67,67,67,69,69,67];const notes=seq.map((m,k)=>({t:0.4+k*0.3,m,d:0.28}));const buf=scene(notes,3.5,sc.o);const r=waitMode(buf,seq.map(m=>[m]),{cents:sc.o.cents||0});ok('fast repeats '+sc.name,r.done===seq.length,`${r.done}/${seq.length}`)}
// 5. wrong notes are not accepted, and are flagged
for(const sc of scenes){const exp=[64],plays=[65,62,67,60];let acc=0,flag=0;for(const p of plays){const buf=scene([{t:0.4,m:p,d:1}],1.6,sc.o);const r=waitMode(buf,[exp],{cents:sc.o.cents||0});acc+=r.done;flag+=r.wrong}
 ok('wrong notes rejected '+sc.name,acc===0,`accepted ${acc}/4, flagged ${flag}/4`)}
// 6. chords
const chords={'C (C4 E4 G4)':[60,64,67],'F (F3 A3 C4)':[53,57,60],'G (G3 B3 D4)':[55,59,62],'C/E dyad (C4 E4)':[60,64],'LH C3 + RH E4 G4':[48,64,67],'Am (A3 C4 E4)':[57,60,64]};
for(const sc of scenes){for(const [cn,ch] of Object.entries(chords)){const buf=scene(ch.map(m=>({t:0.4,m,d:1.2,v:.6})),2,sc.o);const r=waitMode(buf,[ch],{cents:sc.o.cents||0});ok('chord '+cn+' '+sc.name,r.done===1)}}
// 7. chords with one wrong/missing note must NOT pass
const wrongCh=[{exp:[60,64,67],play:[60,64]},{exp:[60,64,67],play:[60,65,67]},{exp:[55,59,62],play:[55,60,62]},{exp:[53,57,60],play:[53,58,60]},{exp:[60,64,67],play:[60,63,67]}];
for(const sc of scenes){let passed=0;for(const w of wrongCh){const buf=scene(w.play.map(m=>({t:0.4,m,d:1.2,v:.6})),2,sc.o);const r=waitMode(buf,[w.exp],{cents:sc.o.cents||0});passed+=r.done}ok('wrong chords rejected '+sc.name,passed===0,`${passed}/${wrongCh.length} wrongly accepted`)}
// 8. hands together melody + bass (two-note at a time)
for(const sc of scenes){const ev=[[48,64],[64],[55,67],[67],[53,65],[64],[48,60]];const notes=[];ev.forEach((e,k)=>e.forEach(m=>notes.push({t:0.4+k*0.6,m,d:m<60?1.1:0.55,v:.6})));const buf=scene(notes,5.5,sc.o);const r=waitMode(buf,ev,{cents:sc.o.cents||0});ok('hands together '+sc.name,r.done===ev.length,`${r.done}/${ev.length}`)}
// 9. calibration: median fundamental offset of middle C
for(const cents of [0,-35,22]){for(const sc of scenes.slice(0,3)){const buf=scene([{t:0.2,m:60,d:1.5}],1.6,{...sc.o,cents});const cs=[];run(buf,(fr,d)=>{if(fr.time>0.35){const t=d.tune(fr,60);if(t)cs.push(t.c)}});cs.sort((a,b)=>a-b);const c=cs[cs.length>>1];ok('tuning check '+cents+'c '+sc.name,Math.abs(c-cents)<8,`measured ${c&&c.toFixed(1)}c`)}}
console.log(report.join('\n'));console.log(`\n${pass} passed, ${fail} failed`);
