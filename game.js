import * as T from 'three';
import {selectMusic,unlockMusic,musicStatus,playEffect,selectAmbience,footfall,setPerformance,stoneNote} from './music.js';
import {buildArchie} from './archie.js';
import {buildCharacter,animateCharacter} from './characters.js';
import {createPuzzles} from './puzzles.js';
import {LIMIT,REGIONS,blocked,buildExpansion} from './expansion.js';
import {makeCollision,slideMove,MOUNTAIN_WALLS} from './collision.js';
import {createActivities} from './activities.js';
import {createCritters} from './critters.js';
import {createSecret} from './secret.js';
import {createHud} from './hud.js';
import {buildSouth,SOUTH_ROADS,SOUTH_CLEARINGS} from './south.js';
const $=id=>document.getElementById(id);
const scene=new T.Scene();scene.background=new T.Color(0x9ed5df);scene.fog=new T.Fog(0x9ed5df,65,160);
const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'low-power'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setSize(innerWidth,innerHeight,false);renderer.outputColorSpace=T.SRGBColorSpace;document.body.prepend(renderer.domElement);
const camera=new T.PerspectiveCamera(48,innerWidth/innerHeight,.1,200);
scene.add(new T.HemisphereLight(0xfff0cf,0x658164,2.2));const sun=new T.DirectionalLight(0xffe0a6,2.4);sun.position.set(-20,35,12);scene.add(sun);
const M=new Map();const mat=c=>{if(!M.has(c))M.set(c,new T.MeshStandardMaterial({color:c,roughness:1}));return M.get(c)};
const boxGeo=new T.BoxGeometry(1,1,1),sphereGeo=new T.SphereGeometry(1,16,12),coneGeo=new T.ConeGeometry(1,1,8),cylGeo=new T.CylinderGeometry(1,1,1,12);
function shape(g,c,x,y,z,sx,sy,sz,parent=scene){let a=new T.Mesh(g,mat(c));a.position.set(x,y,z);a.scale.set(sx,sy,sz);parent.add(a);return a}
const box=(c,x,y,z,sx,sy,sz,p)=>shape(boxGeo,c,x,y,z,sx,sy,sz,p);
const ball=(c,x,y,z,sx,sy,sz,p)=>shape(sphereGeo,c,x,y,z,sx,sy,sz,p);
const cone=(c,x,y,z,sx,sy,sz,p)=>shape(coneGeo,c,x,y,z,sx,sy,sz,p);
const cyl=(c,x,y,z,sx,sy,sz,p)=>shape(cylGeo,c,x,y,z,sx,sy,sz,p);
const group=(x,y,z)=>{let g=new T.Group();g.position.set(x,y,z);scene.add(g);return g};
const collision=makeCollision();
let seed=74;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
box(0x83ac63,0,-.24,0,180,.48,180);
const roads=[[0, -12,4,110,0],[0,48,4,10,0],[-24,15,4,48,Math.PI/2],[31,35,4,62,Math.PI/2],[48,-5,4,80,0],[-24,-49,4,48,Math.PI/2],[48,35,4,28,Math.PI/2],...SOUTH_ROADS];
function path(x,z,w,l,a=0){box(0xd4bc82,x,.012,z,w,.035,l).rotation.y=a}
function onRoad(x,z){return roads.some(([a,b,w,l,r])=>{const dx=x-a,dz=z-b;return Math.abs(dx*Math.cos(r)-dz*Math.sin(r))<w/2+1.6&&Math.abs(dx*Math.sin(r)+dz*Math.cos(r))<l/2+1.6})}
for(const r of roads)path(...r);
function house(x,z,roof=0xa05a43){collision.rect(x,z,4,3.6,'house');let g=group(x,0,z);box(0xf0d3a0,0,1.4,0,4,2.8,3.6,g);let r=cone(roof,0,3.35,0,3.1,1.7,3.1,g);r.rotation.y=Math.PI/4;box(0x624630,0,.95,1.82,.9,1.9,.1,g);box(0x8dc5d4,1.2,1.7,1.83,.7,.7,.1,g);return g}
for(const [x,z] of [[-7,35],[7,35],[-8,24],[8,24],[-15,32],[15,32]])house(x,z);
function tree(x,z){if(onRoad(x,z)||SOUTH_CLEARINGS.some(([a,b,r])=>Math.hypot(x-a,z-b)<r)||[[-3,32],[4,28],[-43,15],[62,35],[70,35],[-47,-49]].some(([a,b])=>Math.hypot(x-a,z-b)<3.5))return;collision.circle(x,z,.33,'tree trunk');let g=group(x,0,z);cyl(0x71543a,0,1,0,.27,2,.27,g);cone(0x42764b,0,2.5,0,1.5,3.5,1.5,g);cone(0x5b9053,0,3.6,0,1.1,2.6,1.1,g)}
for(let i=0;i<110;i++){let x=-46+rnd()*28,z=-20+rnd()*47;if(Math.abs(z-12)>3&&Math.abs(z+23)>3)tree(x,z)}
for(let i=0;i<40;i++){let x=(rnd()<.5?-1:1)*(30+rnd()*17),z=-45+rnd()*90;if(x>0||z<-24)tree(x,z)}
for(let i=0;i<170;i++){let x=-48+rnd()*96,z=-48+rnd()*96;if(onRoad(x,z)||Math.abs(x)<3||Math.abs(z-12)<3||Math.abs(z+9)<3||z<-33)continue;let h=.12+rnd()*.23;
 // Low, irregular grey rubble and angular green grass tufts, not colored eggs.
 if(i%3===0){const r=shape(new T.DodecahedronGeometry(1,0),[0x83877d,0x96978b,0x747c70][i%3],x,h*.40,z,h*1.05,h*.45,h*.76);r.rotation.set(.25,i*.7,.1)}
 else{for(let j=-1;j<=1;j++){const g=cone(i%2?0x598648:0x72994f,x+j*.065,h*.5,z,.075,h,.07);g.rotation.z=j*.22}}}
