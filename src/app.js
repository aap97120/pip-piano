// ================= Pip's Piano app =================
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const dkey=(d=new Date())=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const pick=a=>a[Math.floor(Math.random()*a.length)];
const fox=(w=58)=>`<svg viewBox="0 0 120 120" width="${w}" height="${w}" aria-hidden="true"><use href="#foxsym"/></svg>`;
const WORLD_NAMES=['Middle C Meadow','Treble Treetops','Bass Burrow','Two-Hand Harbour','Chord Castle','Maestro Mountain'];
const RANKS=['Key Cub','Note Spotter','Tune Tracker','Melody Fox','Chord Champion','Rhythm Ranger','Piano Hero','Grand Maestro'];
// ---------- store (this iPad only) ----------
const KEY='pipPiano.v1';
const D0={name:'',start:1,goal:10,days:{},stars:{},best:{},xp:0,notes:0,badges:{},missions:{},reward:{text:'',target:0,kind:'stars',from:''},input:'mic',lat:0,letters:true,view:'sheet',unlockAll:false,cal:{cents:0,gate:-72,at:0,chords:null},seen:false,songsDone:0,hist:{}};
const JO=()=>S.cal.at?{}:{tol:35,tolChord:40};
let S=(()=>{try{const s=JSON.parse(localStorage.getItem(KEY)||'null');return s?{...D0,...s,cal:{...D0.cal,...(s.cal||{})},reward:{...D0.reward,...(s.reward||{})}}:{...D0}}catch(e){return{...D0}}})();
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}scheduleBackup()}
function logHist(key,o){const h=(S.hist[key]=S.hist[key]||[]);h.push({t:Date.now(),...o});if(h.length>80)h.splice(0,h.length-80)}
function spark(h,w=150,ht=40){if(!h||!h.length)return'';const n=h.length;const X=i=>n<2?w/2:6+i*(w-12)/(n-1),Y=p=>ht-5-(p/100)*(ht-10);
 const pts=h.map((r,i)=>`${X(i).toFixed(1)},${Y(r.p).toFixed(1)}`).join(' ');return`<svg viewBox="0 0 ${w} ${ht}" width="${w}" height="${ht}" class="spark" aria-label="Scores over time"><line x1="0" x2="${w}" y1="${Y(80)}" y2="${Y(80)}" stroke="currentColor" stroke-opacity=".15" stroke-dasharray="3 3"/><polyline points="${pts}" fill="none" stroke="var(--fox)" stroke-width="2"/>${h.map((r,i)=>`<circle cx="${X(i)}" cy="${Y(r.p)}" r="3" fill="${r.m==='play'?'var(--lh)':'var(--fox)'}"/>`).join('')}</svg>`}
function histStats(h){if(!h||!h.length)return null;const best=Math.max(...h.map(r=>r.p));const first=h[0].p,last=h[h.length-1].p;const recent=Math.max(...h.slice(-3).map(r=>r.p));return{best,first,last,n:h.length,gain:recent-first,lastT:h[h.length-1].t}}
// ---------- automatic backup to a private GitHub repo ----------
const SYNC_KEY='pipPiano.sync';
let SY=(()=>{try{return JSON.parse(localStorage.getItem(SYNC_KEY)||'{}')}catch(e){return{}}})();
function sySave(){try{localStorage.setItem(SYNC_KEY,JSON.stringify(SY))}catch(e){}}
const b64e=x=>btoa(unescape(encodeURIComponent(x))),b64d=x=>decodeURIComponent(escape(atob(x.replace(/\s/g,''))));
function gh(path,opt={}){return fetch('https://api.github.com/repos/'+SY.repo+path,{...opt,cache:'no-store',headers:{Authorization:'Bearer '+SY.token,Accept:'application/vnd.github+json',...(opt.body?{'Content-Type':'application/json'}:{})}})}
async function cloudGet(){const r=await gh('/contents/progress.json');if(r.status===404){SY.sha='';return null}if(!r.ok)throw new Error('GitHub said '+r.status);const j=await r.json();SY.sha=j.sha;return JSON.parse(b64d(j.content))}
let syncBusy=false,syncTimer=0;
function scheduleBackup(){if(!SY.token||!SY.ready)return;clearTimeout(syncTimer);syncTimer=setTimeout(backupNow,20000)}
async function backupNow(keep){if(!SY.token||!SY.ready||syncBusy)return;syncBusy=true;clearTimeout(syncTimer);
 try{const put=()=>gh('/contents/progress.json',{method:'PUT',keepalive:!!keep,body:JSON.stringify({message:'Progress backup',content:b64e(JSON.stringify({...S,savedAt:Date.now()})),...(SY.sha?{sha:SY.sha}:{})})});
  let r=await put();if(r.status===409||r.status===422){await cloudGet();r=await put()}if(!r.ok)throw new Error(r.status===401?'The access key was refused (expired or wrong?)':r.status===403||r.status===404?'The key cannot write to that repo':'GitHub said '+r.status);
  const j=await r.json();SY.sha=j.content.sha;SY.last=Date.now();SY.err=''}catch(e){SY.err=String(e.message||e)}sySave();syncBusy=false}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&SY.ready&&SY.token)backupNow(true)});
// ---------- XP, levels, stars ----------
function lvlInfo(){let l=1,need=100,x=S.xp;while(x>=need){x-=need;l++;need=100+40*(l-1)}return{l,into:x,need,rank:RANKS[Math.min(RANKS.length-1,Math.floor((l-1)/2))]}}
let toastQ=[];
function addXP(n,why){if(n<=0)return;const before=lvlInfo().l;S.xp+=n;save();const after=lvlInfo().l;if(after>before)toast(`Level up! You are now level ${after}: ${lvlInfo().rank}`,'⭐')}
const starKey=(k,id)=>k+':'+id;
const stars=(k,id)=>S.stars[starKey(k,id)]||0;
function setStars(k,id,n){const key=starKey(k,id),old=S.stars[key]||0;if(n>old){S.stars[key]=n;addXP(25*(n-old));save();return n-old}return 0}
const totalStars=()=>Object.values(S.stars).reduce((a,b)=>a+b,0);
const starStr=n=>`<span class="stars">${[1,2,3].map(i=>i<=n?'★':'<span class="off">★</span>').join('')}</span>`;
// ---------- practice time ----------
let activity={on:false,last:0};
function touch(){activity.last=Date.now()}
const todaySec=()=>S.days[dkey()]||0;
setInterval(()=>{if(!activity.on||document.hidden||Date.now()-activity.last>45000)return;const k=dkey();S.days[k]=(S.days[k]||0)+1;if(S.days[k]%60===0){addXP(3);checkAll()}if(S.days[k]%10===0)save()},1000);
function streak(){// days in a row with 5+ minutes; one rest day per week is forgiven
 let n=0,rests=0,d=new Date();if((S.days[dkey(d)]||0)<300)d.setDate(d.getDate()-1);
 for(let i=0;i<400;i++){const s=S.days[dkey(d)]||0;if(s>=300){n++;}else{rests++;if(rests>Math.floor(i/7)+1||rests>1&&i<7)break}d.setDate(d.getDate()-1)}return n}
// ---------- daily missions ----------
function seeded(str){let h=2166136261;for(const c of str)h=Math.imul(h^c.charCodeAt(0),16777619);return()=>{h=Math.imul(h^(h>>>15),2246822507);h=Math.imul(h^(h>>>13),3266489909);return((h^=h>>>16)>>>0)/4294967296}}
function unlockedWorld(n){if(S.unlockAll||n<=S.start)return true;const prev=LEVELS[n-2];return prev.steps.every(s=>stars(s.k,s.id)>0)}
function nextStep(){const order=LEVELS.filter(L=>L.n>=S.start).concat(LEVELS.filter(L=>L.n<S.start));for(const L of order){if(!unlockedWorld(L.n))continue;for(const s of L.steps)if(!stars(s.k,s.id))return{L,s}}return null}
function missions(){const k=dkey();if(!S.missions[k]){const r=seeded(k);const ns=nextStep();
  const songs=SONGS.filter(s=>unlockedWorld(s.lv)&&stars('song',s.id)<3);const sg=ns&&ns.s.k==='song'?ns.s.id:(songs.length?songs[Math.floor(r()*songs.length)].id:'ode');
  const third=r()<.5?{k:'reader',id:Object.keys(READERS).filter(id=>LEVELS.some(L=>unlockedWorld(L.n)&&L.steps.some(s=>s.id===id)))}:{k:'rhythm',id:Object.keys(RHYTHMS).filter(id=>LEVELS.some(L=>unlockedWorld(L.n)&&L.steps.some(s=>s.id===id)))};
  const tid=third.id.length?third.id[Math.floor(r()*third.id.length)]:(third.k==='reader'?'r-t1':'y1');
  S.missions[k]={list:[{k:'time'},{k:'song',id:sg},{k:third.k,id:tid}],done:[false,false,false],chest:false};save()}
 return S.missions[k]}
function missionText(m){if(m.k==='time')return[`Practise for ${S.goal} minutes`,`${Math.floor(todaySec()/60)} of ${S.goal} minutes`];
 if(m.k==='song'){const s=SONGS.find(x=>x.id===m.id);return[`Earn 2 stars on ${s.t}`,`Best: ${stars('song',m.id)} ★`]}
 if(m.k==='reader')return[`Note Reader: ${READERS[m.id].t}`,'Get 9 or more right'];return[`Rhythm: ${RHYTHMS[m.id].t}`,'Earn a star']}
function markMission(kind,id,val){const M=missions();M.list.forEach((m,i)=>{if(M.done[i])return;let ok=false;if(m.k==='time')ok=todaySec()>=S.goal*60;else if(m.k===kind&&m.id===id)ok=kind==='song'?val>=2:kind==='reader'?val>=9:val>=1;if(ok){M.done[i]=true;addXP(30);toast('Mission complete!','✅')}});
 if(M.done.every(Boolean)&&!M.chest){M.chest=true;addXP(100);toast('All 3 missions done! Treasure chest: +100 XP','🎁')}save()}
