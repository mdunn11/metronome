const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),create=require('./harness.cjs');
const a=create(new Map([['tempo-rise-style-v1','rnb']]),{shell:true});
a.ctx.Event=class{constructor(type){this.type=type;}};
for(const f of ['vocal-lessons','vocal-songs','vocal-pitch','voice','style-lab','daily-plan'])vm.runInContext(fs.readFileSync('dist/'+f+'.js','utf8'),a.ctx);
vm.runInContext('VoiceStudio.setup();StyleLab.setup()',a.ctx);
assert.equal(vm.runInContext('StyleLab.current()',a.ctx),'rnb');
assert.equal(a.el("voiceGenre").value,'rnb');
for(const style of ['gospel','jazz','blues','rnb','worship']){
 vm.runInContext(`StyleLab.choose('${style}')`,a.ctx);
 assert.equal(a.el("voiceGenre").value,style);
 const plan=vm.runInContext(`DailyPlan.build({minutes:30,track:'piano',style:'${style}',levels:{piano:2,rhythm:2}})`,a.ctx);
 assert.equal(plan.seconds,1800);assert.equal(plan.style,style);
 const step=plan.steps.find(s=>s.kind==='instrument'&&s.practiceType==='progression');assert(step,style);assert.equal(step.pattern,vm.runInContext(`StyleLab.styles.${style}.pattern`,a.ctx));
 assert(vm.runInContext(`Music.patterns.some(p=>p.id===StyleLab.styles.${style}.pattern)`,a.ctx));
}
const blues=vm.runInContext("Music.patterns.find(p=>p.id==='blues12Study')",a.ctx);assert.equal(blues.chords.length,12);
function lum(hex){const rgb=hex.match(/\w\w/g).map(x=>parseInt(x,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722;}
function contrast(a,b){const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);}
const css=fs.readFileSync('dist/accessible-themes.css','utf8');
for(const name of ['navy','forest','charcoal']){const rule=css.match(new RegExp('html\\[data-palette='+name+'\\]\\{([^}]+)'))[1];const colors=Object.fromEntries([...rule.matchAll(/--tr-([\w]+):#([\da-f]{6})/g)].map(m=>[m[1],m[2]]));for(const bg of ['base','panel','raised']){assert(contrast(colors.fg,colors[bg])>=7,name+' body text '+bg);assert(contrast(colors.accent,colors[bg])>=4.5,name+' accent text '+bg);assert(contrast(colors.border,colors[bg])>=3,name+' boundaries '+bg);}assert(contrast(colors.base,colors.accent)>=7);}
console.log('Five style plans, saved selection, voice integration, 12-bar form and three palette contrast checks passed');