// Fishing pond, reeds and ruins
collision.circle(29,-3,9.5,'pond');ball(0x6ab5c5,29,.04,-3,13,.09,10);ball(0x91d1ce,27,.1,-4,9,.025,6);
house(34,9,0x567b79);
for(let i=0;i<14;i++){let x=-46+rnd()*92,z=-68-rnd()*12,sx=2+rnd()*3,sy=2+rnd()*6,sz=2+rnd()*3;if(Math.abs(x)>15){const r=shape(new T.DodecahedronGeometry(1,0),0x92958a,x,.6,z,sx,sy,sz);r.rotation.y=i*.6;collision.circle(x,z,Math.min(sx,sz)*.78,'boulder')}}
for(let i=0;i<8;i++){let x=-43+i*12;cone(0x777d79,x,6,-86,11,15,10);cone(0xe1e4dc,x,12,-86,2.8,4,2.5);collision.circle(x,-86,6.7,'mountain peak')}
// Cave entrance, stone walls, bowl and giant cat
// A physically enclosed cave, open only at the south/front entrance.
for(const [x,z,w,d] of MOUNTAIN_WALLS){
 box(0x646563,x,1.85,z,w,3.7,d);collision.rect(x,z,w,d,'mountain wall');
 for(let i=0;i<Math.ceil(Math.max(w,d)/3);i++){const a=(i+.5)/Math.ceil(Math.max(w,d)/3)-.5;const r=shape(new T.DodecahedronGeometry(1,0),0x777b70,x+(w>d?a*w:0),2.7,z+(d>w?a*d:0),w>d?1.8:1.5,1.6,d>w?1.8:1.5);r.rotation.y=i*.83}
}
box(0x565c59,0,5.7,-80,12,2,2);
box(0x96917d,0,.03,-70,9,.06,13);
const cat=buildArchie(scene,-1.2,0,-77);
const tail=cat.userData.tail;
collision.rect(-2.5,-77.1,7.4,3.5,'Archie');
collision.rect(-1.2,-73.9,3.5,1.6,'Archie paws');
const catHome=cat.position.clone(),biteStart=new T.Vector3(),biteDirection=new T.Vector3();
let biteAt=null,eatenCount=0,nearWarn=false,recoveringAudio=false;
let feedbackUntil=0,spookyNoiseUntil=0;
function sound(key){if(recoveringAudio)return;spookyNoiseUntil=performance.now()+400;void playEffect(key);if(['item','solve','rune','wrong'].includes(key)){
 const el=$('feedback');el.textContent={item:'✦ ITEM FOUND',solve:'✦ PUZZLE SOLVED',rune:'✦',wrong:'TRY AGAIN'}[key];el.dataset.kind=key;el.hidden=false;feedbackUntil=performance.now()+1800;
 el.getAnimations().forEach(a=>a.cancel());el.animate([{opacity:0,transform:'translate(-50%,12px) scale(.8)'},{opacity:1,transform:'translate(-50%,0) scale(1)'},{opacity:1,offset:.65},{opacity:0,transform:'translate(-50%,-15px)'}],{duration:1800,fill:'forwards'});
}}
const dangerRing=new T.Mesh(new T.RingGeometry(.97,1,64),new T.MeshBasicMaterial({color:0xd6a14f,transparent:true,opacity:.32,side:T.DoubleSide,depthWrite:false}));
dangerRing.rotation.x=-Math.PI/2;dangerRing.scale.set(9,7,1);dangerRing.position.set(-1.2,.075,-74.5);dangerRing.visible=false;scene.add(dangerRing);
function dangerDistance(){return Math.hypot((hero.position.x+1.2)/9,(hero.position.z+74.5)/7)}
function clearMovement(){keys.clear();joy={x:0,z:0};$('knob').style.transform='none'}
function beginBite(now){
 biteAt=now;eatenCount++;sound('chomp');biteStart.copy(hero.position);
 biteDirection.set(biteStart.x-catHome.x,0,biteStart.z-catHome.z).normalize();
 distraction=false;distractionUntil=0;active=null;clearMovement();$('prompt').hidden=true;
 $('mapPanel').hidden=true;$('chomp').hidden=false;$('chomp').textContent='CHOMP!';
 closeDialog();update();
}
function updateBite(now){
 const elapsed=now-biteAt;
 if(elapsed<1250){
  const lunge=Math.sin(Math.PI*Math.min(elapsed/1250,1))*1.7;
  cat.position.copy(catHome).addScaledVector(biteDirection,lunge);
  cat.rotation.x=.12*Math.sin(Math.PI*elapsed/1250);
  cat.userData.mouth.visible=elapsed>110&&elapsed<1080;
  cat.userData.tongue.visible=cat.userData.mouth.visible;
  const t=T.MathUtils.smoothstep(elapsed,220,1000);
  cat.updateMatrixWorld(true);
  const mouth=cat.localToWorld(new T.Vector3(0,2.66,3.0));
  hero.position.copy(biteStart).lerp(mouth,t);hero.position.y+=Math.sin(Math.PI*t)*.9;
  hero.scale.setScalar(Math.max(.02,1-t*.98));hero.visible=elapsed<1000;
 }else if(elapsed<1950){
  hero.visible=false;cat.position.copy(catHome);cat.rotation.x=0;
  cat.userData.mouth.visible=false;cat.userData.tongue.visible=false;
 }else{
  cat.position.copy(catHome);cat.rotation.x=0;hero.visible=true;hero.scale.setScalar(1);
  hero.position.set(-4,0,-63);camera.position.set(-4,21,-53);clearMovement();
  biteAt=null;nearWarn=false;$('chomp').hidden=true;
  toast('Back at the mountain entrance. Distract Archie before approaching!');update();
 }
}

collision.circle(0,-68.8,1.55,'golden bowl');
const bowl=group(0,0,-68.8);cyl(0xb88724,0,.35,0,1.65,.65,1.65,bowl);cyl(0x75531d,0,.72,0,1.45,.08,1.45,bowl);let rim=new T.Mesh(new T.TorusGeometry(1.52,.14,8,32),mat(0xf9d77b));rim.rotation.x=Math.PI/2;rim.position.y=.76;bowl.add(rim);
const characters=[];
function person(x,z,role){const g=buildCharacter(scene,x,z,role);characters.push(g);if(role!=='hero')collision.circle(x,z,.45,role);return g}
const hero=person(0,39,'hero');const princess=person(6,-73,'princess');
const world=buildExpansion({scene,box,ball,cone,cyl,group,tree,path,house,rnd,collision});
const south=buildSouth({scene,box,ball,cone,cyl,group,collision});
const puzzles=createPuzzles();
const iconTextures=new Map();
function markerTexture(kind){
 if(iconTextures.has(kind))return iconTextures.get(kind);
 const c=document.createElement('canvas');c.width=c.height=128;const ctx=c.getContext('2d');
 ctx.beginPath();ctx.moveTo(10,12);ctx.lineTo(118,12);ctx.lineTo(118,91);ctx.lineTo(77,91);ctx.lineTo(64,118);ctx.lineTo(51,91);ctx.lineTo(10,91);ctx.closePath();
 ctx.fillStyle='#173b50';ctx.fill();ctx.strokeStyle='#fff4c7';ctx.lineWidth=7;ctx.stroke();
 ctx.fillStyle='#fff4c7';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 68px sans-serif';ctx.fillText(kind,64,53);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;iconTextures.set(kind,t);return t
}
function iconKind(id){return ['keeper','mazehint','engineer','inscription'].includes(id)?'!':id.startsWith('wheel')||id.startsWith('rune')?'?':id==='beast'?'!':'+'}
const landmarks=[];
function point(id,label,x,z,action){let g=group(x,0,z);
 const marker=new T.Sprite(new T.SpriteMaterial({map:markerTexture(iconKind(id)),transparent:true,depthTest:true}));
 marker.scale.set(.95,.95,1);marker.position.y=2.9;g.add(marker);
 landmarks.push({id,label,x,z,action,g,marker});return g
}
const epilogue={
 keeper:['Speak to the Cat Keeper','The kingdom owes you a great debt. We have put breakfast on the royal calendar. Never again!'],
 fries:['Speak to the cook','French fries for our hero! Archie gets his own portion now. The whole village is celebrating.'],
 mazehint:['Speak to the woodland tinkerer','That feather toy certainly did the trick! I am making a giant scratching post for Archie next.'],
 engineer:['Speak to the engineer','The river is flowing, the princess is safe, and I can finally take a holiday. Thank you, friend!'],
 princess:['Speak to the princess','You saved me and made a friend of Archie. I promise to feed him every morning. Stay and explore my kingdom as long as you like!'],
 lure:['Pet the little guardian','The little cat rubs against your boots and chirps happily.']
};
function available(p){if(p.id.startsWith('fun'))return !p.done;if(p.id==='spookyseek'||p.id==='musicstones')return true;if(won)return p.id==='snuggle'||Object.hasOwn(epilogue,p.id);return !(p.id==='snuggle'&&!won)&&!(p.id==='toy'&&!puzzles.gate)&&!(p.id==='bowl'&&has('Bowl filled'))&&!(p.id==='toy'&&has('Cat toy'))&&!(p.id==='food'&&has('Magic wet food'))&&!(p.id==='fries'&&has('French fries'))&&!(p.id==='torch'&&has('Torch'))&&!(p.id==='lure'&&puzzles.gate)&&!(p.id==='beast'&&has('Bowl filled'))&&!(p.id==='princess'&&won)}

