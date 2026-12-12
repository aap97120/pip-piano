// Piano note detector: works on raw mono samples, no DOM. Used in the app and in Node tests.
const Det=(()=>{
function fftIn(re,im){const n=re.length;for(let i=1,j=0;i<n;i++){let b=n>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){let t=re[i];re[i]=re[j];re[j]=t;t=im[i];im[i]=im[j];im[j]=t}}
 for(let len=2;len<=n;len<<=1){const a=-2*Math.PI/len,wr=Math.cos(a),wi=Math.sin(a);for(let i=0;i<n;i+=len){let cr=1,ci=0;for(let k=0;k<len/2;k++){const p=i+k,q=p+len/2,tr=re[q]*cr-im[q]*ci,ti=re[q]*ci+im[q]*cr;re[q]=re[p]-tr;im[q]=im[p]-ti;re[p]+=tr;im[p]+=ti;const nr=cr*wr-ci*wi;ci=cr*wi+ci*wr;cr=nr}}}}
const hann={};function win(n){if(!hann[n]){const w=new Float32Array(n);for(let i=0;i<n;i++)w[i]=.5-.5*Math.cos(2*Math.PI*i/(n-1));hann[n]=w}return hann[n]}
const db=v=>20*Math.log10(v+1e-12);
function specDb(x,off,n){const re=new Float64Array(n),im=new Float64Array(n),w=win(n);for(let i=0;i<n;i++)re[i]=(x[off+i]||0)*w[i];fftIn(re,im);const m=new Float32Array(n/2);for(let i=0;i<n/2;i++)m[i]=db(Math.hypot(re[i],im[i])/n*4);return m}
const LOWN=52;const HK=[12,19,24,28,31,34,36,38,40,41,43,44];
const mf=(m,c=0)=>440*Math.pow(2,(m-69)/12+c/1200);
function create(sr,opt={}){
 const N=opt.N||4096,S=1024;const bin=sr/N;
 const st={cents:opt.cents||0,prevS:null,flux:[],lastOnset:-1,level:-100,nf:null,nr:null};
 function frame(buf,end,time){
  const sp=specDb(buf,end-N,N);const ss=specDb(buf,end-S,S);
  const lo=Math.max(2,Math.floor(55/bin)),hi=Math.floor(4500/bin);const arr=Array.prototype.slice.call(sp,lo,hi).sort((a,b)=>a-b);const floor=arr[arr.length>>1];
  // noise profile per bin: minimum of a smoothed spectrum, rising slowly (about 2.5 dB/s)
  const half=sp.length;if(!st.nf){st.nf=new Float32Array(half).fill(-200)}const nf=st.nf;
  // skip learning while any part of the window is digital silence (mic still starting), or the profile gets stuck too low
  let e1=0,e2=0;for(let i=end-N;i<end-N+1024;i++)e1+=(buf[i]||0)*(buf[i]||0);for(let i=end-1024;i<end;i++)e2+=(buf[i]||0)*(buf[i]||0);const live=e1>1e-9&&e2>1e-9;
  if(live)for(let i=2;i<hi+8&&i<half-2;i++){let pw=0;for(let k=-2;k<=2;k++)pw+=Math.pow(10,sp[i+k]/10);const sm=10*Math.log10(pw/5);if(nf[i]===-200||sm<nf[i])nf[i]=sm;else nf[i]+=0.04}
  // spectral peaks with interpolated frequency: must be narrow (tonal) and well above the noise profile
  const peaks=[];let maxDb=-200;const NF=opt.nfMargin??18,PR=opt.prom??8;
  for(let i=lo;i<(live?hi:lo);i++){const b=sp[i];if(b>sp[i-1]&&b>=sp[i+1]&&b>floor+9&&b>nf[i]+NF&&b-Math.max(Math.min(sp[i-1],sp[i-2],sp[i-3],sp[i-4]),Math.min(sp[i+1],sp[i+2],sp[i+3],sp[i+4]))>PR){const a=sp[i-1],c=sp[i+1],d=a-2*b+c,p=d?.5*(a-c)/d:0;const lv=b-.25*(a-c)*p;peaks.push({f:(i+p)*bin,db:lv});if(lv>maxDb)maxDb=lv}}
  let e=0;for(let i=end-S;i<end;i++)e+=buf[i]*buf[i];const rms=db(Math.sqrt(e/S));st.level=rms;if(st.nr===null||rms<st.nr)st.nr=rms;else st.nr+=0.04;
  // spectral flux on short window (dB rises above max-55), peak-picked one frame late
  let fl=0;const ref=st.prevS,sb=sr/S,top=Math.floor(10000/sb);
  if(ref){let mx=-200;for(let i=2;i<top;i++)if(ss[i]>mx)mx=ss[i];const f2=mx-55;for(let i=2;i<top;i++){const a=Math.max(ss[i],f2),b=Math.max(ref[i],f2);if(a>b)fl+=a-b}}st.prevS=ss;
  const H=st.flux;let onset=false;
  if(H.length>=3){const prev=H[H.length-1];const w=H.slice(-13,-1).sort((a,b)=>a-b);const th=w[w.length>>1]*(opt.fluxK??1.5)+(opt.fluxD??10);
   if(prev>th&&prev>=fl&&st.pr>(opt.gate??-75)&&st.pr>st.nr+(opt.rise??-99)&&time-st.lastOnset>0.08){onset=true;st.lastOnset=time-st.hop}}
  H.push(fl);if(H.length>40)H.shift();st.hop=time-(st.t||time);st.t=time;st.pr=rms;
  return{peaks,floor,maxDb,rms,onset,onsetT:st.lastOnset,flux:fl,time}}
 // level (dB) of the spectral peak within 40 cents of f, or -200
 function at(fr,f){let best=-200;for(const p of fr.peaks){if(Math.abs(1200*Math.log2(p.f/f))<40&&p.db>best)best=p.db}return best}
 function dev(fr,f){let best=-200,c=null;for(const p of fr.peaks){const x=1200*Math.log2(p.f/f);if(Math.abs(x)<40&&p.db>best){best=p.db;c=x}}return c}
 function noteDb(fr,m){const f=mf(m,st.cents);const h1=at(fr,f),h2=at(fr,2*f),h3=at(fr,3*f);return{c:dev(fr,m<LOWN?2*f:f),h1,h2,h3,a1:h1-fr.floor,a2:h2-fr.floor,rel:h1-fr.maxDb,rel2:h2-fr.maxDb,lv:m<LOWN?Math.max(h1,h2):h1}}
 function present(fr,m,expected){const v=noteDb(fr,m);
  const strong=m<LOWN?(v.a2>15&&v.rel2>-26):(v.a1>15&&v.rel>-26);
  if(!strong)return false;
  // is this only a harmonic of a lower, louder sounding note that is not expected?
  for(const k of HK){const s=m-k;if(s<28)break;if(expected&&expected.some(x=>(x-s)%12===0))continue;const sv=noteDb(fr,s);if(sv.a1>12&&sv.h1>=v.h1-4&&sv.rel>-25)return false}
  return true}
 // which notes are sounding (fundamentals), lowest first, harmonics removed
 function sounding(fr,minRel=-26,lo=40,hi=96){const out=[];for(let m=lo;m<=hi;m++){if(present(fr,m,out)&&noteDb(fr,m)[m<LOWN?'rel2':'rel']>minRel)out.push(m)}
  return out.filter(m=>!out.some(s=>s<m&&HK.includes(m-s)&&noteDb(fr,s).h1>=noteDb(fr,m).h1-4))}
 // cents offset of the fundamental near note m (for tuning check)
 function tune(fr,m){const f=mf(m,0);let best=null;for(const p of fr.peaks){const c=1200*Math.log2(p.f/f);if(Math.abs(c)<70&&(!best||p.db>best.db))best={c,db:p.db}}return best}
 return{frame,present,sounding,noteDb,tune,st,N,S}}
return{create,mf,db}})();
if(typeof module!=='undefined')module.exports=Det;
