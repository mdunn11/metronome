const assert=require('node:assert/strict'),M=require('../dist/tempo-math.js');
assert.equal(M.taps([0,500,1000]),null);assert.equal(M.taps([0,500,1000,1500]).bpm,120);assert.equal(Math.round(M.taps([0,1000,2000,3000]).bpm),60);assert.equal(M.taps([0,500,1000,1500,1520]),null);assert.equal(M.taps([0,500,1000,2500,4000,5500]),null);
for(const bpm of [60,75,90,100,120,150,180]){const points=Array.from({length:801},(_,i)=>{const t=i*.02,phase=t%(60/bpm);return {time:t,value:Math.exp(-phase/.025)};});const r=M.estimate(points);assert(r,'estimate '+bpm);assert(Math.min(Math.abs(r.bpm-bpm),Math.abs(r.bpm-bpm/2),Math.abs(r.bpm-bpm*2))<=3,JSON.stringify({bpm,r}));}
assert.equal(M.estimate(Array.from({length:801},(_,i)=>({time:i*.02,value:0}))),null);assert.equal(M.estimate(Array.from({length:801},(_,i)=>({time:i*.02,value:1}))),null);assert.equal(M.estimate([{time:0,value:1}]),null);
const dropped=Array.from({length:801},(_,i)=>({time:i*.02+(i>300?1:0),value:Math.exp(-(i*.02%.5)/.03)}));assert.equal(M.estimate(dropped),null);
assert.equal(M.convert(70,'dottedQuarter',8),210);assert.equal(M.convert(70,'pulse',8),70);assert.equal(M.convert(80,'dottedQuarter',4),120);
let seed=5;assert.equal(M.estimate(Array.from({length:801},(_,i)=>{seed=(1664525*seed+1013904223)>>>0;return {time:i*.02,value:seed/2**32};})),null,'aperiodic noise rejected');
console.log('Tap averaging, pulse estimates with explicit half/double ambiguity, silence, dropped frames and beat-unit conversion passed.');