const inventory=new Set();let started=false,won=false,keeper=false,braziers=0,distraction=false,distractionUntil=0,active=null,dialogAt=null;
function toast(t){
 if(recoveringAudio)return;
 $('dialogText').textContent=t;$('toast').hidden=false;dialogAt=performance.now();clearMovement();
}
function closeDialog(){
 if(dialogAt===null)return;
 if(distraction&&!has('Bowl filled'))distractionUntil+=performance.now()-dialogAt;
 dialogAt=null;$('toast').hidden=true;clearMovement();active=nearest();
}
$('dialogContinue').onclick=closeDialog;

function item(s){if(!inventory.has(s)){inventory.add(s);sound(s==='Bowl filled'?'solve':'item')}update()}
const has=s=>inventory.has(s);
function objective(){
 if(won)return 'The kingdom is safe! Explore freely or snuggle Archie.';
 if(!keeper)return 'Speak to the Royal Cat Keeper in the village.';
 if(!has('French fries'))return 'Visit the village cook. Bring a snack for the forest cat.';
 if(!has('Cat toy'))return 'Find your way through Whiskerwood Maze. The little guardian loves fries.';
 if(!has('Torch'))return 'Restore the Silverstream waterworks. Read the engineer’s riddle.';
 if(!has('Magic wet food'))return 'Find the Starwatch Hill inscription, then solve the Temple of Four Lights.';
 if(!distraction)return 'Distract Archie before approaching. Hungry cats eat adventurers!';
 return has('Bowl filled')?'The cat is fed! Rescue the princess on the right.':'Fill the golden bowl before the distraction expires.';
}
let hud=null;
function update(){hud?.update(false)}
const spot=id=>{const p=landmarks.find(p=>p.id===id);return p?{x:p.x,z:p.z}:null};
// The main story, one step per line in the quest book. text() is what to do now.
function story(){
 return [
  ['Met the Royal Cat Keeper',keeper,'keeper'],
  ['Got French fries from the cook',has('French fries'),'fries'],
  ['Found the feather toy',has('Cat toy'),puzzles.gate?'toy':'lure'],
  ['Earned the torch',has('Torch'),puzzles.waterSolved?'torch':'engineer'],
  ['Claimed the magic wet food',has('Magic wet food'),puzzles.runesSolved?'food':has('Torch')?'runesun':'inscription'],
  ['Filled the golden bowl',has('Bowl filled'),distraction?'bowl':'beast'],
  ['Rescued the princess',won,'princess']
 ].map(([name,done,id])=>({name,done,text:objective,get target(){return spot(id)}}));
}
const nearest2=list=>list.sort((a,b)=>Math.hypot(a.x-hero.position.x,a.z-hero.position.z)-Math.hypot(b.x-hero.position.x,b.z-hero.position.z))[0]||null;
function sideQuests(){
 const rides=activities.status(),friends=critters.status(),dragon=secret.status();
 const list=[
  {id:'treasure',icon:'💎',name:'Buried treasure',have:fun.treasures,total:6,hint:'Look for little crossed mounds of dirt.',target:()=>nearest2(landmarks.filter(p=>p.id.startsWith('funtreasure')&&!p.done).map(p=>({x:p.x,z:p.z})))},
  {id:'butterflies',icon:'🦋',name:'Net the butterflies',have:fun.butterflies,total:8,hint:'Run into them in the meadow.',target:()=>nearest2(friends.flies.filter(f=>!f.got))},
  {id:'sheep',icon:'🐑',name:'Herd the sheep',have:fair.sheep,total:5,hint:'Walk behind them toward the pen.',target:()=>nearest2(friends.sheep.filter(s=>!s.home))},
  {id:'stars',icon:'🌟',name:'Light the Ferris wheel',have:rides.stars,total:5,hint:'Bounce on the toadstools.',target:()=>({x:-3,z:81})},
  {id:'fish',icon:'🐟',name:'Catch fish',have:Math.min(rides.caught,8),total:8,hint:'Cast at the pond and pull when the bobber dips.',target:()=>spot('funfish')},
  {id:'spooky',icon:'👻',name:'Hide-and-seek with Spooky',have:spookyFound,total:5,hint:'Start the game in the village.',target:()=>spookyPlaying?{x:spooky.position.x,z:spooky.position.z}:spot('spookyseek')},
  {id:'fries',icon:'🍟',name:'French Fry Frenzy',score:'Best '+fun.fryBest,hint:'Catch falling fries in your basket.',target:()=>spot('funfry')},
  {id:'race',icon:'🏁',name:'Woodland race',score:fun.raceBest===null?'No time yet':'Best '+fun.raceBest.toFixed(1)+'s',hint:'Run through every flag.',target:()=>spot('funrace')}
 ];
 if(dragon.open)list.unshift({id:'dragon',icon:'🐉',name:'Dragon rainbow rings',score:dragon.rings+' of 8',hint:'Go through the rainbow door beside your cottage.',target:()=>spot('funsecret')});
 return list;
}
function satchel(){
 const icons={'French fries':'🍟','Cat toy':'🪶','Torch':'🔥','Magic wet food':'🥫','Bowl filled':'🥣'};
 return Object.entries(icons).map(([name,icon])=>({name,icon,have:inventory.has(name)}));
}
person(-3,32,'keeper');point('keeper','Speak to the Cat Keeper',-3,32,()=>{keeper=true;toast('The princess forgot breakfast! Find the sacred wet food. Speak to the cook first, then explore the maze, waterworks and ancient temple. Open your map for directions.');update()});
person(4,28,'cook');point('fries','Collect French fries',4,28,()=>{item('French fries');toast('A snack fit for Archie! The giant cat loves these, too.')});
// Whiskerwood: navigate alternating hedge gaps; lure the little guardian.
person(-43,15,'tinkerer');point('mazehint','Speak to the woodland tinkerer',-43,15,()=>toast('The hedge maze has one winding path. Enter through the eastern opening and follow the gaps. The little guardian at the far end loves fries.'));
const kitten=buildArchie(scene,-75,0,24);kitten.scale.setScalar(.23);kitten.rotation.y=Math.PI/2;
point('lure','Offer fries to the little guardian',-75,25,()=>{const wasOpen=puzzles.gate;if(!puzzles.lure(has('French fries')))return toast('The little cat sniffs your empty hands. Bring French fries.');kitten.position.set(-76,0,26);world.gate.userData.open=true;if(!wasOpen)sound('solve');toast('The kitten sits on the pressure plate. The wooden gate opens!');update()});
collision.rect(-75,30,1.5,1,'treasure chest',()=>!has('Cat toy'));
const toyChest=group(-75,0,30);box(0x99633f,0,.4,0,1.4,.8,.9,toyChest);box(0xe4bc67,0,.85,0,1.5,.12,1,toyChest);
point('toy','Open the tinkerer’s chest',-75,30,()=>{if(!puzzles.claimToy())return toast('The guardian controls the gate. Offer him fries to enter the treasure enclosure.');item('Cat toy');toyChest.visible=false;toast('You found the feather toy!')});
// Silverstream: infer the three wheel positions from a riddle.
person(62,35,'engineer');point('engineer','Read the engineer’s riddle',62,35,()=>toast('The outer channels are twins: they rise and rest together. The middle channel must oppose them. Exactly two channels must flow.'));
function syncWater(){world.wheels.forEach((g,i)=>{g.rotation.z=puzzles.water[i]?Math.PI/4:0;world.streams[i].visible=puzzles.water[i]})}
for(let i=0;i<3;i++){const names=['West','Middle','East'];point('wheel'+i,'Turn '+names[i]+' wheel',54+i*8,30,()=>{const before=puzzles.waterSolved;puzzles.flip(i);syncWater();sound(puzzles.waterSolved&&!before?'solve':'rune');toast(names[i]+' channel is '+(puzzles.water[i]?'OPEN':'CLOSED')+(puzzles.waterSolved?' — the river flows correctly!':' · '+puzzles.water.filter(Boolean).length+' channels flowing'));update()})}
const torchReward=group(70,0,35);cyl(0x795132,0,.8,0,.12,1.6,.12,torchReward);cyl(0xd6aa57,0,1.6,0,.24,.35,.24,torchReward);ball(0xffa32f,0,1.92,0,.19,.35,.19,torchReward);
point('torch','Claim the engineer’s torch',70,35,()=>{if(!puzzles.waterSolved)return toast('The waterworks are not balanced. Read the engineer’s riddle.');item('Torch');torchReward.visible=false;toast('The restored waterworks earn you a torch. Seek the Starwatch inscription.')});
// Starwatch clue is deliberately separate from the temple.
point('inscription','Read the ancient inscription',-47,-49,()=>toast('The moon awakens the leaf. The leaf greets the sun. The sun yields to the star.'));
const runeNames=['sun','moon','star','leaf'],runeColors=[0xe4b44a,0x98b5db,0xe3d6a3,0x7bae68],flames=[];
const runePositions=[[40,-45],[56,-45],[56,-51],[40,-51]];
function glyph(g,type,color){
 const m=new T.MeshStandardMaterial({color,roughness:1,emissive:color,emissiveIntensity:.15});
 const sh=new T.Shape();
 if(type==='star'){for(let j=0;j<10;j++){let a=Math.PI/2+j*Math.PI/5,r=j%2?.24:.57;let x=Math.cos(a)*r,y=Math.sin(a)*r;j?sh.lineTo(x,y):sh.moveTo(x,y)}sh.closePath()}
 else if(type==='moon'){sh.absarc(0,0,.52,0,Math.PI*2,false);const hole=new T.Path();hole.absarc(.21,.13,.4,0,Math.PI*2,true);sh.holes.push(hole)}
 else if(type==='leaf'){sh.moveTo(0,.56);sh.quadraticCurveTo(.65,.05,0,-.55);sh.quadraticCurveTo(-.65,.05,0,.56)}
 else{for(let j=0;j<16;j++){let a=j*Math.PI/8,r=j%2?.34:.56;j?sh.lineTo(Math.cos(a)*r,Math.sin(a)*r):sh.moveTo(Math.cos(a)*r,Math.sin(a)*r)}sh.closePath()}
 const mesh=new T.Mesh(new T.ShapeGeometry(sh),m);mesh.rotation.x=-Math.PI/2;mesh.position.y=.10;g.add(mesh);
}
function syncRunes(){braziers=puzzles.runes.length;flames.forEach((f,i)=>f.visible=puzzles.runes.includes(runeNames[i]));update()}
for(let i=0;i<4;i++){
 const [x,z]=runePositions[i],g=group(x,0,z);collision.circle(x,z,.55,'brazier');
 cyl(0x81765e,0,.45,0,.38,.9,.38,g);cyl(0x3c3935,0,1,0,.6,.2,.6,g);
 const f=cone(0xffa73a,0,1.55,0,.37,.95,.37,g);f.visible=false;flames.push(f);
 const plaque=group(x,0,z+1.3);box(0x585a56,0,.05,0,1.5,.1,1.5,plaque);glyph(plaque,runeNames[i],runeColors[i]);
 point('rune'+runeNames[i],'Light the '+runeNames[i]+' brazier',x,z,()=>{
  const before=puzzles.runesSolved;const r=puzzles.light(runeNames[i],has('Torch'));syncRunes();if(r==='wrong'||r==='no-torch')sound('wrong');else if(r==='correct')sound('rune');else if(!before)sound('solve');
  toast(r==='no-torch'?'You need the torch.':r==='wrong'?'The flames go out. The ancient order was wrong.':r==='solved'?'All four flames shine! The sacred food is released.':'The '+runeNames[i]+' flame holds. ('+braziers+'/4)');
 });
}
collision.circle(48,-48,.55,'food pedestal',()=>!has('Magic wet food'));
let food=group(48,0,-48);cyl(0x9472b9,0,.6,0,.52,.65,.52,food);cyl(0xe1dbcb,0,.95,0,.53,.1,.53,food);
point('food','Claim the sacred wet food',48,-48,()=>{if(!puzzles.runesSolved)return toast('The four flames must be lit in the ancient order. Seek Starwatch Hill.');item('Magic wet food');food.visible=false;toast('The legendary magic wet food! Take it to Ravenous Mountain.')});
point('beast','Distract the Ravenous Beast',-4,-66,()=>{if(!has('French fries')||!has('Cat toy'))return toast('You need both the fries and the cat toy.');distraction=true;distractionUntil=performance.now()+14000;toast('The beast pounces on the toy! You have 14 seconds to reach the bowl.');update()});
point('bowl','Fill the golden bowl',0,-68.8,()=>{if(!has('Magic wet food'))return toast('Ordinary food cannot satisfy the beast.');if(!distraction||performance.now()>distractionUntil)return toast('Distract the beast before approaching its prized bowl.');if(!has('Bowl filled')){item('Bowl filled');ball(0x9d634e,0,.77,0,1.28,.22,1.28,bowl);cat.rotation.x=-.08;toast('The beast devours the magical food and begins to purr. Rescue the princess!')}});
point('princess','Rescue the princess',6,-73,()=>{if(!has('Bowl filled'))return toast('The hungry beast will not let the princess leave.');won=true;closeDialog();update();$('cover').classList.add('victory');$('cover').innerHTML='<article><small>THE KINGDOM IS SAFE</small><h1>Happily ever after</h1><p>The princess promises never to forget breakfast again. The giant cat curls up for a well-earned nap.</p><p>Built for Nora using Nora’s ideas · Inspired by Archie</p><button id="continue">Return to the kingdom</button></article>';$('cover').hidden=false;celebrate();$('continue').onclick=()=>{$('cover').hidden=true;document.querySelectorAll('.victorySpark').forEach(n=>n.remove())}});
function celebrate(){
 const cover=$('cover');
 for(let i=0;i<24;i++){const e=document.createElement('span');e.className='victorySpark';e.textContent='✦';e.style.left=(5+(i*37)%90)+'%';e.style.top=(5+(i*23)%78)+'%';e.style.animationDelay=(i%9*.13)+'s';cover.append(e)}
}
let snuggleUntil=0;
point('snuggle','Snuggle Archie',-4,-71,()=>{snuggleUntil=performance.now()+6500;void playEffect('purr');toast('Archie nuzzles you and purrs happily. You are his favorite human!');});
const keys=new Set();let joy={x:0,z:0};addEventListener('keydown',e=>{if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key))e.preventDefault();keys.add(e.key.toLowerCase());if((e.key.toLowerCase()==='e'||(dialogAt!==null&&(e.key==='Enter'||e.key===' ')))&&!e.repeat)interact()});addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));addEventListener('blur',()=>{keys.clear();joy={x:0,z:0}});
const stick=$('stick');function joystick(e){let r=stick.getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)/42,z=(e.clientY-r.top-r.height/2)/42,l=Math.max(1,Math.hypot(x,z));joy={x:x/l,z:z/l};$('knob').style.transform='translate('+joy.x*37+'px,'+joy.z*37+'px)'}
stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);joystick(e)};stick.onpointermove=e=>{if(stick.hasPointerCapture(e.pointerId))joystick(e)};stick.onlostpointercapture=stick.onpointerup=stick.onpointercancel=()=>{joy={x:0,z:0};$('knob').style.transform='none'};$('act').onclick=interact;
function interact(){if(hud?.isOpen()||playingStones||fryPlaying)return;if(dialogAt!==null){closeDialog();return}if(activities.action()||critters.busy()||secret.action())return;if(started&&biteAt===null&&$('cover').hidden&&active&&available(active)){if(won&&epilogue[active.id])toast(epilogue[active.id][1]);else active.action()}}
$('start').onclick=()=>{started=true;unlockMusic();$('cover').hidden=true;toast('Find the Royal Cat Keeper. Explore the kingdom. Follow the arrow, or open the Menu.');update()};
function region(x,z){return z>60&&Math.abs(x)>=28?'Royal Adventure Fair':z>59&&Math.abs(x)<28?'French Fry World':z<-64&&Math.abs(x)<20?'Ravenous Mountain':x>32&&z<-31?'Temple of Four Lights':x>40&&z>0?'Silverstream Waterworks':x<-44&&z>-8&&z<36?'Whiskerwood Maze':x<-30&&z<-32?'Starwatch Hill':z>20&&Math.abs(x)<25?'Royal Village':'Rolling Meadows'}
let localCue=null;
function scoreCue(){
 if(won&&!$('cover').hidden)return 'victory';
 if(biteAt!==null)return 'boss';
 const x=hero.position.x,z=hero.position.z;
 if(z<-64&&Math.abs(x)<12)return has('Bowl filled')?'calm':'boss';
 const spots=[['village',0,32,16],['forest',-63,15,23],['water',62,27,19],['temple',48,-48,16],['starwatch',-47,-52,13]];
 const inside=spots.filter(([k,a,b,r])=>Math.hypot(x-a,z-b)<r+(localCue===k?3:0)).sort((a,b)=>Math.hypot(x-a[1],z-a[2])-Math.hypot(x-b[1],z-b[2]));
 localCue=inside[0]?.[0]||null;
 return localCue||'world';
}
function nearest(){return landmarks.filter(p=>available(p)&&Math.hypot(hero.position.x-p.x,hero.position.z-p.z)<2.7).sort((a,b)=>Math.hypot(hero.position.x-a.x,hero.position.z-a.z)-Math.hypot(hero.position.x-b.x,hero.position.z-b.z))[0]||null}
// Spooky is a small, independent grey cat with a sound-sensitive flee state.
const spooky=group(12,0,43);spooky.name='Spooky';
const grey=0x777e87,darkGrey=0x555d68;
ball(grey,0,.43,-.12,.27,.28,.47,spooky);
ball(grey,0,.65,.28,.24,.25,.23,spooky);
for(const side of [-1,1]){
 const ear=cone(darkGrey,side*.15,.92,.28,.105,.25,.10,spooky);ear.rotation.z=-side*.18;
 ball(0xc3d78a,side*.10,.68,.48,.052,.055,.025,spooky);
}
ball(0xb88d91,0,.59,.50,.045,.03,.025,spooky);
const spookyLegs=[];
for(const x of [-.16,.16])for(const z of [-.34,.17]){
 const leg=group(0,0,0);scene.remove(leg);spooky.add(leg);leg.position.set(x,.32,z);
 ball(darkGrey,0,-.15,0,.075,.19,.08,leg);spookyLegs.push(leg);
}
const spookyTail=group(0,0,0);scene.remove(spookyTail);spooky.add(spookyTail);spookyTail.position.set(0,.46,-.49);
const st=cyl(grey,0,.22,-.13,.065,.55,.065,spookyTail);st.rotation.x=-.52;
const tag=new T.Sprite(new T.SpriteMaterial({map:(()=>{const c=document.createElement('canvas');c.width=256;c.height=64;const a=c.getContext('2d');a.font='bold 32px sans-serif';a.textAlign='center';a.strokeStyle='#26313b';a.lineWidth=7;a.strokeText('Spooky',128,42);a.fillStyle='#fff';a.fillText('Spooky',128,42);return new T.CanvasTexture(c)})(),transparent:true}));tag.position.y=1.45;tag.scale.set(2,.5,1);spooky.add(tag);
let spookyUntil=0,spookyHeading=0,spookyState='resting';
const hidingPlaces=[[12,43,'near the village'],[-19,38,'west of the village'],[20,16,'near the meadow'],[-35,15,'near the woodland entrance'],[43,36,'near the waterworks']];
let spookyRound=-1,spookyFound=0,spookyPlaying=false;
const seek=point('spookyseek','Play Spooky hide-and-seek',-3,39,()=>{
 if(spookyPlaying)return toast('Find Spooky! Look '+hidingPlaces[spookyRound][2]+'. Walk close, then stand very still.');
 spookyPlaying=true;spookyFound=0;spookyRound=-1;hideSpooky();
 toast('Spooky wants to play hide-and-seek! Look '+hidingPlaces[spookyRound][2]+'. Approach slowly and stand still nearby.');
});
function hideSpooky(){
 spookyRound=(spookyRound+1)%hidingPlaces.length;
 const [x,z]=hidingPlaces[spookyRound];spooky.position.set(x,0,z);spookyUntil=0;spookyQuiet=0;
}
let spookyQuiet=0;

