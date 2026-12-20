const Song=(()=>{
const spec=(offset,type,roman,degree)=>({offset,type,roman,degree});
function vamps(mode){const m=mode==='minor';return [
{id:'oneFour',name:m?'Minor vamp · i–iv':'Gospel vamp · I–IV',chords:[spec(0,m?'minor':'major',m?'i':'I',1),spec(5,m?'m7':'maj7',m?'iv7':'IVmaj7',4)]},
{id:'turnaround',name:m?'Minor vamp · i–VI–iiø–V':'Gospel vamp · I–vi–ii–V',chords:[spec(0,m?'m7':'maj7',m?'i7':'Imaj7',1),spec(m?8:9,m?'maj7':'m7',m?'VImaj7':'vi7',6),spec(2,m?'halfDim':'m7',m?'iiø7':'ii7',2),spec(7,m?'alt':'seven',m?'V7♭9':'V7',5)]},
{id:'suspended',name:m?'Minor worship vamp · i–VI–VII':'Worship vamp · I–IV–Vsus',chords:[spec(0,m?'m9':'add9',m?'i9':'Iadd9',1),spec(m?8:5,'maj7',m?'VImaj7':'IVmaj7',m?6:4),spec(m?10:7,m?'major':'sevenSus',m?'VII':'V7sus4',m?7:5)]}
];}
function reentries(mode,id){const m=mode==='minor',tonic=spec(0,m?'m9':'maj7',m?'i9':'Imaj7',1),ii=spec(2,m?'halfDim':'m7',m?'iiø7':'ii7',2),v=spec(7,m?'alt':'seven',m?'V7♭9':'V7',5);
if(id==='tonic')return [tonic];if(id==='plagal')return [spec(5,m?'m7':'major',m?'iv7':'IV',4),spec(m?7:5,m?'seven':'m6',m?'V7':'iv6',m?5:4),tonic];if(id==='gospel')return [spec(m?3:4,m?'maj7':'m7',m?'IIImaj7':'iii7',3),spec(m?8:9,m?'maj7':'seven',m?'VImaj7':'VI7',6),ii,v,tonic];return [ii,v,tonic];}
function turnarounds(mode,id){const m=mode==='minor',ii=spec(2,m?'halfDim':'m7',m?'iiø7':'ii7',2),v=spec(7,m?'alt':'seven',m?'V7♭9':'V7',5);if(id==='dominant')return [ii,v];if(id==='passing')return [spec(0,m?'m6':'six',m?'i6':'I6',1),spec(1,'dim7','♯i°7',1),ii,v];if(id==='amen')return [spec(5,m?'m7':'major',m?'iv7':'IV',4),spec(m?8:5,m?'maj7':'m6',m?'VImaj7':'iv6',m?6:4),v];return [spec(0,m?'m7':'maj7',m?'i7':'Imaj7',1),spec(m?8:9,m?'maj7':'m7',m?'VImaj7':'vi7',6),ii,v];}
function route(key,mode,shift){if(!shift)return [key];const count=12/(shift===2?2:1);return Circle.route(key,mode,shift).slice(0,count);}
function build({key,mode='major',verse,vampId='oneFour',verseRepeats=1,vampRepeats=2,breakBars=4,reentry='pickup',turnaround='home',destination='vamp',shift=0,pace=1,beats=4}){
const keys=route(key,mode,Number(shift)),steps=[];const vamp=vamps(mode).find(v=>v.id===vampId)||vamps(mode)[0];let cursor=0;
const add=s=>{steps.push({...s,start:cursor});cursor+=s.duration;};
const section=(tonic,chords,phase,repeats,block)=>{for(let repeat=0;repeat<repeats;repeat++)for(const chord of chords)add({...Music.chord(tonic,chord),key:tonic,kind:'chord',phase,repeat,block,duration:pace*beats});};
section(key,verse.chords,'Verse',verseRepeats,-1);section(key,vamp.chords,'Vamp',vampRepeats,-1);const loopStart=cursor;
keys.forEach((tonic,block)=>{const target=keys[(block+1)%keys.length],pickup=reentries(mode,reentry);for(let bar=0;bar<breakBars;bar++)add({kind:'rest',name:'A cappella',key:tonic,phase:'A cappella break',block,duration:beats,breakBar:bar+1,breakBars,ready:bar===breakBars-1,reentryName:Music.chord(tonic,pickup[0]).name});
section(tonic,pickup,'Re-entry',1,block);section(target,turnarounds(mode,turnaround),'Turnaround',1,block);
add({...Music.chord(target,spec(0,mode==='minor'?'minor':'major',mode==='minor'?'i · arrival':'I · arrival',1)),kind:'chord',key:target,fromKey:tonic,phase:target===tonic?'Home arrival':'New-key arrival',block,duration:pace*beats});
if(destination!=='vamp')section(target,verse.chords,'Verse',verseRepeats,block);
if(destination!=='verse')section(target,vamp.chords,'Vamp',vampRepeats,block);
});return {keys,steps,loopStart,totalBeats:cursor,loopBeats:cursor-loopStart};}
function at(plan,pulse){const logical=pulse<plan.totalBeats?pulse:plan.loopStart+(pulse-plan.loopStart)%plan.loopBeats;let lo=0,hi=plan.steps.length-1;while(lo<hi){const mid=Math.ceil((lo+hi)/2);if(plan.steps[mid].start<=logical)lo=mid;else hi=mid-1;}const step=plan.steps[lo];return {step,index:lo,logical,round:pulse<plan.loopStart?0:Math.floor((pulse-plan.loopStart)/plan.loopBeats)+1,start:logical===step.start,beats:step.duration,beatWithin:logical-step.start};}
return {vamps,reentries,turnarounds,route,build,at};
})();
