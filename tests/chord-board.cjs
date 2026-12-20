const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),create=require('./harness.cjs');
(async()=>{
const app=create(),{run,el,ctx}=app;ctx.Event=class{constructor(type){this.type=type;}};vm.runInContext(fs.readFileSync('dist/chord-board.js','utf8'),ctx);run('ChordBoard.setup()');
assert.equal(el('playChord').textContent,run('Practice.current().name'));assert.match(el('playNumber').innerHTML,/1/);assert.match(el('playSequence').innerHTML,/play-sequence-step/);assert.match(el('holdCue').textContent,/READY/);
run('running=true;lastHeard=0;Practice.pulse(0)');assert.match(el('holdCue').textContent,/HOLD/);assert.match(el('pedalCue').textContent,/LIFT/);run('lastHeard=3;Practice.pulse(3)');assert.match(el('holdCue').textContent,/CHANGE NEXT BEAT/);
run('running=false;fresh=false;ChordBoard.refresh()');assert.match(el('holdCue').textContent,/RELEASE/);assert.match(el('pedalCue').textContent,/UP/);
const before=run('Practice.boardState().pulse');await run('ChordBoard.audition(true)');assert.equal(run('Practice.boardState().pulse'),before);assert.ok(app.nodes.some(n=>n.kind==='osc'));
run("fresh=true;elapsed=0;$('practiceType').value='scale';Practice.populate();ChordBoard.refresh()");assert.equal(el('playNumber').innerHTML,'—');assert.equal(el('hearCurrentChord').disabled,true);
run("$('practiceType').value='song';Practice.populate();const p=Practice.previewSteps();");let breakPulse=run("(()=>{for(let n=0;n<4096;n++)if(Practice.atPulse(n)?.step.kind==='rest')return n;})()");assert.equal(typeof breakPulse,'number');run(`running=true;lastHeard=${breakPulse};Practice.pulse(${breakPulse})`);assert.equal(el('playChord').textContent,'REST · KEEP TIME');assert.match(el('holdCue').textContent,/RELEASE/);assert.notEqual(el('playNext').textContent,'A cappella');
run("$('practiceType').value='leftHand';Practice.populate();running=true;lastHeard=0;Practice.pulse(0)");assert.match(el('playChord').textContent,/C/);assert.match(el('playNotes').textContent,/LH/);
run("$('practiceType').value='progression';$('tonality').value='minor';Practice.populate();ChordBoard.refresh()");assert.match(el('playNumber').innerHTML,/sup/);assert.match(el('playKey').textContent,/minor/);
run("$('practiceType').value='leftHand';$('leftExercise').value='tritone';Practice.populate();ChordBoard.refresh()");assert.match(el('playNumber').innerHTML,/1–♯4/);await run('ChordBoard.audition(true)');
console.log('Chord board: chord/Nashville, sequence, hold/pedal, note drill, break re-entry and audition checks passed.');
})().catch(e=>{console.error(e);process.exitCode=1;});