function updateSpooky(dt,time,moving){
 const dx=spooky.position.x-hero.position.x,dz=spooky.position.z-hero.position.z,d=Math.hypot(dx,dz);
 if(started&&((moving&&d<12)||(d<12&&performance.now()<spookyNoiseUntil))){
  spookyUntil=performance.now()+2400;spookyHeading=Math.atan2(dx,dz);
 }
 if(spookyPlaying){
 if(!moving&&d<4.5&&dialogAt===null)spookyQuiet+=dt;else spookyQuiet=0;
 if(spookyQuiet>1.1){
  spookyFound++;spookyQuiet=0;
  if(spookyFound>=5){spookyPlaying=false;spookyUntil=0;toast('You found Spooky five times! Hide-and-seek champion! Come back to the village to play again.');sound('solve');}
  else{hideSpooky();toast('Found Spooky! '+spookyFound+'/5. Next hiding place: '+hidingPlaces[spookyRound][2]+'.');}
 }
 // During hide-and-seek, close footsteps make Spooky crouch and scoot rather than flee across the kingdom.
 if(d<12&&moving)spookyUntil=performance.now()+180;
}
const fleeing=performance.now()<spookyUntil;spookyState=fleeing?'fleeing':'resting';
 if(fleeing){
  for(const offset of [0,.65,-.65,1.4,-1.4,Math.PI]){
   const a=spookyHeading+offset,x=spooky.position.x+Math.sin(a)*dt*(spookyPlaying?2.2:11),z=spooky.position.z+Math.cos(a)*dt*(spookyPlaying?2.2:11);
   if(Math.abs(x)<85&&Math.abs(z)<85&&!blocked(x,z)&&!collision.hit(x,z)){spooky.position.x=x;spooky.position.z=z;spooky.rotation.y=a;spookyHeading=a;break}
  }
 }
 tag.visible=!spookyPlaying||d<7;
 spooky.position.y=fleeing?Math.abs(Math.sin(time*19))*.13:0;
 spookyLegs.forEach((l,i)=>l.rotation.x=fleeing?Math.sin(time*24+i*Math.PI/2)*.85:0);
 spookyTail.rotation.y=Math.sin(time*(fleeing?9:2))*.22;
}
let playingStones=false;
const stoneColors=[0x986b77,0xc28a65,0xc5b36d,0x8eac78,0x6da9a7,0x7797c4,0x9986bc,0xc68da8];
const stoneMeshes=[];
for(let i=0;i<8;i++){
 const a=(i-3.5)*.31,x=-37+Math.sin(a)*3.8,z=-54+Math.cos(a)*3.8;
 const rock=shape(new T.DodecahedronGeometry(1,0),stoneColors[i],x,.65,z,.65,.85,.65);
 stoneMeshes.push(rock);collision.circle(x,z,.55,'musical stone');
}
point('musicstones','Play the musical stones',-37,-54,()=>{
 playingStones=true;clearMovement();setPerformance(true);$('stonePanel').hidden=false;
});
const notes=[60,62,64,65,67,69,71,72],names=['C','D','E','F','G','A','B','C'];
function hitStone(i){
 if(!playingStones)return;stoneNote(notes[i]);
 const b=$('stoneKeys').children[i];b.classList.add('lit');clearTimeout(b.noteTimer);b.noteTimer=setTimeout(()=>b.classList.remove('lit'),240);
}
notes.forEach((n,i)=>{const b=document.createElement('button');b.innerHTML=names[i]+'<small>'+(i+1)+'</small>';b.setAttribute('aria-label','Play '+names[i]+' '+(i+1));b.style.borderColor='#'+stoneColors[i].toString(16).padStart(6,'0');b.onpointerdown=e=>{e.preventDefault();hitStone(i)};b.onclick=e=>{if(e.detail===0)hitStone(i)};$('stoneKeys').append(b)});
function leaveStones(){playingStones=false;$('stonePanel').hidden=true;clearMovement();setPerformance(false)}
$('stoneExit').onclick=leaveStones;
addEventListener('keydown',e=>{if(!playingStones)return;if(e.key==='Escape')leaveStones();else if(/^[1-8]$/.test(e.key)&&!e.repeat)hitStone(Number(e.key)-1)});
// Optional activities never alter main-quest inventory.
const fun={butterflies:0,treasures:0,raceBest:null,fryBest:0};
function funHud(){hud?.update(false)}
function freeSpot(x,z){for(let r=0;r<8;r+=.5)for(let a=0;a<Math.PI*2;a+=.6){const u=x+r*Math.cos(a),v=z+r*Math.sin(a);if(!blocked(u,v)&&!collision.hit(u,v))return [u,v]}return [x,z]}
const raceRoute=[[-35,40],[-45,43],[-53,48],[-44,55],[-32,52],[-30,43]].map(([x,z])=>freeSpot(x,z));
let raceStart=0,raceIndex=0;
const raceFlags=raceRoute.map(([x,z],i)=>{const g=group(x,0,z);cyl(0x704d35,0,1,0,.06,2,.06,g);box(0xf2cb64, .35,1.75,0,.7,.45,.07,g);g.visible=false;return g});
point('funrace','Start woodland race',...raceRoute[0],()=>{raceStart=performance.now();raceIndex=1;raceFlags.forEach((g,i)=>g.visible=i===raceIndex);toast('Woodland race! Follow the golden flags in order. Your timer starts when you close this message.');raceStart=-1});
function updateRace(){
 if(raceStart===-1&&dialogAt===null)raceStart=performance.now();
 if(raceStart<=0)return;
 const [x,z]=raceRoute[raceIndex];
 $('raceTimer').hidden=false;$('raceTimer').textContent='Race '+((performance.now()-raceStart)/1000).toFixed(1)+'s · '+raceIndex+'/'+(raceRoute.length-1);
 if(Math.hypot(hero.position.x-x,hero.position.z-z)<2.2){
 raceFlags[raceIndex].visible=false;raceIndex++;
 if(raceIndex===raceRoute.length){const t=(performance.now()-raceStart)/1000;fun.raceBest=fun.raceBest===null?t:Math.min(t,fun.raceBest);raceStart=0;$('raceTimer').hidden=true;funHud();sound('solve');toast('Race complete! '+t.toFixed(1)+' seconds. Try to beat your best time!')}
 else{raceFlags[raceIndex].visible=true;sound('rune')}
 }
}
const fryWorld=group(0,0,70);
box(0xe7b958,0,.04,0,28,.08,18,fryWorld);
for(const x of [-10,10]){box(0xb94b37,x,1.6,2,2.5,3.2,2,fryWorld);for(let j=0;j<5;j++)box(0xf7cf57,x-1+j*.5,3.4+(j%2)*.3,2,.35,2,.35,fryWorld)}
let fryPlaying=false,fryScore=0,fryStart=0,fryLast=0,fryBasket=.5,fryDrops=[];
point('funfry','Play French Fry Frenzy',0,70,()=>{fryPlaying=true;clearMovement();fryScore=0;fryStart=performance.now();fryLast=0;fryDrops=[];fryBasket=.5;$('fryPanel').hidden=false});
const fryCanvas=$('fryCanvas'),fc=fryCanvas.getContext('2d');
function moveBasket(e){const r=fryCanvas.getBoundingClientRect();fryBasket=T.MathUtils.clamp((e.clientX-r.left)/r.width,.08,.92)}
fryCanvas.onpointerdown=e=>{fryCanvas.setPointerCapture(e.pointerId);moveBasket(e)};fryCanvas.onpointermove=moveBasket;
function finishFry(){fryPlaying=false;$('fryPanel').hidden=true;clearMovement();fun.fryBest=Math.max(fun.fryBest,fryScore);funHud();sound('solve');toast('French Fry Frenzy: '+fryScore+' fries caught! Best: '+fun.fryBest+'.')}
$('fryExit').onclick=finishFry;
function updateFry(dt){
 if(!fryPlaying)return;
 const elapsed=(performance.now()-fryStart)/1000;
 if(elapsed>=30){finishFry();return}
 if(keys.has('a')||keys.has('arrowleft'))fryBasket=Math.max(.08,fryBasket-dt*.8);
 if(keys.has('d')||keys.has('arrowright'))fryBasket=Math.min(.92,fryBasket+dt*.8);
 if(elapsed-fryLast>.45){fryLast=elapsed;fryDrops.push({x:.06+Math.random()*.88,y:0,v:.35+Math.random()*.25})}
 fc.fillStyle='#352b22';fc.fillRect(0,0,480,300);
 for(const f of fryDrops){f.y+=dt*f.v;fc.fillStyle='#ffd365';fc.fillRect(f.x*480-5,f.y*300,10,25);if(f.y>.85&&f.y<.97&&Math.abs(f.x-fryBasket)<.10){f.y=2;fryScore++;}}
 fryDrops=fryDrops.filter(f=>f.y<1.1);fc.fillStyle='#c94e39';fc.fillRect(fryBasket*480-45,270,90,24);fc.fillStyle='#f7e3a2';fc.fillRect(fryBasket*480-45,270,90,5);
 $('fryScore').textContent='Caught '+fryScore+' · '+Math.ceil(30-elapsed)+' seconds';
}
funHud();
// Southern adventure fair.
const fair={sheep:0};
const [pondX,pondZ]=freeSpot(-39,73);
const pond=group(pondX,0,pondZ);
ball(0x54a6c5,0,.08,0,5,.12,4,pond);
collision.circle(pondX,pondZ,3.7,'fishing pond');
function shout(text){const el=$('feedback');el.getAnimations().forEach(a=>a.cancel());el.textContent=text;el.dataset.kind='item';el.hidden=false;feedbackUntil=performance.now()+1600}
const activities=createActivities({scene,box,ball,cone,cyl,group,collision,hero,point,landmarks,sound,shout,toast,south,pond:{x:pondX,z:pondZ}});
const cottage=group(25,0,77);
box(0xf0d7ae,0,1.6,0,5,3.2,4,cottage);const roof=cone(0x9369a2,0,3.7,0,5,2,5,cottage);roof.rotation.y=Math.PI/4;
box(0x78513c,0,1,2.04,1.1,2,.12,cottage);collision.rect(25,77,5,4,'Nora cottage');
point('funcottage',"Visit Nora's cottage",25,80,()=>toast("Welcome home, Nora! Your collection: "+fun.butterflies+" butterflies, "+fun.treasures+" treasures, "+activities.status().caught+" fish, "+fair.sheep+" rescued sheep and "+activities.status().stars+" stars.This kingdom is yours to explore."));
person(17,64.9,'cook');
const critters=createCritters({scene,box,ball,cone,cyl,group,collision,blocked,hero,point,landmarks,sound,shout,toast,fun,fair,funHud,freeSpot});
const secret=createSecret({scene,box,ball,cone,cyl,group,hero,camera,point,landmarks,sound,shout,toast,fun});
hud=createHud({hero,quests:sideQuests,story,bag:satchel,drawMap:()=>drawMap(true),clearMovement,explore:()=>'The kingdom is safe! Explore and play.',
 onClose:ms=>{if(distraction&&!has('Bowl filled'))distractionUntil+=ms;if(raceStart)raceStart+=ms;active=nearest()}});
