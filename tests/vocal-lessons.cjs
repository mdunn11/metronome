const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const ctx=vm.createContext({});vm.runInContext(fs.readFileSync('dist/vocal-lessons.js','utf8'),ctx);const V=vm.runInContext('VocalLessons',ctx);
assert(V.topics.some(t=>t.id==='power'));assert.equal(V.specificWarmups.length,15);assert.equal(V.specificCooldowns.length,5);assert.equal(new Set(V.exercises.map(e=>e.id)).size,V.exercises.length);
assert.equal(V.noteName(60),'C4');assert.equal(V.noteName(57),'A3');assert.equal(V.solfege(63,60,'movable','naturalMinor'),'me');assert.equal(V.solfege(68,60,'movable','naturalMinor'),'le');assert.equal(V.solfege(71,60,'movable','harmonicMinor'),'ti');assert.equal(V.solfege(60,62,'fixed','major'),'do');assert.equal(V.solfege(62,62,'movable','major'),'do');
const named=options=>V.sequence({exercise:'scale',direction:'up',low:24,high:96,...options}).notes.map(n=>n.name);
assert(named({root:64,rootName:'E',scale:'major'}).includes('D♯5'));assert(!named({root:64,rootName:'E',scale:'major'}).includes('E♭5'));
assert(named({root:61,rootName:'Db',scale:'major'}).includes('G♭4'));assert(!named({root:61,rootName:'Db',scale:'major'}).includes('F♯4'));
assert(named({root:61,rootName:'C#',scale:'major'}).includes('E♯4'));assert(named({root:61,rootName:'C#',scale:'major'}).includes('B♯4'));
assert.equal(V.spellNote(59,59,'major','Cb'),'C♭4');assert.equal(V.spellNote(60,61,'major','C#'),'B♯3');
const five=V.sequence({exercise:'fiveNote',root:60,scale:'naturalMinor',low:60,high:67});assert.equal(five.notes.length,9);assert.equal(five.notes[2].syllable,'me');assert.equal(Math.max(...five.notes.map(n=>n.midi)),67);
let checked=0;
for(const exercise of V.exercises)for(const scale of Object.keys(V.scales))for(const genre of Object.keys(V.genres))for(let key=0;key<12;key++)for(const direction of ['up','down','upDown']){
 const p=V.sequence({root:60+key,exercise:exercise.id,scale,genre,direction,low:48,high:84});
 if(exercise.unpitched){assert.equal(p.unpitched,true);assert.equal(p.notes.length,0);}else{assert(p.notes.length);assert.equal((p.root-60-key)%12,0);for(const note of p.notes){assert(note.midi>=48&&note.midi<=84);assert(Number.isFinite(note.beats)&&note.beats>0);assert(note.syllable&&note.name);}}
 checked++;
}
assert.equal(V.sequence({root:60,exercise:'scale',low:60,high:64}).notes.length,0,'octave scale must not exceed a small comfortable range');assert.match(V.sequence({root:60,exercise:'scale',low:60,high:64}).warning,/does not fit/);
assert.equal(V.sequence({low:72,high:48}).notes.length,0);assert.equal(V.sequence({low:0,high:120}).notes.length,0);
const octave=V.sequence({exercise:'nayMum',octave:true,root:60,low:60,high:72});assert.equal(Math.max(...octave.notes.map(n=>n.midi)),72);const fifth=V.sequence({exercise:'nayMum',root:60,low:60,high:67});assert.equal(Math.max(...fifth.notes.map(n=>n.midi)),67);assert.equal(V.sequence({exercise:'nayMum',octave:true,root:60,low:60,high:67}).notes.length,0);
const down=V.sequence({exercise:'interval',interval:7,direction:'down',root:60,low:48,high:72});assert.equal(down.notes[0].midi-down.notes[1].midi,7);
const minor=V.sequence({exercise:'genre',genre:'worship',scale:'naturalMinor',root:60,low:48,high:72});assert(minor.notes.some(n=>n.syllable==='me'));assert(!minor.notes.some(n=>n.midi===64));
const warm=V.routines.find(r=>r.id==='phasedWarmup'),cool=V.routines.find(r=>r.id==='fivePartCooldown');assert.equal(warm.blocks.reduce((s,b)=>s+b.seconds,0),600);assert.equal(cool.blocks.reduce((s,b)=>s+b.seconds,0),180);for(const exercise of V.specificWarmups)assert(warm.blocks.some(b=>b.exercise===exercise.id));for(const exercise of V.specificCooldowns)assert(cool.blocks.some(b=>b.exercise===exercise.id));
const power=V.routines.find(r=>r.id==='powerEase');assert.equal(power.blocks.reduce((s,b)=>s+b.seconds,0),480);assert(power.blocks.some(b=>b.exercise==='rest'));
for(const topic of V.topics)for(const field of ['title','cue','practice','check','advance'])assert(topic[field]);
console.log(`Vocal lessons: ${checked} bounded scale/style/exercise plans, solfège, minor patterns, optional octave, intervals and phased routine coverage passed.`);
