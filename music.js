// Local pre-rendered orchestral cues. No synthesizer or external music service in the browser.
const tracks={
 village:'01-hearth',water:'02-silverstream',forest:'03-whiskerwood',boss:'04-ravenous',
 calm:'05-golden-bowl',temple:'06-four-lights',victory:'07-kingdom-restored',world:'08-green-horizon',starwatch:'09-starwatch'
};
const button=document.getElementById('musicToggle');
const AudioCtx=window.AudioContext||window.webkitAudioContext;
let ctx=null,master=null,scoreBus=null,fxBus=null,ambBus=null,enabled=true,desired=null,current=null,pending=null,serial=0,failed=null;
const buffers=new Map(),effects=new Map();
const fxKeys=['purr','item','solve','chomp','wrong','rune','step0','step1','step2','step3'];
let ambient=null,ambientWanted=null,ambientPending=null,ambientVersion=0,fxCount=0,lastEffect=null,duckUntil=0,preloaded=false;
let lastStep=0,stepIndex=0,latestMusic=null;

try{enabled=localStorage.getItem('empty-bowl-music')!=='off'}catch{}
function updateButton(){button.textContent=enabled?'Sound: On':'Sound: Off';button.setAttribute('aria-pressed',String(enabled))}
updateButton();
function createContext(){
 if(ctx||!AudioCtx)return;
 ctx=new AudioCtx();master=ctx.createGain();master.gain.value=enabled?1:0;const limiter=ctx.createDynamicsCompressor();limiter.threshold.value=-4;limiter.knee.value=4;limiter.ratio.value=12;master.connect(limiter);limiter.connect(ctx.destination);
 scoreBus=ctx.createGain();scoreBus.connect(master);
 fxBus=ctx.createGain();fxBus.gain.value=1.8;fxBus.connect(master);
 ambBus=ctx.createGain();ambBus.gain.value=.22;ambBus.connect(master);
}
function retire(voice,fade=.75){
 if(!voice||!ctx)return;
 const t=ctx.currentTime;voice.gain.gain.cancelScheduledValues(t);voice.gain.gain.setValueAtTime(voice.gain.gain.value,t);voice.gain.gain.linearRampToValueAtTime(0,t+fade);
 try{voice.source.stop(t+fade+.05)}catch{}
}
async function load(key){
 if(buffers.has(key)){const hit=buffers.get(key);buffers.delete(key);buffers.set(key,hit);return hit}
 const task=fetch('./soundtrack/audio/'+tracks[key]+'.mp3').then(r=>{if(!r.ok)throw Error('Music file '+r.status);return r.arrayBuffer()}).then(a=>ctx.decodeAudioData(a));
 buffers.set(key,task);
 while(buffers.size>3)buffers.delete(buffers.keys().next().value);
 try{return await task}catch(e){buffers.delete(key);throw e}
}
async function switchTrack(key){
 if(!ctx||!enabled||ctx.state!=='running'||!key||current?.key===key||pending===key)return;
 const version=++serial;pending=key;failed=null;
 try{
  const buffer=await load(key);
  if(version!==serial||!enabled||desired!==key||ctx.state!=='running')return;
  const source=ctx.createBufferSource(),gain=ctx.createGain();
  source.buffer=buffer;source.loop=key!=='victory';gain.gain.value=0;source.connect(gain);gain.connect(scoreBus);
  const now=ctx.currentTime;source.start(now);gain.gain.linearRampToValueAtTime(({village:2.5,victory:2.7,boss:1.2}[key]||1.8),now+.45);
  retire(current);current={key,source,gain};source.onended=()=>{source.disconnect();gain.disconnect()};
 }catch(e){if(version===serial){failed=String(e.message||e);console.warn('Soundtrack unavailable:',failed)}}
 finally{if(version===serial)pending=null}
}
export function selectMusic(key){
 if(!tracks[key])return;latestMusic=key;
 if(desired!==key){desired=key;serial++;pending=null;failed=null}
 if(!failed)void switchTrack(key);
}
// iPhone's silent switch mutes Web Audio unless the page asks for media playback.
let quiet=null;
function asMedia(){
 if(navigator.audioSession){navigator.audioSession.type=enabled?'playback':'auto';return}
 if(!/iP(hone|ad|od)/.test(navigator.userAgent))return;
 // Older iOS: a looping silent sound moves the page to the media channel.
 if(!quiet){
  const size=8000,wav=new Uint8Array(44+size),view=new DataView(wav.buffer),text=(at,s)=>[...s].forEach((c,i)=>wav[at+i]=c.charCodeAt(0));
  text(0,'RIFF');view.setUint32(4,36+size,true);text(8,'WAVEfmt ');view.setUint32(16,16,true);view.setUint16(20,1,true);view.setUint16(22,1,true);view.setUint32(24,8000,true);view.setUint32(28,8000,true);view.setUint16(32,1,true);view.setUint16(34,8,true);text(36,'data');view.setUint32(40,size,true);wav.fill(128,44);
  quiet=new Audio(URL.createObjectURL(new Blob([wav],{type:'audio/wav'})));quiet.loop=true;
 }
 if(!enabled)quiet.pause();else if(quiet.paused)quiet.play().catch(()=>{});
}
export function unlockMusic(){
 try{
  asMedia();createContext();preloadEffects();
  if(ctx&&ctx.state!=='running')ctx.resume().then(()=>{if(desired&&enabled)void switchTrack(desired)}).catch(()=>{});
  else if(desired&&enabled)void switchTrack(desired);
 }catch(e){failed=String(e.message||e)}
}
// Safari requires the first AudioContext resume to happen inside a real gesture.
document.addEventListener('pointerdown',unlockMusic,{passive:true});
document.addEventListener('keydown',unlockMusic,{passive:true});
// Finger lift and click count as a real gesture on iOS where finger down may not.
document.addEventListener('touchend',unlockMusic,{passive:true});
document.addEventListener('click',unlockMusic,{passive:true});
button.addEventListener('click',()=>{
 enabled=!enabled;updateButton();try{localStorage.setItem('empty-bowl-music',enabled?'on':'off')}catch{}
 if(!ctx)unlockMusic();
 asMedia();
 if(ctx&&master){const t=ctx.currentTime;master.gain.cancelScheduledValues(t);master.gain.setTargetAtTime(enabled?1:0,t,.08)}
 if(!enabled){serial++;pending=null;retire(current,.25);current=null;ambientVersion++;ambientPending=null;retire(ambient,.25);ambient=null}
 else{failed=null;unlockMusic()}
});
document.addEventListener('visibilitychange',()=>{if(!ctx)return;if(document.hidden){ctx.suspend().catch(()=>{});quiet?.pause()}else unlockMusic()});
async function loadEffect(key){
 if(!ctx)return null;
 if(!effects.has(key))effects.set(key,fetch('./soundtrack/audio/'+key+'.mp3').then(r=>{if(!r.ok)throw Error(key);return r.arrayBuffer()}).then(a=>ctx.decodeAudioData(a)).catch(()=>{effects.delete(key);return null}));
 return effects.get(key);
}
function preloadEffects(){
 if(!ctx||preloaded)return;preloaded=true;
 for(const key of [...fxKeys.map(k=>'fx-'+k),'amb-wind','amb-water','amb-cave'])void loadEffect(key);
}
export async function playEffect(key){
 if(performing||!ctx||!enabled||ctx.state!=='running'||!fxKeys.includes(key))return;
 const called=performance.now();
 const buffer=await loadEffect('fx-'+key);
 if(performing||!buffer||!enabled||ctx.state!=='running'||performance.now()-called>800)return;
 const source=ctx.createBufferSource();source.buffer=buffer;source.connect(fxBus);source.start();
 source.onended=()=>source.disconnect();fxCount++;lastEffect=key;
 if(!key.startsWith('step')){
  const t=ctx.currentTime;duckUntil=Math.max(duckUntil,t+buffer.duration);
  scoreBus.gain.cancelScheduledValues(t);scoreBus.gain.setValueAtTime(scoreBus.gain.value,t);
  scoreBus.gain.linearRampToValueAtTime(key==='chomp'?.22:.32,t+.09);
  scoreBus.gain.setValueAtTime(key==='chomp'?.22:.32,duckUntil);
  scoreBus.gain.linearRampToValueAtTime(1,duckUntil+.35);
 }
}
export function footfall(moving){
 if(!moving){lastStep=0;return}
 const now=performance.now();if(now-lastStep>390){lastStep=now;void playEffect('step'+(stepIndex++%4))}
}
export async function selectAmbience(key){
 if(ambientWanted!==key){ambientWanted=key;ambientVersion++;ambientPending=null}
 if(!ctx||!enabled||ctx.state!=='running'||ambient?.key===key||ambientPending===key)return;
 const version=++ambientVersion;ambientPending=key;
 try{
  const buffer=await loadEffect('amb-'+key);
  if(!buffer||version!==ambientVersion||!enabled||ambientWanted!==key||ctx.state!=='running')return;
  const source=ctx.createBufferSource(),gain=ctx.createGain();
  source.buffer=buffer;source.loop=true;source.connect(gain);gain.connect(ambBus);gain.gain.value=0;
  source.start();gain.gain.linearRampToValueAtTime(1,ctx.currentTime+1.1);
  retire(ambient,1);ambient={key,source,gain};source.onended=()=>{source.disconnect();gain.disconnect()};
 }finally{if(version===ambientVersion)ambientPending=null}
}
export function musicStatus(){return {enabled,desired,current:current?.key||null,state:ctx?.state||'locked',pending,failed,ambience:ambient?.key||null,fxCount,lastEffect,loadedEffects:effects.size}}


// Separate performance bus: silence the score without muting the instrument.
let performing=false,performanceBus=null;
export function setPerformance(on){
 performing=on;unlockMusic();
 if(!ctx)return;
 if(!performanceBus){performanceBus=ctx.createGain();performanceBus.connect(master)}
 const t=ctx.currentTime;
 for(const bus of [scoreBus,ambBus,fxBus]){
  bus.gain.cancelScheduledValues(t);bus.gain.setTargetAtTime(on?0:bus===scoreBus?1:bus===ambBus?.22:1.8,t,.04);
 }
}
export function stoneNote(midi){
 if(!ctx||!performing||!enabled)return;
 const t=ctx.currentTime,f=440*2**((midi-69)/12);
 for(const [ratio,amp,decay] of [[1,.28,1.3],[2,.09,.65],[3.01,.045,.36],[4.2,.018,.19]]){
  const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=f*ratio;o.type='sine';g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(amp,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+decay);o.connect(g);g.connect(performanceBus);o.start(t);o.stop(t+decay+.02);o.onended=()=>{o.disconnect();g.disconnect()};
 }
}