const clock=new T.Clock();const focus=new T.Vector3();function frame(){requestAnimationFrame(frame);let dt=Math.min(clock.getDelta(),.05),time=performance.now()/1000;let heroMoving=false;
const paused=!started||hud.isOpen()||playingStones||fryPlaying||biteAt!==null||dialogAt!==null||!$('cover').hidden;
if(!paused&&!activities.riding()&&!critters.busy()&&!secret.away()){if(distraction&&!has('Bowl filled')&&performance.now()>distractionUntil){distraction=false;toast('The beast lost interest. Try distracting it again.');update()}let x=joy.x+(keys.has('d')||keys.has('arrowright')?1:0)-(keys.has('a')||keys.has('arrowleft')?1:0),z=joy.z+(keys.has('s')||keys.has('arrowdown')?1:0)-(keys.has('w')||keys.has('arrowup')?1:0);let len=Math.hypot(x,z);if(len>.05){let speed=9;const nx=T.MathUtils.clamp(hero.position.x+x/Math.max(1,len)*dt*speed,-LIMIT,LIMIT),nz=T.MathUtils.clamp(hero.position.z+z/Math.max(1,len)*dt*speed,-LIMIT,LIMIT);
const extra=puzzles.gate?[]:[[-75,28,4,.35]];
const beforeX=hero.position.x,beforeZ=hero.position.z;
const pos=slideMove(beforeX,beforeZ,nx-beforeX,nz-beforeZ,(a,b)=>blocked(a,b,extra)||collision.hit(a,b));
hero.position.x=pos.x;hero.position.z=pos.z;
hero.rotation.y=Math.atan2(x,z);heroMoving=Math.hypot(pos.x-beforeX,pos.z-beforeZ)>.001;}hero.position.y=0;
const danger=dangerDistance(),hungry=!has('Bowl filled')&&!distraction&&!won;
if(hungry&&danger<=1){beginBite(performance.now())}
else if(hungry&&danger<1.35&&!nearWarn){nearWarn=true;if(Math.hypot(hero.position.x+4,hero.position.z+66)>=2.7)toast('Archie is watching you. You look delicious!')}
else if(danger>=1.35||!hungry)nearWarn=false;
active=biteAt===null?nearest():null;$('prompt').hidden=!active;if(active)$('prompt').textContent=(won&&epilogue[active.id]?epilogue[active.id][0]:active.label)+' · E / Action';$('region').textContent=region(hero.position.x,hero.position.z)}
activities.update(dt,time,paused);const doing=activities.prompt();if(doing&&!paused){$('prompt').hidden=false;$('prompt').textContent=doing+' · E / Action'}
secret.update(dt,time,paused,{x:joy.x+(keys.has('d')||keys.has('arrowright')?1:0)-(keys.has('a')||keys.has('arrowleft')?1:0),z:joy.z+(keys.has('s')||keys.has('arrowdown')?1:0)-(keys.has('w')||keys.has('arrowup')?1:0)});
if(secret.away()&&!paused){$('prompt').hidden=false;$('prompt').textContent=secret.prompt()+' · E / Action';$('region').textContent=secret.region()}
hud.update(secret.away()||activities.riding()||!started);
if(world.gate.userData.open)world.gate.position.y=T.MathUtils.lerp(world.gate.position.y,3.3,Math.min(1,dt*4));
south.update(time);updateSpooky(dt,time,heroMoving);updateRace();updateFry(dt);critters.update(dt,time,paused);
if(biteAt!==null)updateBite(performance.now());if(feedbackUntil&&performance.now()>feedbackUntil){$('feedback').hidden=true;feedbackUntil=0}
for(const character of characters){
 animateCharacter(character,dt,time,character===hero&&heroMoving&&biteAt===null);
 if(character!==hero&&started&&Math.hypot(hero.position.x-character.position.x,hero.position.z-character.position.z)<5){
  const a=Math.atan2(hero.position.x-character.position.x,hero.position.z-character.position.z);
  const delta=Math.atan2(Math.sin(a-character.rotation.y),Math.cos(a-character.rotation.y));
  character.rotation.y+=delta*Math.min(1,dt*5);
 }
}
dangerRing.visible=started&&!has('Bowl filled')&&!distraction&&biteAt===null&&dangerDistance()<2.6;
dangerRing.material.opacity=.23+Math.sin(time*4)*.1;
for(const p of landmarks){p.marker.visible=available(p)&&!(p===active&&activities.prompt())&&(!p.secret||Math.hypot(hero.position.x-p.x,hero.position.z-p.z)<5);p.marker.position.y=2.95+Math.sin(time*3+p.x)*.12;p.marker.scale.setScalar(p===active?1.15:.95)}
if(won){const near=Math.hypot(hero.position.x+4,hero.position.z+71)<3;cat.rotation.z=Math.sin(time*2)*((near||performance.now()<snuggleUntil)?.025:.006);if(near&&performance.now()>snuggleUntil&&dialogAt===null){snuggleUntil=performance.now()+6500;void playEffect('purr')}}
tail.rotation.y=Math.sin(time*(has('Bowl filled')?.7:1.2))*.14;cat.scale.y=1+Math.sin(time*(has('Bowl filled')?.8:1.4))*.012;

focus.set(hero.position.x,hero.position.y+1,hero.position.z);let target=new T.Vector3(focus.x,focus.y+(focus.z<-63?20:13),focus.z+(focus.z<-63?10:15));camera.position.lerp(target,1-Math.exp(-dt*6));camera.lookAt(focus);renderer.render(scene,camera);drawMap();if(started){const cue=scoreCue();selectMusic(cue);void selectAmbience(cue==='water'?'water':cue==='boss'||cue==='calm'||cue==='temple'?'cave':'wind');footfall(heroMoving&&biteAt===null)}if(distraction&&!has('Bowl filled')){$('timer').hidden=false;$('timer').textContent='Distraction: '+Math.max(0,Math.ceil((distractionUntil-(dialogAt??performance.now()))/1000))+'s'}else $('timer').hidden=true}
camera.position.set(0,14,54);update();requestAnimationFrame(frame);
const debugCheckpoint=new URLSearchParams(location.search).get('checkpoint');
if(['fed-cat','hungry-cat'].includes(debugCheckpoint)){
 $('start').onclick=()=>{
  started=true;unlockMusic();$('cover').hidden=true;
  recoveringAudio=true;puzzles.recover();world.gate.userData.open=true;world.gate.position.y=3.3;syncWater();syncRunes();
  for(const id of ['keeper','fries','toy','torch','food'])landmarks.find(p=>p.id===id).action();
  if(debugCheckpoint==='fed-cat'){
   for(const id of ['beast','bowl'])landmarks.find(p=>p.id===id).action();
   hero.position.set(3.1,0,-68);camera.position.set(2.8,21,-58);
   toast('Recovery checkpoint: the cat is fed. Follow the marker to the princess on the right.');
  }else{
   hero.position.set(-4,0,-63);camera.position.set(-4,21,-53);
   toast('Boss checkpoint: Archie is hungry. Approach at your own risk!');
  }
  update();
  recoveringAudio=false;history.replaceState(null,'',location.pathname);
 };
 document.querySelector('#cover article p').textContent=debugCheckpoint==='fed-cat'?'Development recovery checkpoint: continue after feeding the giant cat.':'Development boss checkpoint: all required items acquired. Archie is still hungry.';
 $('start').textContent=debugCheckpoint==='fed-cat'?'Continue from golden bowl':'Enter Ravenous Mountain';
}

