/* Monophonic practice aid. A microphone cannot identify a voice type or judge vocal comfort. */
const VocalPitch=(()=>{
'use strict';
const names=['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];
const frequencyFor=midi=>440*2**((midi-69)/12);
const noteName=midi=>names[((Math.round(midi)%12)+12)%12]+(Math.floor(Math.round(midi)/12)-1);
function detect(input,sampleRate){
 if(!input||input.length<512||!Number.isFinite(sampleRate)||sampleRate<8000)return null;
 // Averaging before decimation reduces high-frequency content and keeps the detector inexpensive.
 const stride=Math.max(1,Math.floor(sampleRate/16000)),rate=sampleRate/stride,length=Math.floor(input.length/stride),samples=new Float64Array(length);
 let mean=0;for(let i=0;i<length;i++){let v=0;for(let j=0;j<stride;j++)v+=input[i*stride+j];samples[i]=v/stride;mean+=samples[i];}mean/=length;
 let energy=0,clipped=0;for(let i=0;i<length;i++){samples[i]-=mean;energy+=samples[i]**2;if(Math.abs(samples[i])>.98)clipped++;}
 const rms=Math.sqrt(energy/length);if(rms<.006||clipped>length*.03)return null;
 const minTau=Math.max(2,Math.floor(rate/1200)),maxTau=Math.min(Math.ceil(rate/60),Math.floor(length/2)),window=length-maxTau;
 if(window<maxTau)return null;
 const difference=new Float64Array(maxTau+1),cmnd=new Float64Array(maxTau+1);cmnd[0]=1;let cumulative=0;
 for(let tau=1;tau<=maxTau;tau++){let sum=0;for(let i=0;i<window;i++){const delta=samples[i]-samples[i+tau];sum+=delta*delta;}difference[tau]=sum;cumulative+=sum;cmnd[tau]=cumulative?sum*tau/cumulative:1;}
 let tau=-1;for(let i=minTau;i<maxTau;i++){if(cmnd[i]<.12){while(i+1<=maxTau&&cmnd[i+1]<cmnd[i])i++;tau=i;break;}}
 if(tau<0){let best=1;for(let i=minTau;i<=maxTau;i++)if(cmnd[i]<best){best=cmnd[i];tau=i;}if(best>.18)return null;}
 const confidence=Math.max(0,Math.min(1,1-cmnd[tau]));if(confidence<.82)return null;
 let refined=tau;if(tau>1&&tau<maxTau){const left=cmnd[tau-1],center=cmnd[tau],right=cmnd[tau+1],denominator=left-2*center+right;if(Math.abs(denominator)>1e-12)refined+=.5*(left-right)/denominator;}
 const frequency=rate/refined;if(frequency<60||frequency>1200)return null;const exactMidi=69+12*Math.log2(frequency/440),midi=Math.round(exactMidi);
 return {frequency,midi,exactMidi,note:noteName(midi),cents:(exactMidi-midi)*100,confidence,rms};
}
function createMonitor({onUpdate=()=>{},onState=()=>{}}={},environment={}){
 let context=null,stream=null,source=null,analyser=null,timer=null,generation=0,starting=false,current=null,stableSince=null,stableMidi=null,range={low:null,high:null};
 const nav=environment.navigator??globalThis.navigator,AudioClass=environment.AudioContext??globalThis.window?.AudioContext??globalThis.window?.webkitAudioContext;
 const every=environment.setInterval??globalThis.setInterval,cancel=environment.clearInterval??globalThis.clearInterval,now=environment.now??(()=>globalThis.performance?.now?.()??Date.now());
 const emit=(fn,value)=>{try{fn(value);}catch{}};
 function cleanup(){if(timer!==null){cancel(timer);timer=null;}try{source?.disconnect();}catch{}source=null;analyser=null;stream?.getTracks().forEach(track=>track.stop());stream=null;const old=context;context=null;try{old?.close()?.catch?.(()=>{});}catch{}current=null;stableSince=null;stableMidi=null;}
 function state(value,message){emit(onState,{state:value,message});}
 function stop(){generation++;starting=false;cleanup();state('stopped','Microphone off. Your saved comfortable notes remain available.');}
 function update(){if(!analyser||!context)return;const data=new Float32Array(analyser.fftSize);analyser.getFloatTimeDomainData(data);const pitch=detect(data,context.sampleRate),time=now();if(!pitch){stableSince=null;stableMidi=null;current={pitch:null,stable:false,stableMs:0,stableMidi:null};emit(onUpdate,current);return;}
  const close=stableMidi!==null&&pitch.midi===Math.round(stableMidi)&&Math.abs(pitch.exactMidi-stableMidi)*100<=40;
  if(!close){stableSince=time;stableMidi=pitch.exactMidi;}else stableMidi=.8*stableMidi+.2*pitch.exactMidi;
  const stableMs=Math.max(0,time-stableSince);current={...pitch,pitch,stable:stableMs>=700,stableMs,stableMidi:Math.round(stableMidi),measuredAt:time};emit(onUpdate,current);
 }
 async function start(){if(context&&analyser)return true;if(starting)return false;if(!nav?.mediaDevices?.getUserMedia||!AudioClass){state('error','Microphone pitch checking is unavailable in this browser. Use reference notes and the manual range controls.');return false;}starting=true;const token=++generation;state('requesting','Allow microphone access to check a comfortable, sustained note.');let acquired=null,newContext=null;
  try{acquired=await nav.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}});if(token!==generation){acquired.getTracks().forEach(track=>track.stop());return false;}newContext=new AudioClass();await newContext.resume();if(token!==generation){acquired.getTracks().forEach(track=>track.stop());await newContext.close();return false;}stream=acquired;context=newContext;source=context.createMediaStreamSource(stream);analyser=context.createAnalyser();analyser.fftSize=4096;analyser.smoothingTimeConstant=0;source.connect(analyser);/* Deliberately no connection to speakers. */timer=every(update,100);starting=false;state('listening','Sing one comfortable, steady note. Use headphones and a quiet room; no microphone sound is played back.');return true;
  }catch(error){acquired?.getTracks().forEach(track=>track.stop());try{await newContext?.close();}catch{}if(token===generation){starting=false;cleanup();state('error',error?.name==='NotAllowedError'?'Microphone permission was declined. Reference tones and manual range controls still work.':'Microphone pitch checking could not start. Try another browser or use manual range controls.');}return false;}
 }
 function mark(which,comfortableConfirmed){if(!['low','high'].includes(which))return {ok:false,message:'Choose low or high.'};if(comfortableConfirmed!==true)return {ok:false,message:'Confirm that this note felt comfortable and easy. Do not save a strained extreme.'};if(!context||!current?.stable||current.stableMidi===null||now()-current.measuredAt>350)return {ok:false,message:'Hold one comfortable note steadily for at least 0.7 seconds before saving it.'};const midi=current.stableMidi;if(which==='low'&&range.high!==null&&midi>range.high||which==='high'&&range.low!==null&&midi<range.low)return {ok:false,message:'Low must be at or below high. Reset the check if needed.'};range[which]=midi;return {ok:true,midi,note:noteName(midi),range:getRange(),message:'Saved a comfortable '+which+' note. This is an approximate practice range, not a voice classification.'};}
 function getRange(){return {...range,complete:range.low!==null&&range.high!==null,semitones:range.low!==null&&range.high!==null?range.high-range.low:null};}
 function reset(){range={low:null,high:null};return getRange();}
 return {start,stop,mark,getRange,reset};
}
return {detect,frequencyFor,noteName,createMonitor};
})();
