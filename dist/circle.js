const Circle=(()=>{
const minorNames=['C','C#','D','Eb','E','F','F#','G','G#','A','Bb','B'];
function route(start,mode='major',direction=7){const names=mode==='minor'?minorNames:Music.keys;return Array.from({length:12},(_,i)=>i===0?start:names[Music.mod(Music.pc(start)+i*Number(direction))]);}
function bridge(target,mode){return [
{...Music.chord(target,{offset:2,degree:2,type:mode==='minor'?'halfDim':'m7',roman:mode==='minor'?'iiø7 → next key':'ii7 → next key'}),phase:'Passing chord',key:target,kind:'chord'},
{...Music.chord(target,{offset:7,degree:5,type:mode==='minor'?'alt':'seven',roman:mode==='minor'?'V7♭9 → next key':'V7 → next key'}),phase:'Modulation chord',key:target,kind:'chord'}];}
function scaleCycle(key,id,closed=false){const up=Music.scale(key,id);return [...up,{...up[0],midi:up[0].midi+12},...up.slice(1).reverse(),...(closed?[up[0]]:[])].map(s=>({...s,key,kind:'note',phase:'Scale'}));}
function build({key,mode,direction,pattern,scaleId,kind,repeats=1,pace=1,beats=4,bridgeBars=1}){
const keys=route(key,mode,direction),steps=[];keys.forEach((tonic,keyIndex)=>{const next=keys[(keyIndex+1)%12];let segment=[];
for(let repeat=0;repeat<repeats;repeat++){
if(kind==='scale'){const cycle=scaleCycle(tonic,scaleId,true).map(s=>({...s,duration:pace,repeat}));const length=cycle.reduce((sum,s)=>sum+s.duration,0);cycle[cycle.length-1].duration+=(beats-length%beats)%beats;segment.push(...cycle);}
else{
// Explicit tonic arrival makes V of the new key resolve even when a chosen loop starts on vi or ii.
segment.push({...Music.chord(tonic,{offset:0,degree:1,type:mode==='minor'?'minor':'major',roman:mode==='minor'?'i · arrival':'I · arrival'}),key:tonic,kind:'chord',phase:'Tonic arrival',duration:pace*beats,repeat});
segment.push(...pattern.chords.map(spec=>({...Music.chord(tonic,spec),key:tonic,kind:'chord',phase:'Progression',duration:pace*beats,repeat})));}
}
segment.push(...bridge(next,mode).map(s=>({...s,duration:bridgeBars*beats})));steps.push(...segment.map(s=>({...s,keyIndex,fromKey:tonic,nextKey:next})));});
let cursor=0;steps.forEach(s=>{s.start=cursor;cursor+=s.duration;});return {keys,steps,totalBeats:cursor};}
function at(plan,pulse){const position=pulse%plan.totalBeats;let lo=0,hi=plan.steps.length-1;while(lo<hi){const mid=Math.ceil((lo+hi)/2);if(plan.steps[mid].start<=position)lo=mid;else hi=mid-1;}return {index:lo,round:Math.floor(pulse/plan.totalBeats)};}
return {route,bridge,scaleCycle,build,at};
})();