function resizeGame(){const w=document.documentElement.clientWidth,h=document.body.clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false)}
addEventListener('resize',resizeGame);window.visualViewport?.addEventListener('resize',resizeGame);resizeGame();
window.gameStatus=()=>({hud:hud.status(),secret:secret.status(),activities:activities.status(),critters:critters.status(),fun:{...fun},fryPlaying,playingStones,spooky:{playing:spookyPlaying,found:spookyFound,state:spookyState,x:spooky.position.x,z:spooky.position.z},started,won,keeper,dialogOpen:dialogAt!==null,solidCount:collision.solids.length,music:musicStatus(),characterRoles:characters.map(c=>c.userData.character.role),eatenCount,beingEaten:biteAt!==null,inventory:[...inventory],braziers,distraction,puzzles:{water:puzzles.water,runes:puzzles.runes,gate:puzzles.gate},position:{x:hero.position.x,z:hero.position.z},active:active?.id||null});

const mapCanvas=$('mapCanvas'),ctx=mapCanvas.getContext('2d');let lastMap=0;
function drawMap(force=false){if(!ctx||$('mapPanel').hidden||!force&&performance.now()-lastMap<120)return;lastMap=performance.now();
 const w=mapCanvas.width,h=mapCanvas.height,m=20,k=(w-2*m)/180;
 const pos=(x,z)=>[m+(x+90)*k,m+(z+90)*k];
 ctx.fillStyle='#d9dfb6';ctx.fillRect(0,0,w,h);
 ctx.strokeStyle='#b7bc98';ctx.lineWidth=1;for(let i=0;i<=6;i++){let a=m+i*(w-2*m)/6;ctx.beginPath();ctx.moveTo(a,m);ctx.lineTo(a,h-m);ctx.moveTo(m,a);ctx.lineTo(w-m,a);ctx.stroke()}
 ctx.fillStyle='#455d43';ctx.font='bold 11px sans-serif';ctx.fillText('N ↑',8,14);
 for(const r of REGIONS){const [x,z]=pos(r.x,r.z);ctx.fillStyle='#80683c';ctx.beginPath();ctx.arc(x,z,5,0,Math.PI*2);ctx.fill();ctx.fillStyle='#243d31';ctx.textAlign=r.x>30?'right':r.x<-30?'left':'center';ctx.fillText(r.name,x+(r.x>30?10:r.x<-30?-10:0),/Temple|Fair|French/.test(r.name)?z+18:z-9)}
 const goal=hud.target();if(goal){const [a,b]=pos(goal.x,goal.z);ctx.font='20px sans-serif';ctx.textAlign='center';ctx.fillText('⭐',a,b+7)}
 const [x,z]=pos(Math.max(-90,Math.min(90,hero.position.x)),hero.position.z);ctx.fillStyle='#284e9d';ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,z,5,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.textAlign='left';
}