// ---------- badges ----------
const BADGES=[
 ['first-song','First tune','Finish any song',()=>S.songsDone>=1],
 ['three-star','Triple star','Get 3 stars on a song',()=>Object.entries(S.stars).some(([k,v])=>k.startsWith('song:')&&v>=3)],
 ['notes100','100 notes','Play 100 right notes',()=>S.notes>=100],
 ['notes1000','1,000 notes','Play 1,000 right notes',()=>S.notes>=1000],
 ['ten-min','Ten minute fox','Practise 10 minutes in one day',()=>Object.values(S.days).some(s=>s>=600)],
 ['streak3','On a roll','Practise 3 days in a row',()=>streak()>=3],
 ['streak7','Week of keys','Practise 7 days in a row',()=>streak()>=7],
 ['both','Two hands','Finish a both-hands song',()=>['mary-ht','ode-ht','twinkle-ht'].some(i=>stars('song',i)>0)],
 ['chords','Chord champ','3 stars on Chord Parade',()=>stars('song','chord-parade')>=3],
 ['reader','Eagle eyes','Perfect Note Reader round',()=>!!S.badges._perfectReader],
 ['rhythm','Rhythm ace','3 stars in a rhythm game',()=>Object.entries(S.stars).some(([k,v])=>k.startsWith('rhythm:')&&v>=3)],
 ['tempo','Full speed','3 stars in Play-along at 100%',()=>!!S.badges._fullSpeed],
 ['clean','Clean run','A whole song with no wrong notes',()=>!!S.badges._clean],
 ['chest','Treasure hunter','Open a treasure chest',()=>Object.values(S.missions).some(m=>m.chest)],
 ['w3','Burrow explorer','Unlock Bass Burrow',()=>unlockedWorld(3)&&S.start<3],
 ['w6','Mountain climber','Unlock Maestro Mountain',()=>unlockedWorld(6)&&S.start<6],
];
function checkAll(){for(const[id,t,,f]of BADGES){if(!S.badges[id]&&f()){S.badges[id]=Date.now();addXP(50);toast(`New badge: ${t}`,'🏅')}}markMission('time');save()}
// ---------- toast ----------
function toast(msg,ic=''){const t=document.createElement('div');t.className='toast';t.innerHTML=`<span>${ic}</span>${esc(msg)}`;Object.assign(t.style,{position:'fixed',left:'50%',top:(14+58*document.querySelectorAll('.toast').length)+'px',transform:'translateX(-50%)',background:'#1c2b78',color:'#fff',padding:'12px 18px',borderRadius:'16px',fontWeight:'800',zIndex:50,boxShadow:'0 6px 20px rgba(0,0,0,.25)',display:'flex',gap:'8px',maxWidth:'90vw'});
 document.body.appendChild(t);setTimeout(()=>t.remove(),2600)}
// ---------- microphone ----------
const Mic={ok:false,err:'',det:null,an:null,buf:null,fns:new Set(),mute:0,running:false,
 supported(){return!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia)},
 async start(){if(this.ok)return true;if(!this.supported()){this.err='nosupport';return false}
  try{const c=audio();const st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}});
   const src=c.createMediaStreamSource(st);this.an=c.createAnalyser();this.an.fftSize=4096;this.an.smoothingTimeConstant=0;src.connect(this.an);this.buf=new Float32Array(4096);
   this.det=Det.create(c.sampleRate,{cents:S.cal.cents,gate:S.cal.gate});this.ok=true;this.loop();return true}
  catch(e){this.err=e&&e.name==='NotAllowedError'?'denied':'blocked';return false}},
 reset(){if(this.det)this.det=Det.create(AU.ctx.sampleRate,{cents:S.cal.cents,gate:S.cal.gate})},
 loop(){if(this.running)return;this.running=true;const tick=()=>{if(this.fns.size&&this.ok){this.an.getFloatTimeDomainData(this.buf);const t=AU.ctx.currentTime-0.03-(S.lat||0)/1000;const fr=this.det.frame(this.buf,4096,t);
   const lv=$('#lvl');if(lv){lv.hidden=false;lv.firstChild.style.width=Math.max(0,Math.min(100,(fr.rms+70)*2.2))+'%'}
   if(fr.onset&&AU.ctx.currentTime>this.mute)touch();if(AU.ctx.currentTime>this.mute)for(const f of this.fns)f(fr)}requestAnimationFrame(tick)};requestAnimationFrame(tick)}};
const useMic=()=>S.input==='mic'&&Mic.supported();
function micProblem(){if(!Mic.supported())return'This copy of the app cannot use the microphone (it needs the website version). Tap the keys on screen instead.';if(Mic.err==='denied')return'The microphone is switched off for this site. In Safari, tap "aA" in the address bar, then Website Settings, then Microphone: Allow. Or tap the keys on screen.';if(Mic.err)return'The microphone could not start. Tap the keys on screen instead.';return''}
// ---------- router ----------
let cleanup=[];
function go(view,arg,extra){for(const f of cleanup)try{f()}catch(e){}cleanup=[];activity.on=false;Mic.fns.clear();const lv=$('#lvl');if(lv)lv.hidden=true;window.scrollTo(0,0);
 const v=$('#view');({home:vHome,worlds:vWorlds,songs:vSongs,play:vPlay,reader:vReader,rhythm:vRhythm,learn:vLearn,progress:vProgress,grown:vGrown,check:vCheck,welcome:vWelcome})[view](v,arg,extra)}
const back=(to='home',label='Back')=>`<button class="chip" data-go="${to}">‹ ${label}</button>`;
function bind(v){v.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go,b.dataset.arg,b.dataset.ex))}
function stepIcon(k){return{song:'♫',learn:'💡',reader:'𝅘𝅥',rhythm:'𝅘𝅥𝅮'}[k]||'♪'}
function stepTitle(s){if(s.k==='song')return SONGS.find(x=>x.id===s.id).t;if(s.k==='reader')return'Note Reader: '+READERS[s.id].t;if(s.k==='rhythm')return'Rhythm: '+RHYTHMS[s.id].t;return s.t}
function openStep(s,ret='worlds'){go(s.k==='song'?'play':s.k,s.id,ret)}
// ---------- HOME ----------
function vHome(v){if(!S.seen)return go('welcome');activity.on=false;const L=lvlInfo(),M=missions(),ns=nextStep(),st=streak(),mins=Math.floor(todaySec()/60);
 const prob=useMic()?'':micProblem();
 let rw='';if(S.reward.text&&S.reward.target){const p=rewardProgress();rw=`<div class="card" style="margin-top:12px;display:flex;gap:14px;align-items:center"><span style="font-size:34px">🎁</span><div style="flex:1"><b>${esc(S.reward.text)}</b><div class="small muted">${p.have} of ${S.reward.target} ${S.reward.kind==='stars'?'stars':'minutes'} ${S.reward.kind==='stars'?'since it was set':'this week'}</div><div class="meter" style="width:100%;height:14px;margin-top:6px"><i style="width:${Math.min(100,p.have/S.reward.target*100)}%;background:var(--fox)"></i></div></div></div>`}
 v.innerHTML=`<section class="hero"><div style="position:relative"><h1>Hi ${esc(S.name||'pianist')}!</h1><p><b>Level ${L.l} · ${L.rank}</b></p>
 <div class="meter" style="width:min(320px,100%);height:14px;margin-top:8px;background:rgba(255,255,255,.2)"><i style="width:${L.into/L.need*100}%;background:var(--sun)"></i></div><p class="small" style="opacity:.85;margin-top:4px">${L.need-L.into} XP to level ${L.l+1}</p>
 <div class="stats"><div class="stat"><b>${st} 🔥</b>day streak</div><div class="stat"><b>${mins}/${S.goal}</b>minutes today</div><div class="stat"><b>${totalStars()} ★</b>stars</div></div></div>${fox(150).replace('width="150" height="150"','class="fox"')}
 <div class="keysdeco">${[1,2,4,5,6,8,9,11,12,13].map(i=>`<i style="left:${i*32-9}px"></i>`).join('')}</div></section>
 ${prob?`<div class="banner">${esc(prob)}</div>`:''}${useMic()&&!S.cal.at?`<div class="banner">First time? <button class="chip" data-go="check">Do the 1 minute sound check</button> so Pip can hear your piano properly.</div>`:''}
 ${ns?`<button class="btn primary block" id="cont" style="margin-top:14px;min-height:64px;font-size:20px">▶ ${ns.s.k==='learn'?'Learn':'Play'}: ${esc(stepTitle(ns.s))}<span class="small" style="opacity:.85"> · ${WORLD_NAMES[ns.L.n-1]}</span></button>`:''}
 ${rw}
 <h2>Today's missions ${M.chest?'🎁':''}</h2><div class="list">${M.list.map((m,i)=>{const[t,sub]=missionText(m);return`<button class="songrow" data-m="${i}"><span class="lvb" style="--c:${M.done[i]?'#7be0b8':'var(--chip)'}">${M.done[i]?'✓':i+1}</span><span style="flex:1"><b>${esc(t)}</b><br><span class="small muted">${esc(sub)}</span></span><span class="small muted">+30 XP</span></button>`}).join('')}</div>
 <p class="small muted">Finish all three for a treasure chest worth 100 XP.</p>
 <h2>Play</h2><div class="grid">
 <button class="tile" data-go="worlds" style="--c:var(--fox)"><span class="ic">♫</span><span><b class="f">Worlds</b><small>Lessons, step by step</small></span></button>
 <button class="tile" data-go="songs" style="--c:#3d8bff"><span class="ic">♪</span><span><b class="f">Song library</b><small>${SONGS.length} songs to play</small></span></button>
 <button class="tile" data-go="reader" data-arg="free" style="--c:#10a87e"><span class="ic">𝄞</span><span><b class="f">Note Reader</b><small>Name that note, fast</small></span></button>
 <button class="tile" data-go="rhythm" data-arg="free" style="--c:#a77bff"><span class="ic">𝅘𝅥𝅮</span><span><b class="f">Rhythm</b><small>Tap the beat</small></span></button>
 <button class="tile" data-go="progress" style="--c:#ff4f6d"><span class="ic">🏅</span><span><b class="f">Progress</b><small>Streak, badges, minutes</small></span></button></div>`;
 bind(v);if(ns)v.querySelector('#cont').onclick=()=>openStep(ns.s,'home');
 v.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{const m=M.list[+b.dataset.m];if(m.k==='time'){if(ns)openStep(ns.s,'home');else go('songs')}else go(m.k==='song'?'play':m.k,m.id,'home')})}
