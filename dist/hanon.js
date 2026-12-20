const Hanon=(()=>{
// No. 1's opening cell. Travel, minor keys and the complementary drills are practice adaptations.
const exercises=[
{id:'no1',name:'Hanon No. 1 · opening-pattern study',notes:[0,2,3,4,5,4,3,2],rh:[1,2,3,4,5,4,3,2],tip:'Open the first interval by moving comfortably with the hand and arm. Keep every note even. This is a shortened pattern study, not the complete printed exercise.'},
{id:'five',name:'Five-finger control · complementary drill',notes:[0,1,2,3,4,3,2,1],rh:[1,2,3,4,5,4,3,2],tip:'Keep the tone even through all five fingers. Use a comfortable hand shape and release each note cleanly.'},
{id:'pairs',name:'Neighboring finger pairs · complementary drill',notes:[0,1,0,1,1,2,1,2,2,3,2,3,3,4,3,4],rh:[1,2,1,2,2,3,2,3,3,4,3,4,4,5,4,5],tip:'Listen for equal volume and spacing in each pair. Keep the fingers close to the keys.'}
];
function build({key,mode='major',exercise='no1',hand='both',travel='stationary',direction='up'}){
const selected=exercises.find(e=>e.id===exercise)||exercises[0],scale=Music.scales[mode==='minor'?'natural':'major'],count=travel==='two'?14:travel==='one'?7:1,descending=direction==='down',steps=[];
function note(index,octave){const d=((index%7)+7)%7,oct=Math.floor(index/7);return {name:Music.spell(key,scale.ints[d],d+1),midi:octave+Music.pc(key)+12*oct+scale.ints[d]};}
for(let group=0;group<count;group++){
const root=descending?(count===1?7:count)-group:group;
selected.notes.forEach((offset,index)=>{const n=note(root+(descending?-offset:offset),60),left=note(root+(descending?-offset:offset),48);const rh=descending?6-selected.rh[index]:selected.rh[index],lh=6-rh;const midis=hand==='right'?[n.midi]:hand==='left'?[left.midi]:[left.midi,n.midi];steps.push({kind:'note',hanon:true,key,name:n.name,midi:midis[0],midis,group,index,rootName:note(root,60).name,rh:hand==='left'?null:rh,lh:hand==='right'?null:lh,phase:descending?'Descending study':'Ascending study',tip:selected.tip});});
}
return {steps,exercise:selected,groups:count};
}
return {exercises,build};
})();
