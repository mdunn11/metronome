const LeftHand=(()=>{
const exercises={hold:'Held left-hand chords',rootFifth:'Root–fifth bass',walk:'Gospel walking bass',alternate:'Bass → chord alternation',coordinate:'LH held chord + RH moving notes',tritone:'Simple tritone hold',tritoneChromatic:'Chromatic tritone pairs',tritoneShell:'Chromatic dominant-7 shells',tritoneResolve:'Gospel tritone → tonic resolution'};
const midiLabel=(name,midi)=>{const natural={C:0,D:2,E:4,F:5,G:7,A:9,B:11}[name[0]],accidental=[...name.slice(1)].reduce((n,c)=>n+(c==='#'?1:c==='b'?-1:0),0);return name+(Math.round((midi-natural-accidental)/12)-1);};
function voicing(chord,shape,previous,center=52){const t=Music.types[chord.type],seventh=t.degrees.findIndex(d=>d===7),ints=shape==='shell'&&seventh>=0?[0,t.ints[1],t.ints[seventh]]:t.ints.slice(0,3);const pcs=ints.map(n=>Music.mod(Music.pc(chord.root)+n));let best,score=Infinity;
for(const base of [24,36,48,60])for(let inversion=0;inversion<3;inversion++){const original=ints.map(n=>base+Music.pc(chord.root)+n),notes=[...original.slice(inversion),...original.slice(0,inversion).map(n=>n+12)].sort((a,b)=>a-b);if(notes[0]<28||notes.at(-1)>65||notes.at(-1)-notes[0]>12)continue;const cost=previous?notes.reduce((s,n,i)=>s+Math.abs(n-previous[i]),0):Math.abs(notes.reduce((s,n)=>s+n,0)/3-center);if(cost<score){best=notes;score=cost;}}
return best||pcs.map(p=>48+p).sort((a,b)=>a-b);}
function noteName(chord,midi){const p=Music.mod(midi),index=chord.pcs.indexOf(p);return index>=0?chord.notes[index]:Music.keys[p];}
function buildTritones({key,mode='major',exercise='tritone',bars=1,beats=4,noteBeats=1,register=36,direction='both'}){
const steps=[],chords=[];let cursor=0;
const add=(harmony,midis,names,duration,tip,resolve=false)=>{const group=steps.length;const parts=[{hand:'left',midis,beats:duration,hold:true}],sustains=[{hand:'left',midis}];steps.push({kind:'note',leftHand:true,tritone:true,key:harmony.key,name:resolve?'Release into the tonic':'Hold the two-note tritone',harmony,announce:true,group,groupOffset:0,groupBeats:duration,start:cursor,duration,midis,midi:midis[0],noteLabels:names,leftMidis:midis,rightMidis:[],leftLabels:midis.map((m,i)=>midiLabel(names[i],m)),rightLabels:[],leftFingers:resolve?'5–2':'5–1',rightFingers:'',parts,sustains,phase:exercises[exercise],tip});cursor+=duration;chords.push(harmony);};
const tonic=Number(register)+Music.pc(key);
if(exercise==='tritoneResolve'){
const dominant={...Music.chord(key,{offset:7,degree:5,type:'seven',roman:'V7'}),key,kind:'chord'},home={...Music.chord(key,{offset:0,degree:1,type:mode==='minor'?'minor':'major',roman:mode==='minor'?'i':'I'}),key,kind:'chord'};
const target=tonic+12,tip='Hear the dominant third rise to the tonic and its seventh fall to the tonic third. In minor the falling voice moves a whole step. Reposition gently as you resolve.';
add(dominant,[target-1,target+5],[dominant.notes[1],dominant.notes[3]],bars*beats,tip);add(home,[target,target+(mode==='minor'?3:4)],[home.notes[0],home.notes[1]],bars*beats,tip,true);
}else{
let moves=[0];if(exercise!=='tritone'){moves=direction==='down'?Array.from({length:13},(_,i)=>-i):direction==='up'?Array.from({length:13},(_,i)=>i):[...Array.from({length:13},(_,i)=>i),...Array.from({length:11},(_,i)=>11-i)];}
for(const delta of moves){const root=delta===0?key:Music.keys[Music.mod(Music.pc(key)+delta)],base=tonic+delta;
if(exercise==='tritoneShell'){const h={...Music.chord(root,{offset:0,degree:1,type:'seven',roman:'7 shell'}),key,kind:'chord'};add(h,[base+4,base+10],[h.notes[1],h.notes[3]],noteBeats,'Play only the third and flat seventh of each named dominant chord. Move both voices together by one semitone. Chord numbers refer to your starting key.');}
else{const upper=Music.spell(root,6,4),h={kind:'interval',interval:true,key:root,root,upper,name:root+'–'+upper+' tritone'};add(h,[base,base+6],[root,upper],exercise==='tritone'?bars*beats:noteBeats,'A tritone spans six semitones. Move both notes by the same half step, keeping the distance unchanged. For interval number calls, each pair uses its lower note as 1.');}}
}
return {steps,chords,totalBeats:cursor};
}
function build({key,pattern,exercise='hold',bars=1,beats=4,noteBeats=1,shape='triad',register=36,rightSupport=false,mode='major',direction='both'}){
if(exercise.startsWith('tritone'))return buildTritones({key,mode,exercise,bars,beats,noteBeats,register,direction});
const steps=[];let cursor=0,previous=null;const chords=pattern.chords.map(spec=>({...Music.chord(key,spec),key,kind:'chord'}));
chords.forEach((chord,group)=>{const span=bars*beats,bass=Number(register)+Music.pc(chord.root),lh=voicing(chord,shape,previous,exercise==='alternate'?bass+7:52);previous=lh;const rh=Music.types[chord.type].ints.slice(0,3).map(n=>60+Music.pc(chord.root)+n),next=chords[(group+1)%chords.length],approach=Number(register)+Music.pc(next.root)-1;
const sustainedLeft=exercise==='hold'||exercise==='coordinate',sustainedRight=!sustainedLeft&&exercise!=='alternate'&&rightSupport;
const pace=exercise==='hold'?span:exercise==='coordinate'?1:noteBeats,count=Math.ceil(span/pace);
for(let event=0,offset=0;offset<span;event++,offset+=pace){const duration=Math.min(pace,span-offset),parts=[],sustains=[];let left=[],right=[],fingers='',rightFingers='',action='';
if(sustainedLeft){left=lh;sustains.push({hand:'left',midis:lh});fingers='5–3–1';if(offset===0)parts.push({hand:'left',midis:lh,beats:span,hold:true});if(exercise==='coordinate'){const index=[0,1,2,1][event%4];right=[rh[index]];rightFingers=String([1,2,3,2][event%4]);parts.push({hand:'right',midis:right,beats:duration});action='Hold LH · move RH';}else action='Hold, then release at the chord change';}
else if(exercise==='alternate'){if(event%2===0){left=[event%4===0?bass:bass+Music.types[chord.type].ints[2]];fingers=event%4===0?'5':'1';action='Play the bass';}else{left=lh;fingers='5–3–1';action='Answer with the chord';}parts.push({hand:'left',midis:left,beats:duration});}
else{if(exercise==='rootFifth'){left=[event%2===0?bass:bass+Music.types[chord.type].ints[2]];fingers=event%2===0?'5':'1';action='Root and fifth · steady pulse';}else{const index=event===count-1&&count>1?3:event%3;left=[[bass,bass+Music.types[chord.type].ints[1],bass+Music.types[chord.type].ints[2],approach][index]];fingers=String([5,3,1,2][index]);action=index===3?'Chromatic approach to the next root':'Walk the chord tones';}parts.push({hand:'left',midis:left,beats:duration});}
if(sustainedRight){right=rh;rightFingers='1–3–5';sustains.push({hand:'right',midis:rh});if(offset===0)parts.push({hand:'right',midis:rh,beats:span,hold:true});}
const midis=[...left,...right],names=midis.map(m=>noteName(chord,m));steps.push({kind:'note',leftHand:true,key,name:action,harmony:chord,announce:offset===0,group,groupOffset:offset,groupBeats:span,start:cursor,duration,midis,midi:midis[0],noteLabels:names,leftMidis:left,rightMidis:right,leftLabels:left.map(m=>midiLabel(noteName(chord,m),m)),rightLabels:right.map(m=>midiLabel(noteName(chord,m),m)),leftFingers:fingers,rightFingers,parts,sustains,phase:exercises[exercise]});cursor+=duration;}
});return {steps,totalBeats:cursor,chords};}
function at(plan,pulse){const logical=pulse%plan.totalBeats;let lo=0,hi=plan.steps.length-1;while(lo<hi){const mid=Math.ceil((lo+hi)/2);if(plan.steps[mid].start<=logical)lo=mid;else hi=mid-1;}const step=plan.steps[lo];return {step,index:lo,round:Math.floor(pulse/plan.totalBeats),logical,start:logical===step.start,beats:step.duration,beatWithin:logical-step.start};}
return {exercises,voicing,build,at,buildTritones};
})();
