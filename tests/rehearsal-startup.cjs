const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),create=require('./harness.cjs');
const a=create();a.ctx.Event=class{constructor(type){this.type=type;}};a.ctx.window.scrollTo=()=>{};
for(const file of ['studio-shell','chord-board','learning','rehearsal-init'])vm.runInContext(fs.readFileSync('dist/'+file+'.js','utf8'),a.ctx);
assert.equal(a.el('learningPath').hidden,true);
for(let level=0;level<6;level++){a.change('learningLevel',String(level));a.el('learningLoad').click();assert(a.el('pattern').value,'lesson has a valid pattern');assert(a.run('Practice.current()'),'lesson has playable content');assert.equal(a.el('progressive').checked,false);}
assert.equal(a.el('studioAppearance').value,'dark');assert(a.el('playChord').textContent);
console.log('Full rehearsal startup and six playable lesson presets passed.');