function rewardProgress(){if(S.reward.kind==='stars'){const base=S.reward.base||0;return{have:Math.max(0,totalStars()-base)}}
 const d=new Date();const dow=(d.getDay()+6)%7;let s=0;for(let i=0;i<=dow;i++){const x=new Date(d);x.setDate(d.getDate()-i);s+=S.days[dkey(x)]||0}return{have:Math.floor(s/60)}}
// ---------- WELCOME ----------
function vWelcome(v){let start=S.start||1;v.innerHTML=`<section class="hero"><div><h1>Welcome to Pip's Piano!</h1><p>I'm Pip. I listen while you play and help you get better, one star at a time.</p></div>${fox(150).replace('width="150" height="150"','class="fox"')}</section>
 <label class="f"><span>Your name (stays on this iPad)</span><input id="nm" value="${esc(S.name)}" autocomplete="off" maxlength="20"></label>
 <div class="f"><b>Where are you up to? Pick a world to start in.</b><div class="list" style="margin-top:8px">${LEVELS.map(L=>`<button class="songrow" data-w="${L.n}" style="--c:${L.c}"><span class="lvb">${L.n}</span><span style="flex:1"><b>${WORLD_NAMES[L.n-1]}</b><br><span class="small muted">${esc(L.t)}</span></span><span class="pick"></span></button>`).join('')}</div>
 <p class="small muted">Not sure? Start at world 2 if you can already play simple tunes with your right hand. You can always go back.</p></div>
 <button class="btn primary block" id="go" style="min-height:60px;font-size:20px">Let's go!</button><p class="small muted" style="text-align:center">Already used Pip's Piano on another device? <button class="chip" data-go="grown">Restore a backup</button></p>`;bind(v);
 const mark=()=>v.querySelectorAll('[data-w]').forEach(b=>{b.style.borderColor=+b.dataset.w===start?'var(--fox)':'';b.querySelector('.pick').textContent=+b.dataset.w===start?'✓':''});mark();
 v.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{start=+b.dataset.w;mark()});
 v.querySelector('#go').onclick=()=>{S.name=v.querySelector('#nm').value.trim().slice(0,20);S.start=start;S.seen=true;save();go(useMic()?'check':'home','first')}}
// ---------- WORLDS ----------
function vWorlds(v){const ns=nextStep();v.innerHTML=`<div class="row">${back()}<h2 style="margin:0">Worlds</h2></div>`+LEVELS.map(L=>{const open=unlockedWorld(L.n);const got=L.steps.reduce((a,s)=>a+stars(s.k,s.id),0);
  return`<section class="level ${open?'':'locked'}" style="--c:${L.c}"><header><span style="font-size:26px">${open?'🗺️':'🔒'}</span><span style="flex:1">${L.n}. ${WORLD_NAMES[L.n-1]}<br><span class="small" style="font-family:Nunito;font-weight:800">${esc(L.t)}</span></span><span class="small" style="font-family:Nunito;font-weight:800">${got}/${L.steps.length*3} ★</span></header>
  <div class="steps">${L.steps.map(s=>`<button class="step ${ns&&ns.s===s?'next':''}" ${open?'':'disabled'} data-s="${L.n}:${s.id}"><span class="k">${stepIcon(s.k)}</span>${esc(stepTitle(s).replace('Note Reader: ','').replace('Rhythm: ',''))}${starStr(stars(s.k,s.id))}</button>`).join('')}</div>
  ${open?'':`<p class="small muted" style="padding:0 16px 14px;margin:0">Earn a star on every step in ${WORLD_NAMES[L.n-2]} to open this world.</p>`}</section>`}).join('');
 bind(v);v.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{const[n,id]=b.dataset.s.split(':');const s=LEVELS[n-1].steps.find(x=>x.id===id);openStep(s)});
 const nx=v.querySelector('.step.next');if(nx)nx.scrollIntoView({block:'center'})}
// ---------- SONG LIBRARY ----------
function vSongs(v){v.innerHTML=`<div class="row">${back()}<h2 style="margin:0">Song library</h2></div><p class="muted">Every song is open here for free play. Tunes are traditional or by long-ago composers, plus some written just for Pip's Piano.</p>
 <div class="list">${SONGS.map(s=>`<button class="songrow" data-go="play" data-arg="${s.id}" data-ex="songs" style="--c:${LEVELS[s.lv-1].c}"><span class="lvb">${s.lv}</span><span style="flex:1"><b>${esc(s.t)}</b><br><span class="small muted">${esc(s.by)}${s.both?' · both hands':''}</span></span>${starStr(stars('song',s.id))}</button>`).join('')}</div>`;bind(v)}
// ---------- keyboard ----------
function kbRange(ms){let lo=Math.min(...ms),hi=Math.max(...ms);lo=lo-((lo%12+12)%12);hi=hi+(11-hi%12);if(hi-lo<23)hi=lo+23;return[lo,hi]}
const isBlack=m=>[1,3,6,8,10].includes(m%12);
function kbGeom(lo,hi){const whites=[];for(let m=lo;m<=hi;m++)if(!isBlack(m))whites.push(m);const ww=100/whites.length;const g={};whites.forEach((m,i)=>g[m]={x:i*ww,w:ww,b:false});
 for(let m=lo;m<=hi;m++)if(isBlack(m)){const l=g[m-1];if(l)g[m]={x:l.x+ww*.69,w:ww*.62,b:true}}return{g,ww}}
