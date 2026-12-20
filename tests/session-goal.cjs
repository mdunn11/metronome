const assert=require('node:assert/strict'),createApp=require('./harness.cjs');
(async()=>{
for(const mode of ['major','minor']){
const a=createApp();a.change('tonality',mode);a.change('sessionGoal','home');assert.equal(a.el('practiceType').value,'song');assert.equal(a.el('songDestination').value,'beginning');assert.equal(a.el('songShift').value,'0');assert(a.el('songModulationField').hidden);assert(a.el('sessionGoalSummary').textContent.includes('starting tonic'));
let arrival=a.run("Practice.previewSteps().find(x=>x.step.phase==='Home arrival').step");assert.equal(arrival.key,'C');assert.equal(arrival.type,mode==='major'?'major':'minor');
a.change('sessionGoal','modulate');assert.equal(a.el('songShift').value,'2');assert(!a.el('songModulationField').hidden);arrival=a.run("Practice.previewSteps().find(x=>x.step.phase==='New-key arrival').step");assert.equal(arrival.key,'D');assert.equal(a.el('songDestination').value,'beginning');
a.change('sessionGoal','vamp');assert.equal(a.el('songShift').value,'0');assert.equal(a.el('songDestination').value,'vamp');assert(a.el('songModulationField').hidden);assert(a.el('sessionGoalSummary').textContent.includes('same key'));
a.change('sessionGoal','modulate');a.change('songShift','5');assert.equal(a.el('sessionGoal').value,'modulate');arrival=a.run("Practice.previewSteps().find(x=>x.step.phase==='New-key arrival').step");assert.equal(arrival.key,'F');
a.el('routineName').value='My turnaround goal';a.run('Routines.save()');const id=a.el('routineList').value,b=createApp(a.storage);b.el('routineList').value=id;b.run('Routines.load()');assert.equal(b.el('sessionGoal').value,'modulate');assert.equal(b.el('songShift').value,'5');assert.equal(b.el('songDestination').value,'vamp');
await a.run('toggle()');assert(a.el('sessionGoal').disabled);a.run('stop()');assert(a.el('sessionGoal').disabled);a.run('resetSession()');assert(!a.el('sessionGoal').disabled);a.change('practiceType','scale');assert.equal(a.el('sessionGoal').value,'');
}
console.log('Passed: upfront home/vamp/modulate selection in major and minor, key and section routing, settings visibility, saved routine restoration, session locking and switching practice modes.');
})().catch(e=>{console.error(e);process.exit(1);});
