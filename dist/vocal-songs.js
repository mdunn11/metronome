/* Original short songs for singing, phrasing and warmup variety. No third-party lyrics or melodies. */
const VocalSongs=(()=>{
'use strict';
const phrase=(label,offsets,beats,words)=>({label,notes:offsets.map((offset,i)=>({offset,beats:beats[i],lyric:words[i]}))});
const complexities=[{id:1,label:'Simple',description:'Learn the plain melody and words with clear, comfortable phrasing.'},{id:2,label:'Developing',description:'Add a few offbeat entries and small phrase-ending melismas, staying in the same comfortable pitch range.'},{id:3,label:'More complex',description:'Try short melodic turns, more notes per syllable and varied rhythms. The pitch range and volume goal stay the same.'}];
const catalog=[
{id:'lightForTheJourney',title:'Light for the Journey',style:'gospel',scale:'major',description:'An original eight-bar call-and-response song. Let the response settle naturally; begin at a comfortable volume before adding expression.',beatsPerBar:4,pickupBeats:0,phrases:[
phrase('Call · light for the road',[0,2,4,4,5,7,4],[.5,.5,1,1,1,2,2],['Light','for','the','road,','lead','me','on.']),
phrase('Response · step by step',[5,4,2,0,2,0],[1,1,1,1,1,3],['Step','by','step,','I','will','sing.']),
phrase('Call · through the night',[0,2,4,5,7,5,4],[1,1,1,1,1,1,2],['When','the','night','is','long','and','still,']),
phrase('Response · home',[4,5,7,5,4,2,0],[1,.5,.5,1,1,1,3],['Hope','will','rise','and','lead','me','home.'])]},
{id:'takeYourTime',title:'Take Your Time',style:'jazz',scale:'major',description:'An original eight-bar jazz-inspired song with light syncopation. Count the offbeat entries first. The guide uses written rhythms, not a full jazz backing band.',beatsPerBar:4,pickupBeats:0,phrases:[
phrase('A · morning',[0,4,5,7,5,4,2,0],[.5,1,.5,1,1,1,1,2],['Take','your','time,','let','the','morn-','ing','shine.']),
phrase('A answer · the beat',[2,4,7,5,4,2,0],[.5,.5,1,1,1,1,3],['Let','that','qui-','et','beat','be','mine.']),
phrase('B · find your way',[4,4,5,7,5,4,2],[1,.5,.5,1,1,2,2],['Breathe','a','while,','then','find','your','way.']),
phrase('A ending · one more song',[4,5,7,5,4,2,0],[.5,.5,1,1,1,1,3],['One','more','song','be-','fore','the','day.'])]},
{id:'easyRoad',title:'Easy Road',style:'blues',scale:'blues',description:'An original eight-bar blues-inspired song with a repeated idea and a contrasting answer. The blue fifth is a gentle passing pitch; bends, grit and growls are not required.',beatsPerBar:4,pickupBeats:0,phrases:[
phrase('A · take it slow',[0,3,5,5,6,7,5],[1,.5,.5,1,1,1,3],["I've",'got','time','to','take','it','slow.']),
phrase('A repeat · yes',[0,0,3,5,5,6,7,5],[.5,.5,.5,.5,1,1,1,3],['Yes,',"I've",'got','time','to','take','it','slow.']),
phrase('B · let it fall',[7,5,3,0,3,5,3],[1,1,1,1,1,1,2],['Let','that','weight','fall','from','my','hands.']),
phrase('Answer · easy steps',[5,6,7,5,3,3,0],[.5,.5,1,1,1,1,3],['Ea-','sy','steps','will','take','me','home.'])]},
{id:'inThisQuietPlace',title:'In This Quiet Place',style:'worship',scale:'major',description:'An original eight-bar worship song with an easy rise and a clear final cadence. Plan a comfortable breath between phrases; sustain vowels and release final consonants gently.',beatsPerBar:4,pickupBeats:0,phrases:[
phrase('A · quiet place',[0,2,4,4,5,4,2],[1,1,.5,.5,1,1,3],['In','this','qui-','et','place,','I','sing.']),
phrase('A answer · grace',[0,2,4,5,7,4,2],[1,1,1,1,1,1,2],['Grace','will','meet','me','where','I','am.']),
phrase('B · you are near',[4,5,7,7,5,4,2],[1,1,1,1,.5,.5,3],['You','are','near','through','ev-','ry','day.']),
phrase('Ending · lead me home',[4,5,7,5,4,2,0],[1,1,1,1,1,1,2],['Hold','my','heart','and','lead','me','home.'])]}
].map(song=>{const offsets=song.phrases.flatMap(p=>p.notes.map(n=>n.offset)),minOffset=Math.min(...offsets),maxOffset=Math.max(...offsets);return {...song,source:'Original Tempo Rise song · newly written words and melody.',sourceType:'original',minOffset,maxOffset,span:maxOffset-minOffset,bars:8,lyrics:song.phrases.map(p=>p.notes.map(n=>n.lyric).join(' ').replace(/- /g,'')).join('\n')};});
function variation(song,phrase,complexity){
const pitches=song.scale==='blues'?[0,3,5,6,7]:[0,2,4,5,7];
let notes=phrase.notes.map(n=>({...n}));if(complexity===1)return notes;
// Move one early entry off the beat, conserving the two notes' combined duration.
const pair=notes.findIndex((n,i)=>i<notes.length-2&&n.beats>=1&&notes[i+1].beats>=1);
if(pair>=0){const shift=complexity===2?.5:.25;notes[pair].beats-=shift;notes[pair+1].beats+=shift;}
if(complexity===2){const last=notes.length-1,n=notes[last],idx=pitches.indexOf(n.offset),neighbor=idx===pitches.length-1?pitches[idx-1]:pitches[Math.max(0,idx)+1];if(n.beats>=1.5)notes.splice(last,1,{...n,beats:n.beats-1},{offset:neighbor,beats:.5,lyric:'—',melisma:true},{offset:n.offset,beats:.5,lyric:'—',melisma:true});}
else {notes=notes.flatMap(n=>{if(n.beats<1.5)return [n];const idx=pitches.indexOf(n.offset),last=pitches.length-1,turn=idx===0?[n.offset,pitches[1],pitches[2],pitches[1],n.offset]:idx===last?[n.offset,pitches[last-1],pitches[last-2],pitches[last-1],n.offset]:[n.offset,pitches[idx+1],n.offset,pitches[idx-1],n.offset];return turn.map((offset,i)=>({offset,beats:i===4?n.beats-1:.25,lyric:i===0?n.lyric:'—',melisma:i!==0||n.melisma===true}));});}
return notes;
}
function sequence(id,options={}){
const complexity=[1,2,3].includes(Number(options.complexity))?Number(options.complexity):1,complexityHint=complexities[complexity-1].description;
const song=catalog.find(s=>s.id===id),rootInput=Number(options.root);let root=Number.isFinite(rootInput)?Math.round(rootInput):60;
if(!song)return {notes:[],root,warning:'Choose a song from the song list.',hint:''};
const lowInput=Number(options.low),highInput=Number(options.high),low=Number.isFinite(lowInput)?Math.round(lowInput):48,high=Number.isFinite(highInput)?Math.round(highInput):72;
if(low<24||high>96||low>high)return {notes:[],root,warning:'Choose an ordered comfortable range between C1 and C7. These are tool limits, not singing targets.',hint:song.description};
let selected=song.phrases.map((p,index)=>({...p,index}));
if(options.phrase!==undefined&&options.phrase!=='all'){const index=Number(options.phrase);if(!Number.isInteger(index)||index<0||index>=song.phrases.length)return {notes:[],root,warning:'Choose a valid phrase or the full song.',hint:song.description};selected=selected.filter(p=>p.index===index);}
selected=selected.map(p=>({...p,notes:variation(song,p,complexity)}));
const offsets=selected.flatMap(p=>p.notes.map(n=>n.offset)),min=Math.min(...offsets),max=Math.max(...offsets),candidates=[];
for(let k=-8;k<=8;k++){const candidate=root+12*k;if(candidate+min>=low&&candidate+max<=high)candidates.push(candidate);}candidates.sort((a,b)=>Math.abs(a-root)-Math.abs(b-root));
if(!candidates.length)return {notes:[],root,warning:'This song or phrase does not fit your selected comfortable range in this key. Try another key or a shorter phrase; do not force the edges of your voice.',hint:song.description};
const moved=candidates[0]!==root;root=candidates[0];
const notes=selected.flatMap(p=>p.notes.map((n,index)=>({midi:root+n.offset,beats:n.beats,lyric:n.lyric,melisma:n.melisma===true,syllable:VocalLessons.solfege(root+n.offset,root,options.solfege||'movable',song.scale),name:VocalLessons.spellNote(root+n.offset,root,song.scale,options.rootName),degree:((n.offset%12)+12)%12,phraseEnd:index===p.notes.length-1,phraseIndex:p.index,phraseLabel:p.label})));
return {notes,root,complexity,complexityHint,warning:moved?'Moved the song by an octave to stay inside your selected comfortable range.':'',hint:song.description,beats:notes.reduce((n,x)=>n+x.beats,0),songId:song.id,title:song.title,beatsPerBar:song.beatsPerBar,pickupBeats:song.pickupBeats,syllableGuide:options.solfege==='fixed'?'Fixed do: C = do; altered notes use altered fixed syllables.':song.scale==='blues'?'Movable do uses minor-blues syllables: do me fa se sol te.':'Movable do follows the song tonic. In fixed do, C = do.',source:song.source};
}
return {catalog,complexities,sequence};
})();