function kbHTML(lo,hi,labels){const{g}=kbGeom(lo,hi);let s='';for(let m=lo;m<=hi;m++){const k=g[m];if(!k)continue;s+=`<div class="${k.b?'b':'w'} ${m===60?'mc':''}" data-m="${m}" style="left:${k.x}%;width:${k.w}%">${!k.b&&labels?mName(m):''}</div>`}return s}
function kbBind(el,fn){const press=e=>{const k=e.target.closest('[data-m]');if(!k)return;e.preventDefault();const m=+k.dataset.m;k.classList.add('tapk');setTimeout(()=>k.classList.remove('tapk'),180);fn(m)};el.addEventListener('pointerdown',press)}
function flashKey(el,m,cls,ms=500){const k=el.querySelector(`[data-m="${m}"]`);if(!k)return;k.classList.add(cls);setTimeout(()=>k.classList.remove(cls),ms)}
// ---------- PLAYER ----------
function vPlay(v,id,ret='songs'){const Sg=song(id);if(!Sg)return go('songs');activity.on=true;touch();
 const has2=!!(Sg.rhP&&Sg.lhP);let hands=Sg.defHands==='both'?'both':Sg.defHands;let mode='wait',speed=1,view=S.view,letters=S.letters,clicks=true;
 const allM=[];for(const P of [Sg.rhP,Sg.lhP])if(P)for(const e of P.ev)if(!e.rest)for(const n of e.notes)allM.push(n.m);const[lo,hi]=kbRange(allM);
 const st={ev:[],i:0,running:false,t0:0,spb:0,res:null,raf:0,wrongs:0,firstTry:0,tapSet:new Set(),judge:null,lay:null,demo:false,shownBeat:0,marks:[]};
 v.innerHTML=`<div class="row">${back(ret,'Back')}<h2 style="margin:0;flex:1">${esc(Sg.t)}</h2>${starStr(stars('song',id))}</div>${(()=>{const hs=histStats(S.hist[id]);return hs?`<div class="row small muted" style="margin-top:4px">${spark(S.hist[id].slice(-12),130,32)}<span>Best ${hs.best}% · played ${hs.n} time${hs.n>1?'s':''}${hs.n>1&&hs.gain>0?` · up ${hs.gain}% since the first go`:''}</span></div>`:''})()}
 <div class="pbar"><span class="seg" id="mode"><button data-v="wait">Wait for me</button><button data-v="play">Play-along</button></span>
 ${has2?`<span class="seg" id="hands">${Sg.rhP?'<button data-v="R">Right</button>':''}${Sg.lhP?'<button data-v="L">Left</button>':''}<button data-v="both">Both</button></span>`:''}
 <span class="seg" id="view"><button data-v="sheet">Music</button><button data-v="fall">Falling</button></span>
 <span class="seg" id="speed"><button data-v=".5">Slow</button><button data-v=".75">Steady</button><button data-v="1">Full</button></span>
 <button class="chip" id="letters" aria-pressed="${letters}">ABC</button><button class="chip" id="listen">▶ Listen</button>${useMic()?'<span class="ear" id="ear" title="Lights up when Pip hears a note">👂 <i></i></span>':''}</div>
 <div class="stage" id="stage"><div class="sheet" id="sheet"></div><canvas class="fall" id="fall" hidden></canvas><div class="kb" id="kb">${kbHTML(lo,hi,true)}</div><div class="overlay" id="ov"></div></div>
 <div class="coach">${fox()}<div class="bubble" id="say">Ready when you are!</div></div>`;
 bind(v);const kb=v.querySelector('#kb'),sheet=v.querySelector('#sheet'),cv=v.querySelector('#fall'),ov=v.querySelector('#ov');
 const say=(t,c='')=>{const b=v.querySelector('#say');b.textContent=t;b.className='bubble '+c};
 const segs=()=>{for(const[sel,val]of[['#mode',mode],['#hands',hands],['#view',view],['#speed',String(speed)]]){const el=v.querySelector(sel);if(el)el.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===String(val)))}};
 function build(){stop();st.ev=events(Sg,hands);st.lay=layoutSong(Sg,hands,letters);sheet.innerHTML=svgEl()+'<div class="cursor"></div>';
  sheet.hidden=view!=='sheet';cv.hidden=view!=='fall';st.i=0;st.marks=st.ev.map(()=>'');st.shownBeat=st.ev.length?st.ev[0].beat:0;paintSheet();sizeCanvas();drawFall();showStart()}
 const zoom=()=>Math.max(1,Math.min(hands==='both'&&has2?1.35:1.7,(window.innerHeight*(hands==='both'&&has2?.36:.26))/st.lay.h));
 function svgEl(){const z=zoom();st.z=z;return`<svg viewBox="0 0 ${st.lay.w} ${st.lay.h}" width="${st.lay.w*z}" height="${st.lay.h*z}">${st.lay.svg}</svg>`}
 function noteEls(i){const e=st.ev[i];if(!e)return[];const b=e.beat.toFixed(3);return[...sheet.querySelectorAll(`g[data-b="${b}"]`)].filter(g=>hands==='both'||g.dataset.h===hands||!has2)}
 function paintSheet(){sheet.querySelectorAll('g[data-b]').forEach(g=>g.classList.remove('cur','ok','bad','miss'));st.ev.forEach((e,i)=>{const c=st.marks[i];noteEls(i).forEach(g=>{if(c)g.classList.add(c==='ok'||c==='perfect'||c==='good'?'ok':c);if(i===st.i&&!c)g.classList.add('cur')})});scrollSheet()}
 function scrollSheet(){const e=st.ev[Math.min(st.i,st.ev.length-1)];if(!e)return;const svg=sheet.querySelector('svg');const W=sheet.clientWidth;const z=st.z||1;const x=st.lay.xAt(e.beat)*z;const tx=Math.min(0,Math.max(W-st.lay.w*z,W*.3-x));svg.style.transform=`translateX(${tx}px)`}
 function expKeys(){kb.querySelectorAll('.exp,.expL').forEach(k=>k.classList.remove('exp','expL'));const e=st.ev[st.i];if(!e||!st.running&&mode==='play')return;for(const n of e.notes){const k=kb.querySelector(`[data-m="${n.m}"]`);if(k)k.classList.add(n.hand==='L'?'expL':'exp')}}
 // falling notes
 function sizeCanvas(){const w=cv.clientWidth||sheet.clientWidth||600;const h=Math.round(Math.min(380,Math.max(220,window.innerHeight*.38)));cv.width=w*devicePixelRatio;cv.height=h*devicePixelRatio;cv.style.height=h+'px'}
 function drawFall(){if(view!=='fall')return;const c=cv.getContext('2d');const W=cv.width,H=cv.height,dpr=devicePixelRatio;c.clearRect(0,0,W,H);const{g}=kbGeom(lo,hi);
  c.fillStyle='#fffdf6';c.fillRect(0,0,W,H);c.strokeStyle='rgba(22,32,63,.07)';for(const m in g){if(!g[m].b&&m%12===0){c.beginPath();c.moveTo(g[m].x/100*W,0);c.lineTo(g[m].x/100*W,H);c.stroke()}}
  const ppb=70*dpr*(mode==='play'?1:1);const hitY=H-4*dpr;const cur=st.shownBeat;
  st.ev.forEach((e,i)=>{for(const n of e.notes){const k=g[n.m];if(!k)continue;const y2=hitY-(e.beat-cur)*ppb,y1=y2-Math.max(14*dpr,n.d*ppb-4*dpr);if(y2<-10||y1>H)continue;const mk=st.marks[i];
   c.fillStyle=mk==='miss'?'#c5c9d9':mk?'#10a87e':(n.hand==='L'?'#3d8bff':'#ff7a1a');if(i===st.i&&!mk){c.shadowColor=c.fillStyle;c.shadowBlur=14*dpr}else c.shadowBlur=0;
   const x=k.x/100*W+2*dpr,w=k.w/100*W-4*dpr;rr(c,x,y1,w,y2-y1,7*dpr);c.fill();c.shadowBlur=0;if(letters&&w>14*dpr){c.fillStyle='#fff';c.font=`800 ${Math.min(16,w/dpr*.55)*dpr}px Nunito`;c.textAlign='center';c.fillText(n.name,x+w/2,y2-6*dpr)}}});
  c.fillStyle='rgba(255,122,26,.5)';c.fillRect(0,hitY,W,4*dpr)}
 function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
 // flow
 function showStart(){const prob=useMic()?'':micProblem();ov.hidden=false;ov.innerHTML=`<div class="card"><h3>${mode==='wait'?'Wait for me':'Play-along'}</h3><p>${mode==='wait'?'The music waits until you play the right note. Take your time.':'The music moves at a steady beat. Play each note when it reaches the line.'}</p>
  ${useMic()?'<p class="small muted">Put the iPad on the music stand. Pip listens through the microphone.</p>':`<p class="small muted">${esc(prob)}</p>`}<button class="btn primary block" id="go">Start</button></div>`;ov.querySelector('#go').onclick=start}
 async function start(){audio();touch();if(useMic()){const ok=await Mic.start();if(!ok){say(micProblem(),'bad')}}ov.hidden=true;st.i=0;st.marks=st.ev.map(()=>'');st.wrongs=0;st.firstTry=0;st.wrongHere=0;st.res={perfect:0,good:0,ok:0,miss:0};st.running=true;st.tapSet=new Set();
  if(Mic.ok&&useMic()){st.judge=Judge.create(Mic.det,JO());Mic.fns.add(onFrame)}paintSheet();
  if(mode==='wait'){expect(AU.ctx.currentTime);say('Play the orange note'+(st.ev[0].notes.length>1?'s':'')+'. '+hint(st.ev[0]))}
  else{const c=AU.ctx;st.spb=60/(Sg.bpm*speed);st.t0=c.currentTime+0.4+Sg.ts*st.spb;for(let b=0;b<Sg.ts;b++)click(c.currentTime+0.4+b*st.spb,b===0);st.nextClick=Sg.ts;expect(winStart(0));say('Count in… '+Array.from({length:Sg.ts},(_,i)=>i+1).join(' '))}
  loop()}
 const evT=i=>st.t0+st.ev[i].beat*st.spb;
 function winStart(i){const prev=i>0?evT(i-1):-1e9;return Math.max(evT(i)-Math.min(.25,(evT(i)-prev)/2),st.lastHitT||0)}
 function winEnd(i){const nx=i+1<st.ev.length?evT(i+1):1e9;return evT(i)+Math.min(.3,(nx-evT(i))*.6)}
 function expect(t0){const e=st.ev[st.i];if(!e)return;st.wrongHere=0;st.tapSet=new Set();if(st.judge)st.judge.expect(e.notes.map(n=>n.m),t0);expKeys();paintSheet()}
 function hint(e){return e.notes.map(n=>n.name).join(' + ')}
 function onFrame(fr){const ear=document.getElementById('ear');if(ear)ear.classList.toggle('on',fr.peaks.length>0);if(!st.running||st.demo)return;const r=st.judge.step(fr);if(r.hit)hit(r.t);else if(r.wrong)wrong(r.wrong)}
 function tap(m){touch();if(!st.running){tone(m,0,.6);return}if(!useMic()||!Mic.ok)tone(m,0,.6);const e=st.ev[st.i];if(!e)return;
  const ms=e.notes.map(n=>n.m);if(ms.includes(m)){st.tapSet.add(m);if(ms.every(x=>st.tapSet.has(x)))hit(AU.ctx.currentTime-(S.lat||0)/1000)}else wrong([m])}
 function hit(t){const e=st.ev[st.i];S.notes+=e.notes.length;let grade='ok';
  if(mode==='play'){const err=t-evT(st.i);const a=Math.abs(err);grade=a<.1?'perfect':a<.2?'good':'ok';st.res[grade]++;st.lastHitT=t+.05;say(grade==='perfect'?'Perfect!':grade==='good'?'Good!':(err<0?'A bit early':'A bit late'),'good')}
  else{if(!st.wrongHere)st.firstTry++;say(pick(['Yes!','Good!','That\'s it!','Nice!','Lovely!']),'good')}
  for(const n of e.notes)flashKey(kb,n.m,'hitk',300);st.marks[st.i]=grade;st.i++;
  if(st.i>=st.ev.length){finish();return}
  if(mode==='wait'){expect(AU.ctx.currentTime+0.01);const nx=st.ev[st.i];if(st.i<3||st.wrongHere)say('Next: '+hint(nx))}else expect(winStart(st.i))}
 function wrong(ms){st.wrongs++;st.wrongHere++;for(const m of ms)flashKey(kb,m,'badk',600);noteEls(st.i).forEach(g=>{g.classList.add('bad');setTimeout(()=>g.classList.remove('bad'),500)});
  const e=st.ev[st.i];if(!e)return;const want=e.notes[0];const got=ms[0];if(mode==='wait'){const dir=got<want.m?'higher (to the right)':'lower (to the left)';say(e.notes.length>1?`I heard ${mName(got)}. Try ${hint(e)} together.`:`That was ${mName(got)}. ${want.name} is a bit ${dir}.`,'bad')}}
 function loop(){cancelAnimationFrame(st.raf);const f=()=>{if(!st.running&&!st.demo)return;const c=AU.ctx;
  if(st.running&&mode==='play'){const now=c.currentTime;const beat=(now-st.t0)/st.spb;st.shownBeat=beat;
   if(clicks){while(st.t0+(st.nextClick-Sg.ts)*st.spb<now+.2&&st.nextClick-Sg.ts<Sg.ts*Math.ceil(Sg.len/Sg.ts)){const b=st.nextClick-Sg.ts;click(st.t0+b*st.spb,b%Sg.ts===0);st.nextClick++}}
   while(st.i<st.ev.length&&now>winEnd(st.i)+0.06){st.marks[st.i]='miss';st.res.miss++;st.i++;if(st.i<st.ev.length)expect(winStart(st.i));else{finish();return}}
   if(now>st.t0-.05&&now<st.t0+.1)say('Go!');}
  else if(!st.demo){const tgt=st.ev[st.i]?st.ev[st.i].beat:st.shownBeat;st.shownBeat+=(tgt-st.shownBeat)*.12}
  drawFall();st.raf=requestAnimationFrame(f)};st.raf=requestAnimationFrame(f)}
 function stop(){st.running=false;st.demo=false;cancelAnimationFrame(st.raf);Mic.fns.delete(onFrame)}
 function finish(){stop();expKeys();paintSheet();const tot=st.ev.length;let n,line,acc;
  if(mode==='wait'){acc=st.firstTry/tot;n=acc>=.95?3:acc>=.8?2:1;line=`${st.firstTry} of ${tot} right first time`}
  else{const sc=(st.res.perfect+.75*st.res.good+.4*st.res.ok)/tot;acc=sc;n=sc>=.9?3:sc>=.7?2:sc>=.4?1:0;line=`${st.res.perfect} perfect · ${st.res.good} good · ${st.res.ok} early/late · ${st.res.miss} missed`;if(n===3&&speed===1)S.badges._fullSpeed=1}
  if(mode==='wait'&&st.wrongs===0)S.badges._clean=1;S.songsDone=(S.songsDone||0)+1;
  const xpNotes=Math.min(60,Math.round(tot*acc));addXP(10+xpNotes);const gained=n?setStars('song',id,n):0;
  const b=S.best[id]||{};const key=mode+(speed<1?'-slow':'');const pct=Math.round(acc*100);const nb=!b[key]||pct>b[key];if(nb){b[key]=pct;S.best[id]=b}logHist(id,{m:mode,sp:speed,h:hands,p:pct,s:n,w:st.wrongs});save();markMission('song',id,n);checkAll();
  const step=LEVELS.flatMap(L=>L.steps).find(s=>s.k==='song'&&s.id===id);
  ov.hidden=false;ov.innerHTML=`<div class="card"><div class="bigstars">${[1,2,3].map(i=>i<=n?'★':'<span class="off">★</span>').join('')}</div><h3>${n===3?pick(PIP_YAY):n?'Well played!':'Keep going!'}</h3><p>${line}</p>
   <div class="res"><div><b>${pct}%</b>score</div><div><b>+${10+xpNotes+gained*25}</b>XP</div><div><b>${nb?'New!':(b[key]+'%')}</b>best</div></div>
   ${mode==='wait'&&n>=2?'<p class="small muted">Ready for a challenge? Try Play-along mode.</p>':''}${mode==='play'&&speed<1&&n>=2?'<p class="small muted">Try it at Full speed next.</p>':''}${!n?`<p class="small muted">${pick(PIP_TRY)}</p>`:''}
   <div class="row" style="justify-content:center"><button class="btn" id="again">Again</button>${ret==='worlds'||ret==='home'?`<button class="btn primary" id="next">Next step</button>`:`<button class="btn primary" id="bk">Done</button>`}</div></div>`;
  ov.querySelector('#again').onclick=()=>{build()};const nx=ov.querySelector('#next');if(nx)nx.onclick=()=>{const ns=nextStep();if(ns)openStep(ns.s,ret);else go(ret)};const bk=ov.querySelector('#bk');if(bk)bk.onclick=()=>go(ret);
  say(n===3?'Three stars! Amazing!':n?'Nice work. Can you get more stars?':'Try the slow speed, or Wait for me mode.',n?'good':'')}
 function demo(){if(st.demo){stop();build();return}stop();audio();st.demo=true;ov.hidden=true;Mic.mute=1e9;const c=AU.ctx;const spb=60/(Sg.bpm*speed);const t0=c.currentTime+.3;
  for(const e of st.ev)for(const n of e.notes)tone(n.m,t0+e.beat*spb,n.d*spb*.95,.55);const endT=t0+Sg.len*spb;Mic.mute=endT+.6;v.querySelector('#listen').textContent='■ Stop';say('Listen and follow the notes.');
  const f=()=>{if(!st.demo)return;const now=c.currentTime;const beat=(now-t0)/spb;st.shownBeat=beat;let j=0;while(j<st.ev.length-1&&st.ev[j+1].beat<=beat+1e-6)j++;if(j!==st.i){st.i=j;paintSheet();expKeys()}drawFall();
   if(now>endT+.3){st.demo=false;v.querySelector('#listen').textContent='▶ Listen';st.i=0;st.shownBeat=st.ev[0]?st.ev[0].beat:0;paintSheet();drawFall();expKeys();showStart();return}requestAnimationFrame(f)};requestAnimationFrame(f)}
 v.querySelector('#mode').onclick=e=>{const b=e.target.closest('button');if(!b)return;mode=b.dataset.v;segs();build()};
 const hs=v.querySelector('#hands');if(hs)hs.onclick=e=>{const b=e.target.closest('button');if(!b)return;hands=b.dataset.v;segs();build()};
 v.querySelector('#view').onclick=e=>{const b=e.target.closest('button');if(!b)return;view=b.dataset.v;S.view=view;save();sheet.hidden=view!=='sheet';cv.hidden=view!=='fall';sizeCanvas();drawFall();scrollSheet()};
 v.querySelector('#speed').onclick=e=>{const b=e.target.closest('button');if(!b)return;speed=+b.dataset.v;segs();if(st.running)build()};
 v.querySelector('#letters').onclick=e=>{letters=!letters;S.letters=letters;save();e.currentTarget.setAttribute('aria-pressed',letters);const i=st.i,run=st.running;st.lay=layoutSong(Sg,hands,letters);sheet.querySelector('svg').outerHTML=svgEl();st.i=i;paintSheet();drawFall()};
 v.querySelector('#listen').onclick=demo;
 kbBind(kb,tap);const onR=()=>{sizeCanvas();drawFall();scrollSheet()};window.addEventListener('resize',onR);cleanup.push(()=>{stop();window.removeEventListener('resize',onR)});
 segs();build()}
