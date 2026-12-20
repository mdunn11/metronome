/* Catalog normalization and elapsed-time pacing. No breathing technique is inferred from timing alone. */
const BreathPacer=(()=>{
'use strict';
const phases=[['inhale','Inhale'],['hold_in','Hold after inhale'],['exhale','Exhale'],['hold_out','Hold after exhale']];
function timingError(value){
 if(value===null||value===undefined)return null;
 if(typeof value!=='object'||Array.isArray(value))return 'timing_seconds must be null or a phase timing object.';
 for(const [key] of phases){const seconds=value[key]??0;if(typeof seconds!=='number'||!Number.isFinite(seconds)||seconds<0||seconds>300)return key+' must be a finite number from 0 to 300 seconds.';}
 if(phases.reduce((total,[key])=>total+(value[key]??0),0)<=0)return 'A timed exercise must have at least one phase longer than zero seconds.';
 return null;
}
function timing(value){return value==null?null:Object.fromEntries(phases.map(([key])=>[key,value[key]??0]));}
function hash(value){let result=2166136261;for(const c of value){result^=c.charCodeAt(0);result=Math.imul(result,16777619);}return (result>>>0).toString(36);}
function normalizeCatalog(payload){
 const result={exercises:[],safety_disclaimer:'',errors:[]};
 let input;if(Array.isArray(payload))input=payload;else if(payload&&typeof payload==='object'&&Array.isArray(payload.exercises)){
  input=payload.exercises;
  if(payload.safety_disclaimer!==undefined&&typeof payload.safety_disclaimer!=='string')result.errors.push('Catalog safety_disclaimer must be a string.');
  else result.safety_disclaimer=(payload.safety_disclaimer??'').trim();
 }else{result.errors.push('Catalog must be an exercise array or an object with an exercises array.');return result;}
 const used=new Set(),reserved=new Set(input.filter(item=>item&&typeof item.id==='string'&&item.id.trim()).map(item=>item.id.trim()));
 input.forEach((item,index)=>{
  const prefix='Exercise '+(index+1)+': ',errors=[];
  if(!item||typeof item!=='object'||Array.isArray(item)){result.errors.push(prefix+'must be an object.');return;}
  if(item.id!==undefined&&(typeof item.id!=='string'||!item.id.trim()))errors.push('id must be a nonempty string when provided.');
  if(typeof item.name!=='string'||!item.name.trim())errors.push('name must be a nonempty string.');
  if(item.categories!==undefined&&(!Array.isArray(item.categories)||!item.categories.every(category=>typeof category==='string'&&category.trim())))errors.push('categories must be an array of nonempty strings.');
  const instructions=typeof item.instructions==='string'?[item.instructions]:item.instructions;
  if(!Array.isArray(instructions)||!instructions.length||!instructions.every(line=>typeof line==='string'&&line.trim()))errors.push('instructions must be a nonempty string or array of nonempty strings.');
  const timingIssue=timingError(item.timing_seconds);if(timingIssue)errors.push(timingIssue);
  if(item.dryland_only!==undefined&&typeof item.dryland_only!=='boolean')errors.push('dryland_only must be a boolean.');
  if(item.safety_disclaimer!==undefined&&typeof item.safety_disclaimer!=='string')errors.push('safety_disclaimer must be a string.');
  if(errors.length){result.errors.push(...errors.map(error=>prefix+error));return;}
  const exercise={id:typeof item.id==='string'?item.id.trim():'',name:item.name.trim(),categories:[...new Set((item.categories??[]).map(category=>category.trim()))],instructions:instructions.map(line=>line.trim()),timing_seconds:timing(item.timing_seconds),dryland_only:item.dryland_only??false,safety_disclaimer:item.safety_disclaimer===undefined?result.safety_disclaimer:item.safety_disclaimer.trim()};
  if(exercise.id&&used.has(exercise.id)){result.errors.push(prefix+'duplicate id "'+exercise.id+'"; the first exercise with that id is retained.');return;}
  if(!exercise.id){const base='exercise-'+hash(JSON.stringify([exercise.name,exercise.categories,exercise.instructions,exercise.timing_seconds,exercise.dryland_only]));let id=base,suffix=2;while(used.has(id)||reserved.has(id))id=base+'-'+suffix++;exercise.id=id;}
  used.add(exercise.id);result.exercises.push(exercise);
 });
 return result;
}
function filter(catalog,category){const exercises=Array.isArray(catalog)?catalog:catalog?.exercises;if(!Array.isArray(exercises))return [];const requested=typeof category==='string'?category.trim().toLowerCase():'';if(!requested||requested==='all')return exercises.slice();return exercises.filter(exercise=>exercise.categories?.some(value=>typeof value==='string'&&value.trim().toLowerCase()===requested));}
function phaseAt(elapsed,value){
 if(value==null||timingError(value)||typeof elapsed!=='number'||!Number.isFinite(elapsed))return null;
 const durations=timing(value),cycleSeconds=phases.reduce((total,[key])=>total+durations[key],0),time=Math.max(0,elapsed),cycle=Math.floor(time/cycleSeconds)+1;
 let position=time%cycleSeconds;
 for(const [phase,label] of phases){const duration=durations[phase];if(duration===0)continue;if(position<duration){const progress=Math.max(0,Math.min(1,position/duration)),scale=phase==='inhale'?.88+.24*progress:phase==='exhale'?1.12-.24*progress:phase==='hold_in'?1.12:.88;return {phase,label,remaining:Math.ceil(duration-position),progress,cycle,cycleSeconds,scale};}position-=duration;}
 return null;
}
return {normalizeCatalog,filter,phaseAt};
})();
