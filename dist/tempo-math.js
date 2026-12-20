/* Pulse estimates are hypotheses: meter and half/double interpretation require a listener. */
const TempoMath=(()=>{
'use strict';
const median=xs=>{const a=xs.slice().sort((a,b)=>a-b),m=Math.floor(a.length/2);return a.length%2?a[m]:(a[m-1]+a[m])/2;};
function taps(times){if(!Array.isArray(times)||times.length<4)return null;const gaps=times.slice(1).map((t,i)=>t-times[i]);if(gaps.some(g=>!Number.isFinite(g)||g<200||g>3000))return null;const center=median(gaps),good=gaps.filter(g=>Math.abs(g-center)<=center*.22);if(good.length<3||good.length<gaps.length*.7)return null;const mean=good.reduce((a,b)=>a+b,0)/good.length,spread=Math.sqrt(good.reduce((s,v)=>s+(v-mean)**2,0)/good.length)/mean;return {bpm:60000/mean,confidence:spread<.04?'Steady taps':spread<.12?'Some tap variation':'Variable taps',count:times.length};}
function estimate(points){
 if(!Array.isArray(points)||points.length<100)return null;
 const clean=points.filter(p=>p&&Number.isFinite(p.time)&&Number.isFinite(p.value)&&p.value>=0);
 if(clean.length!==points.length||clean.some((p,i)=>i&&p.time<=clean[i-1].time))return null;
 const first=clean[0].time,span=clean.at(-1).time-first;
 if(span<8||span>25)return null;
 // Long scheduling gaps invalidate a captured segment rather than inventing missing pulses.
 if(clean.some((p,i)=>i&&p.time-clean[i-1].time>.25))return null;
 const rate=50,n=Math.floor(span*rate),raw=[];let at=0;
 for(let i=0;i<n;i++){const t=first+i/rate;while(at<clean.length-2&&clean[at+1].time<t)at++;const a=clean[at],b=clean[at+1],f=(t-a.time)/(b.time-a.time);raw.push(a.value+(b.value-a.value)*f);}
 const mean=raw.reduce((a,b)=>a+b,0)/n,sd=Math.sqrt(raw.reduce((s,x)=>s+(x-mean)**2,0)/n);
 if(!Number.isFinite(sd)||sd<1e-6)return null;
 const floor=median(raw)+sd*.15,x=raw.map(v=>Math.max(0,v-floor));let peaks=0,last=-100;
 for(let i=1;i<n-1;i++)if(x[i]>sd*.5&&x[i]>=x[i-1]&&x[i]>x[i+1]&&i-last>5){peaks++;last=i;}
 if(peaks<5)return null;
 const y=x.map((_,i)=>(x[Math.max(0,i-2)]+2*x[Math.max(0,i-1)]+3*x[i]+2*x[Math.min(n-1,i+1)]+x[Math.min(n-1,i+2)])/9);
 const correlations=new Map();
 function corr(lag){let dot=0,a=0,b=0;for(let i=lag;i<n;i++){dot+=y[i]*y[i-lag];a+=y[i]**2;b+=y[i-lag]**2;}return a&&b?dot/Math.sqrt(a*b):0;}
 for(let lag=12;lag<=150;lag++)correlations.set(lag,corr(lag));
 const candidates=[];
 for(let lag=13;lag<150;lag++){const c=correlations.get(lag),bpm=3000/lag;if(bpm<40||bpm>240||c<.22||c<correlations.get(lag-1)||c<correlations.get(lag+1))continue;const family=corr(lag*2),prior=bpm>=65&&bpm<=165?1:.94;candidates.push({lag,bpm,correlation:c,score:c*(.85+.15*family)*prior});}
 if(!candidates.length)return null;candidates.sort((a,b)=>b.score-a.score);const near=candidates.filter(c=>c.score>=candidates[0].score*.85);near.sort((a,b)=>(b.bpm>=65&&b.bpm<=165?1:0)-(a.bpm>=65&&a.bpm<=165?1:0)||a.lag-b.lag);const best=near[0],background=median([...correlations.values()]);
 if(best.correlation-background<.13)return null;
 return {bpm:Math.round(best.bpm),confidence:best.correlation>.65?'Strong periodic signal':best.correlation>.4?'Moderate periodic signal':'Weak periodic signal',peaks,seconds:span,alternatives:[best.bpm/2,best.bpm*2].filter(b=>b>=20&&b<=300).map(Math.round)};
}
function convert(bpm,unit='pulse',denominator=4){const d=Number(denominator);return unit==='dottedQuarter'?bpm*d*3/8:bpm;}
return {taps,estimate,convert};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=TempoMath;