// ---------- NOTE READER ----------
function vReader(v,id,ret){if(id==='free'||!READERS[id]){v.innerHTML=`<div class="row">${back()}<h2 style="margin:0">Note Reader</h2></div><p class="muted">Name each note as fast as you can. Build a combo for bonus XP!</p><div class="list">${Object.entries(READERS).map(([k,r])=>`<button class="songrow" data-go="reader" data-arg="${k}" data-ex="reader"><span class="lvb" style="--c:#7be0b8">𝄞</span><span style="flex:1"><b>${esc(r.t)}</b></span>${starStr(stars('reader',k))}</button>`).join('')}</div>`;bind(v);return}
 const R=READERS[id];activity.on=true;touch();const N=12;let q=0,right=0,combo=0,bestCombo=0,first=true,cur=null,prevN='',t0=Date.now();let judge=null;
 v.innerHTML=`<div class="row">${back(ret||'reader')}<h2 style="margin:0;flex:1">${esc(R.t)}</h2><span class="chip" id="cmb">Combo 0</span></div>
 <div class="card" style="margin-top:10px"><div class="row" style="justify-content:space-between"><b id="qn">1 / ${N}</b><span class="small muted">${useMic()&&Mic.supported()?'Play it on the piano or tap the letter':'Tap the letter'}</span></div>
 <div id="st" style="display:grid;place-items:center;margin:10px 0"></div><div class="letters">${'CDEFGAB'.split('').map(l=>`<button data-l="${l}">${l}</button>`).join('')}</div></div>
 <div class="coach">${fox()}<div class="bubble" id="say">What note is this?</div></div>`;bind(v);
 const say=(t,c='')=>{const b=v.querySelector('#say');b.textContent=t;b.className='bubble '+c};
 function nextQ(){if(q>=N)return end();let p;do{p=pick(R.notes)}while(p===prevN&&R.notes.length>1);prevN=p;cur=pm(p);first=true;const clef=R.clef==='tb'?(cur.step>=28?'t':'b'):R.clef;
  v.querySelector('#st').innerHTML=staffSnippet([p],clef,300);v.querySelector('#qn').textContent=`${q+1} / ${N}`;if(judge)judge.expect([cur.m],AU.ctx.currentTime)}
 function answer(letter,heard){touch();if(!cur)return;if(letter===cur.p[0]){if(first){right++;combo++;bestCombo=Math.max(bestCombo,combo);if(combo>=3)addXP(1)}say(combo>=3?`${letter}! Combo ×${combo} 🔥`:`Yes, ${letter}!`,'good');tone(cur.m,0,.5);q++;cur=null;v.querySelector('#cmb').textContent='Combo '+combo;setTimeout(nextQ,450)}
  else{first=false;combo=0;v.querySelector('#cmb').textContent='Combo 0';say(heard?`I heard ${letter}. Count the lines and spaces again.`:`Not ${letter}. Try again!`,'bad')}}
 function end(){const n=right>=11?3:right>=9?2:right>=6?1:0;const secs=Math.round((Date.now()-t0)/1000);if(right===N)S.badges._perfectReader=1;addXP(right*2);logHist('reader:'+id,{p:Math.round(right/N*100),s:n,sec:secs});const g=n?setStars('reader',id,n):0;markMission('reader',id,right);checkAll();
  v.querySelector('.card').innerHTML=`<div style="text-align:center"><div class="bigstars">${[1,2,3].map(i=>i<=n?'★':'<span class="off">★</span>').join('')}</div><h3>${right} of ${N} right first time</h3><div class="res"><div><b>${secs}s</b>time</div><div><b>${bestCombo}</b>best combo</div><div><b>+${right*2+g*25}</b>XP</div></div><div class="row" style="justify-content:center"><button class="btn" id="ag">Again</button><button class="btn primary" id="dn">Done</button></div></div>`;
  v.querySelector('#ag').onclick=()=>go('reader',id,ret);v.querySelector('#dn').onclick=()=>go(ret||'reader');if(judge)Mic.fns.clear()}
 v.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>answer(b.dataset.l));
 (async()=>{if(useMic()){audio();if(await Mic.start()){judge=Judge.create(Mic.det,JO());Mic.fns.add(fr=>{if(!cur)return;const r=judge.step(fr);if(r.hit)answer(cur.p[0],true);else if(r.wrong)answer(mName(r.wrong[0])[0]===cur.p[0]?'?':mName(r.wrong[0]).replace('♯','#'),true)})}}nextQ()})()}
