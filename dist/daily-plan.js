/* Pure daily-practice planner. Allocated time includes rest and is never an effort target. */
const DailyPlan=(()=>{
'use strict';
const tracks=['piano','guitar','voice','mixed'],goals=['foundation','technique','repertoire','ear','balanced'],energies=['low','steady','high'],tempos=[45,55,60,70,80,90];
const rotation={foundation:['foundation','technique','ear','application'],technique:['technique','application','ear'],repertoire:['repertoire','technique','ear','repertoire'],ear:['ear','application','ear','technique'],balanced:['technique','application','ear']};
function build(options={}){
const minutes=options.minutes??15;
if(!Number.isInteger(minutes)||minutes<15||minutes>180||minutes%15!==0)throw new Error('Choose a practice length from 15 to 180 minutes in 15-minute steps.');
const track=options.track??'piano',goal=options.goal??'balanced',energy=options.energy??'steady';
if(!tracks.includes(track))throw new Error('Choose piano, guitar, voice or mixed practice.');
if(!goals.includes(goal))throw new Error('Choose foundation, technique, repertoire, ear or balanced practice.');
if(!energies.includes(energy))throw new Error('Choose low, steady or high energy.');
const levels={};for(const instrument of ['piano','guitar','voice','rhythm','ear']){const value=options.levels?.[instrument];levels[instrument]=Number.isInteger(value)&&value>=0&&value<=5?value:0;}
const style=typeof StyleLab!=='undefined'&&StyleLab.styles[options.style]?options.style:'gospel',styleData=typeof StyleLab!=='undefined'?StyleLab.styles[style]:null;
const songId=typeof options.songId==='string'&&options.songId.trim()?options.songId.trim():null,steps=[],slotCount=minutes/5;
const workSeconds=instrument=>energy==='low'?120:instrument==='voice'?energy==='high'?180:120:240;
function add(step){steps.push({...step,seconds:step.seconds});}
function rest(seconds,reason='A brief reset preserves comfortable, accurate practice.'){if(seconds>0)add({title:'Rest and release',source:'Rest',kind:'rest',seconds,cue:'Stop playing or singing. Release the hands, jaw and shoulders and breathe normally. Rest for longer or end early if needed.',why:reason});}
function body(){add({title:'Easy hand and wrist preparation',source:'Body',kind:'shared',seconds:60,exerciseKey:'Body:body_19',cue:'Use the source exercise for at most 30 comfortable seconds, then rest for the rest of this minute. Keep movement small; skip it for pain, tingling or numbness. Do not stretch for the whole allocated minute.',why:'Settle into light, comfortable movement before touching the instrument. This minute includes a quiet rest.'});}
function tempo(instrument){const base=tempos[Math.min(levels[instrument],levels.rhythm)];return energy==='low'?Math.max(40,base-10):base;}
function instrumentStep(instrument,style,seconds){const level=levels[instrument],foundation=style==='foundation'||level===0,technique=style==='technique';let practiceType='progression',pattern=level>=2?'gospel1625':'worship1456',title='Connected worship changes';if(foundation){practiceType='scale';pattern='major';title='Notes, scale and a steady pulse';}else if(technique&&instrument==='piano'){practiceType='leftHand';title='Left-hand coordination';}else if(technique){title='Clean fretting and steady chord changes';}
if(!foundation&&styleData){pattern=styleData.pattern;title=styleData.label+' · '+(technique?'connected changes':'style application');if(practiceType==='leftHand')title=styleData.label+' · left-hand coordination';}
add({title,source:instrument==='piano'?'Piano':'Guitar',kind:'instrument',instrument,style,seconds,practiceType,pattern,bpm:tempo(instrument),key:'C',tonality:'major',progressive:false,cue:foundation?'Start in C major at one note per click. Name the notes, play slowly, then try A natural minor if comfortable. Use short attempts and release between phrases.':technique&&instrument==='piano'?'Begin with left-hand roots or compact held chords. Use short attempts with rests; add the right hand only while the left remains steady.':'Count four beats per chord and prepare a comfortable next shape. After three clean loops, try a minor-key version. Keep this tempo; reduce it if changes interrupt the pulse.',why:foundation?'Reliable note finding and pulse are prerequisites for richer harmony.':technique?'Control and connected movement come before speed.':'Apply comfortable chord changes to a musical phrase rather than isolated shapes.'});}
function voiceStep(style,seconds){const level=levels.voice,exercise=style==='technique'?(level>=2?'agility':'fiveNote'):style==='foundation'?'fiveNote':level>=1?'genre':'fiveNote';add({title:style==='technique'?'Easy vocal coordination':style==='foundation'?'Hear and sing a small pattern':'Short style phrase',source:'Voice',kind:'voice',instrument:'voice',style,seconds,exerciseKey:'Voice:'+exercise,bpm:tempo('voice'),progressive:false,cue:'Listen first, sing one short phrase in your existing comfortable boundaries, then rest for a bar or longer. Do not sing continuously for this block. Keep the tempo and range easy; stop for pain, hoarseness or growing strain.',why:style==='technique'?'Clear notes and ease matter more than speed or volume.':'Learn the pitch relationships, then recall a short phrase without chasing the guide.'});}
const firstTrack=track==='mixed'?'piano':track;
body();
if(firstTrack==='voice'){
add({title:'Easy, unforced breath',source:'Breath',kind:'shared',seconds:60,exerciseKey:'Breath:breath_01',cue:'Use comfortable ordinary breaths, without holds. Treat the counts as optional; return to your own pace for air hunger or dizziness.',why:'Coordinate a comfortable breath before a short sung phrase.'});
const warmSeconds=energy==='low'?60:120;
add({title:'Gentle vocal warmup',source:'Voice',kind:'voice',instrument:'voice',seconds:warmSeconds,exerciseKey:'Voice:warmup',bpm:tempo('voice'),progressive:false,cue:'Use a light hum or oo on three nearby notes. Make brief attempts with rests; stay within comfortable notes and stop before fatigue.',why:'Prepare the voice gradually with a small pattern, not a range or power test.'});rest(180-warmSeconds);
}else {const warmSeconds=energy==='low'?120:180;instrumentStep(firstTrack,'foundation',warmSeconds);rest(240-warmSeconds);}
for(let middle=0;middle<slotCount-2;middle++){
const slotInstrument=track==='mixed'?['guitar','voice','piano'][middle%3]:track,sequence=rotation[goal],style=sequence[middle%sequence.length];const instrument=style==='repertoire'&&songId&&['piano','guitar','voice'].includes(options.songInstrument)?options.songInstrument:slotInstrument,work=workSeconds(instrument);
if(style==='ear')add({title:'Listen, identify and recall',source:'Ear',kind:'ear',instrument,seconds:work,cue:'Hear the tonic reference, then identify the chord quality, chord function or bass degree. Replay before checking. Pause between questions; explain the answer in notes and numbers.',why:'Listening and recall connect the displayed theory with an actual musical sound.'});
else if(style==='repertoire'&&songId)add({title:'Apply it to your selected song',source:'Repertoire',kind:'repertoire',instrument,seconds:work,songId,bpm:tempo(instrument),progressive:false,cue:instrument==='voice'?'Choose one short, comfortable phrase. Listen, sing briefly, then rest. This is not continuous singing; preserve easy range and tone.':'Choose a short section of the selected song. Keep the pulse through the difficult change; repeat it slowly before returning to the whole phrase.',why:'Transfer a dependable skill into the music you want to perform.'});
else if(instrument==='voice')voiceStep(style==='repertoire'?'application':style,work);
else instrumentStep(instrument,style==='repertoire'?'application':style,work);
rest(300-work,energy==='low'?'A lower-energy day gives extra recovery time; it does not require a faster or harder exercise.':'Separate practice blocks with a deliberate rest instead of accumulating tension or vocal fatigue.');
}
const includesVoice=steps.some(step=>step.source==='Voice'||step.source==='Repertoire'&&step.instrument==='voice');
if(includesVoice){add({title:'Gentle cooldown and quiet rest',source:'Voice',kind:'voice',instrument:'voice',seconds:120,exerciseKey:'Voice:cooldown',bpm:tempo('voice'),progressive:false,cue:'Try only a few easy descending notes, then rest quietly for the remainder of this block. Skip singing if your voice feels tired, hoarse or uncomfortable. A cooldown is optional, not treatment for strain.',why:'Finish gently and notice whether your speaking voice still feels comfortable.'});}
else rest(120,'End physical effort before reviewing the session.');
add({title:'Record, listen and choose your next step',source:'Review',kind:'review',seconds:180,cue:'If comfortable, record one short unedited attempt, then listen back. Note timing, correct notes or chords, and ease. Name one thing to repeat next time. A rest day or a shorter session is a valid choice.',why:'An honest review shows what needs more practice; finishing the timer does not certify mastery.'});
const seconds=steps.reduce((sum,step)=>sum+step.seconds,0);if(seconds!==minutes*60)throw new Error('Practice plan timing could not be balanced.');
return {minutes,seconds,track,goal,energy,style,levels,songId,steps,progressive:false,notice:'Times include rests and are optional practice budgets, not a demand for continuous effort. Keep your current comfortable range and level. Stop early for pain, dizziness, hoarseness or growing strain.'};
}
return {build,tracks,goals,energies};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=DailyPlan;