// ---------- RHYTHM ----------
function vRhythm(v,id,ret){if(id==='free'||!RHYTHMS[id]){v.innerHTML=`<div class="row">${back()}<h2 style="margin:0">Rhythm</h2></div><p class="muted">Listen to the pattern, then tap it on the big pad${Mic.supported()?' or play any piano key':''}.</p><div class="list">${Object.entries(RHYTHMS).map(([k,r])=>`<button class="songrow" data-go="rhythm" data-arg="${k}" data-ex="rhythm"><span class="lvb" style="--c:#d6c4ff">𝅘𝅥𝅮</span><span style="flex:1"><b>${esc(r.t)}</b></span>${starStr(stars('rhythm',k))}</button>`).join('')}</div>`;bind(v);return}
 const Y=RHYTHMS[id];activity.on=true;touch();let k=0,scores=[],taps=[],phase='idle',t0=0,raf=0;const spb=60/Y.bpm;
 v.innerHTML=`<div class="row">${back(ret||'rhythm')}<h2 style="margin:0;flex:1">${esc(Y.t)}</h2><b id="qn"></b></div>
 <div class="card" style="margin-top:10px"><div id="pat"></div><div class="row" style="margin:12px 0"><button class="btn" id="lis">▶ Listen</button><button class="btn primary" id="go">My turn</button><span id="beat" class="f" style="font-size:28px;margin-left:auto"></span></div>
 <button class="pad" id="pad">Tap here</button></div><div class="coach">${fox()}<div class="bubble" id="say">Listen first, then press My turn. Pip counts you in: 1 2 3 4.</div></div>`;bind(v);
 const say=(t,c='')=>{const b=v.querySelector('#say');b.textContent=t;b.className='bubble '+c};
 const show=(marks)=>{const r=rhythmSvg(Y.pats[k],520,marks);v.querySelector('#pat').innerHTML=r.svg;v.querySelector('#qn').textContent=`${k+1} / ${Y.pats.length}`;return r};let R=show();
 const onsets=()=>R.items.filter(i=>!i.rest).map(i=>i.b*spb);
 v.querySelector('#lis').onclick=()=>{audio();const c=AU.ctx,s=c.currentTime+.2;Mic.mute=s+(4+R.tot)*spb+.5;for(let b=0;b<4;b++)click(s+b*spb,b===0);for(const o of onsets())tone(72,s+4*spb+o,.18,.6)};
 v.querySelector('#go').onclick=async()=>{audio();if(useMic()&&!Mic.ok)await Mic.start();const c=AU.ctx;t0=c.currentTime+.2+4*spb;taps=[];phase='count';for(let b=0;b<4;b++)click(c.currentTime+.2+b*spb,b===0);Mic.mute=t0-.05;
  cancelAnimationFrame(raf);const f=()=>{const now=c.currentTime;const b=Math.floor((now-t0)/spb);v.querySelector('#beat').textContent=now<t0?String(4-Math.floor((t0-now)/spb)):b<R.tot?String(b%4+1):'';
   if(now>t0+R.tot*spb+.4){phase='idle';grade();return}raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f);setTimeout(()=>{phase='go'},Math.max(0,(t0-c.currentTime-.3)*1000))};
 const tapAt=t=>{if(phase!=='go')return;touch();taps.push(t-t0)};
 v.querySelector('#pad').addEventListener('pointerdown',e=>{e.preventDefault();audio();tapAt(AU.ctx.currentTime-(S.lat||0)/1000);e.currentTarget.classList.add('on');setTimeout(()=>e.currentTarget.classList.remove('on'),120)});
 Mic.fns.add(fr=>{if(fr.onset)tapAt(fr.onsetT)});
 function grade(){const exp=onsets();const used=new Set();const marks=[];let sc=0;for(const o of exp){let bi=-1,bd=1;taps.forEach((t,i)=>{if(!used.has(i)&&Math.abs(t-o)<bd){bd=Math.abs(t-o);bi=i}});if(bi>=0&&bd<.25){used.add(bi);if(bd<.09){sc+=1;marks.push('ok')}else if(bd<.17){sc+=.7;marks.push('ok')}else{sc+=.3;marks.push('bad')}}else marks.push('miss')}
  const extra=taps.length-used.size;const s=Math.max(0,(sc-.3*extra)/exp.length);scores.push(s);R=show(marks);
  say(s>=.85?'Spot on!':s>=.6?'Good! Nearly perfect.':extra>0?'Some extra taps there. Try again!':'Listen again, then have another go.',s>=.6?'good':'bad');
  setTimeout(()=>{if(s>=.6||scores.filter((_,i)=>true).length>=k+3){k++;if(k>=Y.pats.length)return end();R=show();say('Next pattern! Listen first.')}else{R=show()}},1600)}
 function end(){const avg=scores.slice(-Y.pats.length).reduce((a,b)=>a+b,0)/Y.pats.length;const n=avg>=.85?3:avg>=.65?2:avg>=.4?1:0;addXP(Math.round(avg*30));logHist('rhythm:'+id,{p:Math.round(avg*100),s:n});const g=n?setStars('rhythm',id,n):0;markMission('rhythm',id,n);checkAll();
  v.querySelector('.card').innerHTML=`<div style="text-align:center"><div class="bigstars">${[1,2,3].map(i=>i<=n?'★':'<span class="off">★</span>').join('')}</div><h3>Rhythm score ${Math.round(avg*100)}%</h3><p>+${Math.round(avg*30)+g*25} XP</p><div class="row" style="justify-content:center"><button class="btn" id="ag">Again</button><button class="btn primary" id="dn">Done</button></div></div>`;
  v.querySelector('#ag').onclick=()=>go('rhythm',id,ret);v.querySelector('#dn').onclick=()=>go(ret||'rhythm')}
 cleanup.push(()=>cancelAnimationFrame(raf))}
// ---------- LEARN ----------
function vLearn(v,id,ret='worlds'){const L=LEARN[id];const step=LEVELS.flatMap(x=>x.steps).find(s=>s.id===id);const sh=L.show||{};let kbh='';
 if(sh.kb){const ms=sh.kb.map(p=>pm(p).m);const[lo,hi]=kbRange(ms.concat([Math.min(...ms)+12]));kbh=`<div class="kb" id="kb" style="border-radius:16px;margin-top:12px;height:130px">${kbHTML(lo,hi,true)}</div>`}
 v.innerHTML=`<div class="row">${back(ret)}<h2 style="margin:0">${esc(step?step.t:'Learn')}</h2></div><div class="card" style="margin-top:10px"><div class="coach" style="align-items:flex-start">${fox(70)}<div>${L.p.map(p=>`<p style="margin:0 0 10px;font-size:19px">${esc(p)}</p>`).join('')}</div></div>
 ${sh.staff?`<div style="display:grid;place-items:center">${staffSnippet(sh.notes,sh.staff,Math.max(300,sh.notes.length*70+100))}</div>`:''}${sh.rhythm?`<div style="display:grid;place-items:center">${rhythmSvg(sh.rhythm,420).svg}</div>`:''}${kbh}
 <div class="row" style="margin-top:14px">${sh.notes||sh.kb?'<button class="btn" id="hear">▶ Hear it</button>':''}<button class="btn primary" id="ok" style="flex:1">Got it! +15 XP</button></div></div>`;bind(v);
 const kb=v.querySelector('#kb');if(kb){for(const p of sh.kb){const k=kb.querySelector(`[data-m="${pm(p).m}"]`);if(k)k.classList.add('exp')}kbBind(kb,m=>tone(m,0,.7))}
 const h=v.querySelector('#hear');if(h)h.onclick=()=>{audio();const t=AU.ctx.currentTime+.1;(sh.notes||sh.kb).forEach((p,i)=>p.split('+').forEach(q=>tone(pm(q).m,t+i*.5,.45)))};
 v.querySelector('#ok').onclick=()=>{addXP(15);setStars('learn',id,3);checkAll();const ns=nextStep();if(ns&&(ret==='worlds'||ret==='home'))openStep(ns.s,ret);else go(ret)}}
// ---------- PROGRESS ----------
function vProgress(v){const days=[];const d=new Date();d.setDate(d.getDate()-27-((d.getDay()+6)%7)+6-6);const start=new Date();start.setDate(start.getDate()-((start.getDay()+6)%7)-21);
 for(let i=0;i<28;i++){const x=new Date(start);x.setDate(start.getDate()+i);days.push(x)}
 const week=[];for(let i=6;i>=0;i--){const x=new Date();x.setDate(x.getDate()-i);week.push([x,Math.floor((S.days[dkey(x)]||0)/60)])}const mx=Math.max(S.goal,...week.map(w=>w[1]));
 const tot=Math.floor(Object.values(S.days).reduce((a,b)=>a+b,0)/60);const L=lvlInfo();
 v.innerHTML=`<div class="row">${back()}<h2 style="margin:0">Progress</h2></div>
 <div class="res"><div><b>${streak()} 🔥</b>day streak</div><div><b>${totalStars()} ★</b>stars</div><div><b>${tot}</b>minutes in all</div></div>
 <div class="card"><h3>This week</h3><div class="bars" style="margin-top:10px">${week.map(([x,m])=>`<div><span>${m}</span><i style="height:${m/mx*85}%;${m>=S.goal?'':'opacity:.55'}"></i>${'MTWTFSS'[(x.getDay()+6)%7]}</div>`).join('')}</div><p class="small muted">Goal: ${S.goal} minutes a day. Full bars hit the goal.</p></div>
 <div class="card" style="margin-top:12px"><h3>Last 4 weeks</h3><div class="cal" style="margin-top:10px">${'MTWTFSS'.split('').map(l=>`<b class="small muted" style="text-align:center">${l}</b>`).join('')}${days.map(x=>{const s=S.days[dkey(x)]||0;const c=s>=S.goal*60?'l3':s>=300?'l2':s>0?'l1':'';return`<span class="${c} ${dkey(x)===dkey()?'tod':''}">${x.getDate()}</span>`}).join('')}</div></div>
 <h2>Getting better</h2>${songProgress()}<h2>Badges (${Object.keys(S.badges).filter(k=>!k.startsWith('_')).length} of ${BADGES.length})</h2><div class="grid">${BADGES.map(([bid,t,how])=>`<div class="tile" style="--c:${S.badges[bid]?'var(--sun)':'var(--chip)'};min-height:80px;${S.badges[bid]?'':'opacity:.55'}"><span class="ic" style="font-family:Nunito">${S.badges[bid]?'🏅':'🔒'}</span><span><b>${esc(t)}</b><small>${esc(how)}</small></span></div>`).join('')}</div>
 <h2>Level ${L.l}: ${L.rank}</h2><p class="muted">${S.xp} XP earned so far · ${S.notes} right notes played.</p>`;bind(v)}
function songProgress(){const rows=SONGS.filter(s=>S.hist[s.id]&&S.hist[s.id].length).map(s=>({s,h:S.hist[s.id],st:histStats(S.hist[s.id])})).sort((a,b)=>b.st.lastT-a.st.lastT);
 if(!rows.length)return'<p class="muted">Play some songs and Pip will draw how each one is improving.</p>';
 return`<div class="list">${rows.map(r=>`<button class="songrow" data-go="play" data-arg="${r.s.id}" data-ex="progress"><span style="flex:1"><b>${esc(r.s.t)}</b><br><span class="small muted">${r.st.n} go${r.st.n>1?'es':''} · first ${r.st.first}% · best ${r.st.best}%${r.st.gain>0?' · <b style="color:var(--good)">▲ '+r.st.gain+'%</b>':''}</span></span>${spark(r.h.slice(-20))}</button>`).join('')}</div><p class="small muted">Orange dots: Wait for me. Blue dots: Play-along. The dashed line is 80%.</p>`}
function summary(){const wk=(off)=>{let s=0,days=0;for(let i=0;i<7;i++){const x=new Date();x.setDate(x.getDate()-i-off*7);const v=S.days[dkey(x)]||0;s+=v;if(v>=60)days++}return{m:Math.round(s/60),days}};const a=wk(0),b=wk(1);
 const ns=nextStep();const weekAgo=Date.now()-7*864e5;const played=SONGS.filter(s=>(S.hist[s.id]||[]).some(r=>r.t>weekAgo));
 const rows=SONGS.map(s=>({s,st:histStats(S.hist[s.id])})).filter(r=>r.st);const imp=rows.filter(r=>r.st.n>1).sort((x,y)=>y.st.gain-x.st.gain)[0];const hard=rows.filter(r=>r.st.n>=3&&r.st.best<60);
 return`<div class="card"><h3>Summary</h3><ul>
 <li><b>Where he is:</b> ${ns?`${WORLD_NAMES[ns.L.n-1]} (world ${ns.L.n}), next step "${esc(stepTitle(ns.s))}"`:'every step has at least one star'}. Level ${lvlInfo().l}, ${totalStars()} stars, ${streak()} day streak.</li>
 <li><b>Last 7 days:</b> ${a.m} minutes on ${a.days} day${a.days===1?'':'s'} (the week before: ${b.m} minutes). Daily goal ${S.goal} minutes.</li>
 <li><b>Songs this week:</b> ${played.length?played.map(s=>esc(s.t)).join(', '):'none yet'}.</li>
 ${imp&&imp.st.gain>0?`<li><b>Most improved:</b> ${esc(imp.s.t)}, from ${imp.st.first}% to ${imp.st.best}%.</li>`:''}
 ${hard.length?`<li><b>Finding tricky:</b> ${hard.map(r=>esc(r.s.t)).join(', ')}. Slow speed or Wait mode helps.</li>`:''}</ul>
 <button class="btn" data-go="progress">See graphs and badges</button></div>`}
function syncCard(){const host=location.hostname.endsWith('.github.io')?location.hostname.split('.')[0]+'/pip-piano-progress':'';const repo=SY.repo||host;
 return`<div class="card" style="margin-top:12px"><h3>Automatic backup</h3>
 ${SY.ready?`<p>Backing up to the private repo <b>${esc(SY.repo)}</b>. ${SY.last?'Last backup '+new Date(SY.last).toLocaleString('en-GB',{weekday:'short',hour:'2-digit',minute:'2-digit'})+'.':''}</p>${SY.err?`<p class="banner">${esc(SY.err)}</p>`:''}<div class="row"><button class="btn" id="bnow">Back up now</button><button class="btn" id="bres">Restore from backup</button><button class="btn" id="boff">Turn off</button></div>`
 :`<p class="small muted">Saves progress to a private GitHub repo after each session, so it survives a wiped iPad and can move to a new device.</p>
 <label class="f"><span>Private repo</span><input id="brepo" value="${esc(repo)}" placeholder="yourname/pip-piano-progress" style="width:100%" autocapitalize="off" autocorrect="off"></label>
 <label class="f"><span>Access key (fine-grained token)</span><input id="btok" type="password" placeholder="github_pat_…" style="width:100%" autocapitalize="off" autocorrect="off"></label>
 <button class="btn primary" id="bcon">Connect</button><p id="bmsg" class="small"></p>`}</div>`}
function bindSync(v){const m=t=>{const e=v.querySelector('#bmsg');if(e)e.textContent=t};
 const con=v.querySelector('#bcon');if(con)con.onclick=async()=>{SY.repo=v.querySelector('#brepo').value.trim().replace(/^https:\/\/github.com\//,'');SY.token=v.querySelector('#btok').value.trim();m('Checking…');
  try{const r=await gh('');if(!r.ok)throw new Error(r.status===404?'Repo not found, or the key cannot see it':r.status===401?'That key was refused':'GitHub said '+r.status);const remote=await cloudGet();
   if(remote&&(remote.xp||0)>(S.xp||0)){v.querySelector('#bcon').outerHTML=`<p class="banner">Found a backup with ${remote.xp} XP and ${Object.values(remote.stars||{}).reduce((a,b)=>a+b,0)} stars. Use it on this iPad?</p><div class="row"><button class="btn primary" id="buse">Restore it</button><button class="btn" id="bkeep">Keep this iPad's progress</button></div>`;
    v.querySelector('#buse').onclick=()=>{S={...D0,...remote};SY.ready=true;sySave();save();toast('Progress restored','✅');go('home')};v.querySelector('#bkeep').onclick=async()=>{SY.ready=true;sySave();await backupNow();vGrown(v)};return}
   SY.ready=true;sySave();await backupNow();vGrown(v)}catch(e){SY.ready=false;sySave();m(String(e.message||e))}};
 const bn=v.querySelector('#bnow');if(bn)bn.onclick=async()=>{bn.textContent='Backing up…';await backupNow();vGrown(v)};
 const br=v.querySelector('#bres');if(br)br.onclick=async()=>{try{const r=await cloudGet();if(!r){toast('No backup found yet','⚠️');return}S={...D0,...r};save();toast('Progress restored','✅');go('home')}catch(e){toast(String(e.message||e),'⚠️')}};
 const bo=v.querySelector('#boff');if(bo)bo.onclick=()=>{SY={};sySave();vGrown(v)}}
// ---------- GROWN-UPS ----------
let gOpen=false;
function vGrown(v){if(!gOpen){const a=3+Math.floor(Math.random()*6),b=6+Math.floor(Math.random()*4);v.innerHTML=`<div class="row">${back()}<h2 style="margin:0">Grown-ups</h2></div><div class="card" style="max-width:420px"><p>Quick check: what is ${a} × ${b}?</p><input id="ans" inputmode="numeric" style="width:100%"><button class="btn primary block" id="ok" style="margin-top:10px">Open</button></div>`;bind(v);
  v.querySelector('#ok').onclick=()=>{if(+v.querySelector('#ans').value===a*b){gOpen=true;vGrown(v)}else v.querySelector('#ans').value=''};return}
 v.innerHTML=`<div class="row">${back()}<h2 style="margin:0">Grown-ups</h2></div>${summary()}${syncCard()}
 <div class="card" style="margin-top:12px"><h3>Reward goal</h3><p class="small muted">Set a real-world treat. Pip shows the progress bar on the home screen.</p>
 <label class="f"><span>The reward</span><input id="rt" value="${esc(S.reward.text)}" placeholder="e.g. Choose Friday's film" style="width:100%"></label>
 <div class="row"><label class="f" style="flex:1"><span>Earn this many</span><input id="rn" type="number" min="1" value="${S.reward.target||15}" style="width:100%"></label><label class="f" style="flex:1"><span>Of</span><select id="rk"><option value="stars" ${S.reward.kind==='stars'?'selected':''}>new stars</option><option value="mins" ${S.reward.kind==='mins'?'selected':''}>minutes this week</option></select></label></div>
 <div class="row"><button class="btn primary" id="rsave">Save reward</button><button class="btn" id="rclear">Clear</button></div></div>
 <div class="card" style="margin-top:12px"><h3>Practice</h3><label class="f"><span>Daily goal: <b id="gv">${S.goal}</b> minutes</span><input type="range" id="goal" min="5" max="40" step="5" value="${S.goal}"></label>
 <label class="f"><span>How Pip hears notes</span><select id="inp"><option value="mic" ${S.input==='mic'?'selected':''}>Listen with the microphone</option><option value="tap" ${S.input==='tap'?'selected':''}>Tap the keys on screen</option></select></label>
 <label class="f"><span>Timing adjust for Play-along: <b id="lv">${S.lat}</b> ms</span><input type="range" id="lat" min="-150" max="150" step="10" value="${S.lat}"><span class="small muted">If Pip often says "late" when he is on time, move this right.</span></label>
 <div class="row"><button class="btn blue" data-go="check">Run the sound check</button><button class="btn" id="unl">${S.unlockAll?'Lock worlds again':'Unlock all worlds'}</button><button class="btn" id="name">Change name or start world</button></div>
 ${S.cal.at?`<p class="small muted">Last sound check: piano ${Math.abs(S.cal.cents)<5?'in tune':Math.abs(Math.round(S.cal.cents))+' cents '+(S.cal.cents<0?'flat':'sharp')}${S.cal.chords===false?'; chords were hard to hear':''}.</p>`:''}</div>
 <div class="card" style="margin-top:12px"><h3>How the listening works, honestly</h3><ul class="small">
 <li>Pip listens through the iPad microphone and checks whether the notes the music asks for are sounding. Knowing what should come next makes this much more reliable than guessing any note.</li>
 <li>Single notes and two-hand pairs are reliable. Three-note chords usually work; if a chord step will not pass, check every key is pressed firmly, or switch to tapping.</li>
 <li>Playing the right note in the wrong octave is accepted for single notes. Talking, TV or other instruments nearby can cause misses.</li>
 <li>Sound never leaves the iPad and nothing is recorded. Progress is saved in this browser only, so clearing Safari's website data resets it.</li></ul></div>
 <div class="card" style="margin-top:12px"><h3>Manual backup code</h3><p class="small muted">Copy this code somewhere safe; paste it back to restore progress on this or another device.</p><div class="row"><button class="btn" id="cp">Copy backup code</button><button class="btn" id="rs">Restore from code</button></div><textarea id="bk" rows="3" style="width:100%;margin-top:8px;font:13px monospace" hidden></textarea>
 <button class="btn" id="reset" style="margin-top:12px;color:var(--bad)">Reset all progress</button></div>`;bind(v);
 v.querySelector('#goal').oninput=e=>{S.goal=+e.target.value;v.querySelector('#gv').textContent=S.goal;save()};
 v.querySelector('#lat').oninput=e=>{S.lat=+e.target.value;v.querySelector('#lv').textContent=S.lat;save()};
 v.querySelector('#inp').onchange=e=>{S.input=e.target.value;save()};
 v.querySelector('#unl').onclick=()=>{S.unlockAll=!S.unlockAll;save();vGrown(v)};
 v.querySelector('#name').onclick=()=>{S.seen=false;save();go('welcome')};
 v.querySelector('#rsave').onclick=()=>{S.reward={text:v.querySelector('#rt').value.trim(),target:Math.max(1,+v.querySelector('#rn').value||10),kind:v.querySelector('#rk').value,base:totalStars(),from:dkey()};save();toast('Reward saved','🎁')};
 v.querySelector('#rclear').onclick=()=>{S.reward={...D0.reward};save();vGrown(v)};
 const bk=v.querySelector('#bk');v.querySelector('#cp').onclick=async()=>{const code=btoa(unescape(encodeURIComponent(JSON.stringify(S))));bk.hidden=false;bk.value=code;try{await navigator.clipboard.writeText(code);toast('Copied','📋')}catch(e){bk.select()}};
 v.querySelector('#rs').onclick=()=>{if(bk.hidden){bk.hidden=false;bk.value='';bk.placeholder='Paste the code here, then press Restore again';return}try{const o=JSON.parse(decodeURIComponent(escape(atob(bk.value.trim()))));S={...D0,...o};save();toast('Progress restored','✅');go('home')}catch(e){toast('That code did not work','⚠️')}};
 bindSync(v);let rc=0;v.querySelector('#reset').onclick=e=>{if(++rc<2){e.currentTarget.textContent='Press again to really reset';return}localStorage.removeItem(KEY);S={...D0};SY.ready=false;sySave();go('welcome')}}
// ---------- SOUND CHECK ----------
function vCheck(v,arg){const first=arg==='first';v.innerHTML=`<div class="row">${back(first?'home':'grown',first?'Skip':'Back')}<h2 style="margin:0">Sound check</h2></div>
 <div class="card" style="margin-top:10px"><div class="coach">${fox(70)}<div class="bubble" id="say">Put the iPad on the music stand, then press Start. It takes about a minute.</div></div>
 <div class="row"><span class="meter" style="width:100%;height:18px" id="m2"><i></i></span></div><div id="steps" class="list" style="margin-top:12px"></div><button class="btn primary block" id="go" style="margin-top:12px">Start</button></div>`;bind(v);
 const say=(t,c='')=>{const b=v.querySelector('#say');b.textContent=t;b.className='bubble '+c};const add=(t,ok)=>{v.querySelector('#steps').insertAdjacentHTML('beforeend',`<div class="songrow"><span class="lvb" style="--c:${ok?'#7be0b8':'#ffd0d8'}">${ok?'✓':'!'}</span><span>${esc(t)}</span></div>`)};
 v.querySelector('#go').onclick=async e=>{e.currentTarget.hidden=true;audio();if(!await Mic.start()){say(micProblem(),'bad');return}S.cal.cents=0;Mic.reset();const d=Mic.det;
  const meter=v.querySelector('#m2 i');let phase='quiet',lv=[],t0=AU.ctx.currentTime,cents=[],seenC=0,onset=-1,chordHits={},other={};
  say('Step 1 of 3: stay quiet for 3 seconds…');
  Mic.fns.add(fr=>{meter.style.width=Math.max(0,Math.min(100,(fr.rms+70)*2.2))+'%';const now=AU.ctx.currentTime;
   if(phase==='quiet'){lv.push(fr.rms);if(now-t0>3){lv.sort((a,b)=>a-b);const noise=lv[Math.floor(lv.length*.8)];S.cal.gate=Math.max(-80,Math.min(-42,noise+8));Mic.reset();add(noise<-50?'The room is nice and quiet.':'The room is a bit noisy. Pip will still try; quieter is better.',noise<-50);phase='c';t0=now;say('Step 2 of 3: play middle C and hold it down.')}}
   else if(phase==='c'){if(fr.onset)onset=fr.time;if(onset>0&&fr.time-onset>.08){const so=d.sounding(fr,-12);if(so.some(m=>m%12===0)){const t=d.tune(fr,so.find(m=>m%12===0));if(t)cents.push(t.c)}else if(so.length){other[so[0]]=(other[so[0]]||0)+1}}
    if(cents.length>=25){cents.sort((a,b)=>a-b);const c=cents[cents.length>>1];S.cal.cents=Math.abs(c)<60?c:0;Mic.reset();add(Math.abs(c)<12?'Your piano is in tune.':`Your piano is ${Math.abs(Math.round(c))} cents ${c<0?'flat':'sharp'}. That is fine: Pip has adjusted.`,true);phase='ch';onset=-1;say('Step 3 of 3: play C, E and G together, as a chord.')}
    else{const o=Object.entries(other).sort((a,b)=>b[1]-a[1])[0];if(o&&o[1]>40){other={};say(`That sounded like ${mName(+o[0])}. Middle C is the white key just left of the two black keys in the middle.`,'bad')}}}
   else if(phase==='ch'){if(fr.onset){onset=fr.time;chordHits={}}if(onset>0&&fr.time-onset>.06&&fr.time-onset<1){for(const m of [60,64,67])if(d.present(fr,m,[60,64,67])||d.present(fr,m+12,[72,76,79])||d.present(fr,m-12,[48,52,55]))chordHits[m]=(chordHits[m]||0)+1;
     if([60,64,67].every(m=>chordHits[m]>=2)){S.cal.chords=true;fin('Pip heard all three notes of the chord.',true)}}
    if(onset>0&&fr.time-onset>1.2&&phase==='ch'){const miss=[60,64,67].filter(m=>!(chordHits[m]>=2));if(Object.keys(chordHits).length){if((S._tries=(S._tries||0)+1)>=3){S.cal.chords=false;fin(`Chords are hard to hear here (missed ${miss.map(mName).join(', ')}). Single notes will still work well.`,false)}else{onset=-1;say(`I didn't hear ${miss.map(mName).join(' and ')}. Press all three firmly together and try again.`,'bad')}}}}});
  function fin(t,ok){phase='done';S._tries=0;add(t,ok);S.cal.at=Date.now();save();Mic.fns.clear();say('All done! Pip is ready to listen.','good');v.querySelector('#steps').insertAdjacentHTML('afterend',`<button class="btn primary block" style="margin-top:12px" data-go="home">Let's play!</button>`);bind(v)}}}
// ---------- boot ----------
$('#home').onclick=()=>go('home');$('#gear').onclick=()=>go('grown');
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&AU.ctx&&AU.ctx.state!=='running')AU.ctx.resume()});
go('home');checkAll();
