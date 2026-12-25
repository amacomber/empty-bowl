import * as T from 'three';
// Activities with real action: trampoline stars, the Ferris wheel they power, and fishing.
export function createActivities({scene,box,ball,cone,cyl,group,collision,hero,point,landmarks,sound,shout,toast,south,pond}){
 const landmark=id=>landmarks.find(p=>p.id===id);
 const flat=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);

 // Toadstool trampolines. Every bounce in a row goes higher, so high stars take several.
 const shrooms=[],starSpots=[2.8,4.2,5.4,6.4,7.2];
 for(let i=0;i<5;i++){
  const x=-15+i*6,z=81,g=group(x,0,z);
  cyl(0xf0d9a5,0,.35,0,.4,.7,.4,g);const cap=ball(0xc95d69,0,.8,0,1.2,.4,1.2,g);
  for(const [a,b] of [[-.5,.2],[.4,-.4],[.2,.6]])ball(0xfff4e0,a,1.12,b,.16,.06,.16,g);
  shrooms.push({x,z,g,cap,squash:0});
 }
 function makeStar(size){
  const shape=new T.Shape();
  for(let j=0;j<10;j++){const a=Math.PI/2+j*Math.PI/5,r=(j%2?.42:1)*size;j?shape.lineTo(Math.cos(a)*r,Math.sin(a)*r):shape.moveTo(Math.cos(a)*r,Math.sin(a)*r)}
  const m=new T.Mesh(new T.ShapeGeometry(shape),new T.MeshBasicMaterial({color:0xffe066,side:T.DoubleSide}));scene.add(m);return m;
 }
 const stars=shrooms.map((s,i)=>{const m=makeStar(.6);m.position.set(s.x,starSpots[i],s.z);return {m,got:false,fly:0,from:new T.Vector3()}});
 let bounce=null,starCount=0;
 function startBounce(index){
  const chain=bounce?Math.min(bounce.chain+1,4):0;
  bounce={t:0,chain,height:3+chain*1.4,length:.75+chain*.08};
  shrooms[index].squash=1;sound('step0');
 }

 // Fireworks over the fair.
 const sparks=[],sparkGeo=new T.SphereGeometry(.13,6,5);
 let fireworks=0,nextBurst=0;
 function burst(){
  const x=19+(Math.random()-.5)*14,y=8+Math.random()*3,z=60+(Math.random()-.5)*10;
  const color=[0xff6b81,0xffe066,0x6bd6ff,0x9dff8a,0xd59bff][Math.floor(Math.random()*5)],material=new T.MeshBasicMaterial({color});
  for(let i=0;i<28;i++){
   const m=new T.Mesh(sparkGeo,material);m.position.set(x,y,z);scene.add(m);
   const a=Math.random()*Math.PI*2,u=Math.random()*2-1,r=Math.sqrt(1-u*u);
   sparks.push({m,v:new T.Vector3(Math.cos(a)*r,u,Math.sin(a)*r).multiplyScalar(4+Math.random()*2),life:1.3});
  }
 }

 // Ferris wheel: dark until the five lamp stars come home, then it gives rides.
 const lamps=Array.from({length:5},(_,i)=>{const m=makeStar(.45),a=Math.PI/2+i*Math.PI*2/5;m.position.set(19+Math.cos(a)*3.6,4.6+Math.sin(a)*3.6,57.6);m.visible=false;return m});
 let ride=null,rides=0;
 point('funferris','Look at the dark Ferris wheel',19,60.5,()=>{
  if(starCount<5)return toast('The Ferris wheel is dark! Its five lamp stars blew away to the toadstools behind French Fry World. Bounce and bring them back. ('+starCount+'/5)');
  south.ferris.board();ride={kind:'Ferris wheel',t:0,length:15,back:hero.position.clone()};sound('rune');shout('Up we go!');
 });
 point('funcarousel','Ride the carousel',-17,61.2,()=>{
  ride={kind:'carousel',t:0,length:12,back:hero.position.clone()};south.carousel.see(true);sound('rune');shout('Giddy up!');
 });
 function leaveRide(){
  hero.position.copy(ride.back);hero.position.y=0;hero.rotation.y=Math.PI;ride=null;rides++;south.ferris.speed=.18;south.carousel.see(false);
 }

 // Fishing: cast, watch the bobber, pull when it dips.
 const rod=new T.Group();rod.position.set(.42,1.1,.25);hero.add(rod);rod.visible=false;
 const pole=box(0x7a5230,0,.55,.45,.06,.06,1.5,rod);pole.rotation.x=-.85;
 const lineGeo=new T.BufferGeometry().setFromPoints([new T.Vector3(),new T.Vector3()]);
 const line=new T.Line(lineGeo,new T.LineBasicMaterial({color:0xfdfcf2}));line.visible=false;line.frustumCulled=false;scene.add(line);
 const bobber=group(0,0,0);ball(0xf4f0e2,0,.02,0,.16,.14,.16,bobber);ball(0xd8423c,0,.14,0,.13,.14,.13,bobber);bobber.visible=false;
 const ring=new T.Mesh(new T.RingGeometry(.3,.38,24),new T.MeshBasicMaterial({color:0xffffff,transparent:true,side:T.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.visible=false;scene.add(ring);
 const alarm=makeStar(.5);alarm.visible=false;
 function fishModel(color,size){
  const g=group(0,0,0);ball(color,0,0,0,.45,.24,.16,g);const tail=cone(color,-.55,0,0,.24,.36,.08,g);tail.rotation.z=-Math.PI/2;
  ball(0xffffff,.27,.07,.13,.07,.07,.05,g);ball(0x22252a,.29,.07,.17,.035,.035,.03,g);g.scale.setScalar(size);return g;
 }
 const kinds=[['a red fish',0xe2586a,.9],['a blue fish',0x5aa9e6,1],['a green fish',0x78c46a,1.1],['a purple fish',0xb78ae0,1],['a GOLDEN fish',0xffc93c,1.35]];
 let fishing=null,caught=0;
 const tank=[];
 function cast(){
  const target=new T.Vector3(pond.x+1.6+Math.random()*1.2,.3,pond.z+(Math.random()-.5)*2.4);
  hero.rotation.y=Math.atan2(target.x-hero.position.x,target.z-hero.position.z);
  fishing={state:'cast',t:0,target,at:hero.position.clone(),wait:2+Math.random()*2.5};
  rod.visible=bobber.visible=line.visible=true;bobber.position.copy(hero.position);sound('step1');shout('Cast!');
 }
 function reelIn(message){
  fishing=null;rod.visible=bobber.visible=line.visible=ring.visible=alarm.visible=false;
  if(message){shout(message);sound('step2')}
 }
 function pull(){
  if(fishing.state==='wait'||fishing.state==='cast')return reelIn('Too soon! It swam off.');
  if(fishing.state!=='bite')return;
  const kind=caught%5===4?kinds[4]:kinds[caught%4];
  const fish=fishModel(kind[1],kind[2]);fish.position.copy(bobber.position);
  fishing={state:'land',t:0,fish,kind,from:bobber.position.clone(),at:fishing.at};
  bobber.visible=line.visible=ring.visible=alarm.visible=false;sound('item');shout('Got it!');
 }
 point('funfish','Cast your fishing line',pond.x+5,pond.z,()=>cast());

 // Nora's fish tank beside the cottage.
 box(0x7a5230,21,.35,80.2,2.6,.7,1);collision.rect(21,80.2,2.6,1,'fish tank');
 const water=new T.Mesh(new T.BoxGeometry(2.5,1.2,.8),new T.MeshStandardMaterial({color:0x8fd3ee,transparent:true,opacity:.38,depthWrite:false}));water.position.set(21,1.3,80.2);scene.add(water);
 function addToTank(kind){if(tank.length<8)tank.push(fishModel(kind[1],.55))}

 return {
  riding:()=>!!ride,
  // Returns true when the Action button belongs to an activity in progress.
  action(){
   if(ride){leaveRide();return true}
   if(fishing){pull();return true}
   return false;
  },
  prompt(){
   if(ride)return 'Hop off the '+ride.kind;
   if(fishing)return fishing.state==='bite'?'PULL NOW!':fishing.state==='land'?'Look what you caught!':'Wait for the bobber to dip';
   return null;
  },
  status:()=>({stars:starCount,chain:bounce?.chain??0,height:hero.position.y,fishing:fishing?.state||null,caught,tank:tank.length,riding:!!ride,rides}),
  update(dt,time,paused){
   landmark('funferris').label=starCount<5?'Look at the dark Ferris wheel':'Ride the Ferris wheel';
   for(const s of shrooms){s.squash=Math.max(0,s.squash-dt*4);s.cap.scale.y=.4*(1-s.squash*.5)}
   stars.forEach((s,i)=>{
    if(!s.got){s.m.rotation.y=time*2;s.m.position.y=starSpots[i]+Math.sin(time*2+i)*.15;return}
    if(s.fly<1){s.fly=Math.min(1,s.fly+dt*.6);s.m.position.lerpVectors(s.from,lamps[i].position,s.fly);s.m.position.y+=Math.sin(s.fly*Math.PI)*5;if(s.fly===1){s.m.visible=false;lamps[i].visible=true}}
   });
   lamps.forEach((m,i)=>m.scale.setScalar(1+Math.sin(time*6+i)*.15));
   if(!paused&&!ride){
    if(bounce){
     bounce.t+=dt;const p=Math.min(1,bounce.t/bounce.length);hero.position.y=4*bounce.height*p*(1-p);
     if(p===1){
      const on=shrooms.findIndex(s=>flat(hero.position,s)<1.7);
      if(on>=0)startBounce(on);else{bounce=null;hero.position.y=0}
     }
    }else{
     const on=shrooms.findIndex(s=>flat(hero.position,s)<1.3);
     if(on>=0)startBounce(on);
    }
    stars.forEach((s,i)=>{
     if(s.got||flat(hero.position,shrooms[i])>1.8||Math.abs(hero.position.y+1.3-starSpots[i])>1.3)return;
     s.got=true;s.from.copy(s.m.position);starCount++;sound('rune');shout('Star '+starCount+' of 5!');
     if(starCount===5){fireworks=12;sound('solve');toast('All five stars! Look at the fair: the Ferris wheel is lit, and it is ready to give you a ride!')}
    });
   }
   if(ride&&!paused){
    ride.t+=dt;const wheelRide=ride.kind==='Ferris wheel';
    if(wheelRide){const seat=south.ferris.seat();hero.position.set(seat.x,seat.y-.75,seat.z+.25);hero.rotation.y=0}
    else{const seat=south.carousel.seat();hero.position.set(seat.x,seat.y-.55,seat.z);hero.rotation.y=south.carousel.heading()}
    if(ride.t>ride.length)leaveRide();
    else if(wheelRide&&ride.t>3&&ride.t<3+dt*2){fireworks=9;shout('Fireworks!')}
   }
   if(fireworks>0){fireworks-=dt;nextBurst-=dt;if(nextBurst<=0){nextBurst=.7;burst()}}
   for(let i=sparks.length-1;i>=0;i--){const s=sparks[i];s.life-=dt;s.m.position.addScaledVector(s.v,dt);s.v.y-=dt*3;s.m.scale.setScalar(Math.max(0,s.life));if(s.life<=0){scene.remove(s.m);sparks.splice(i,1)}}
   if(fishing&&!paused){
    fishing.t+=dt;
    if(fishing.state!=='land'&&flat(hero.position,fishing.at)>.6)reelIn('Line reeled in.');
    else if(fishing.state==='cast'){
     const p=Math.min(1,fishing.t/.6);bobber.position.lerpVectors(fishing.at,fishing.target,p);bobber.position.y=.3+(1-p)*1.6+Math.sin(p*Math.PI)*2;
     if(p===1){fishing.state='wait';fishing.t=0}
    }else if(fishing.state==='wait'){
     bobber.position.y=.3+Math.sin(time*3)*.04;
     if(fishing.t>fishing.wait){fishing.state='bite';fishing.t=0;sound('rune');shout('A BITE! PULL!')}
    }else if(fishing.state==='bite'){
     bobber.position.y=.04+Math.abs(Math.sin(time*16))*.12;
     ring.visible=true;ring.position.set(bobber.position.x,.24,bobber.position.z);const k=(fishing.t*2)%1;ring.scale.setScalar(1+k*3);ring.material.opacity=1-k;
     alarm.visible=true;alarm.position.set(bobber.position.x,1.9,bobber.position.z);alarm.rotation.y=time*6;
     if(fishing.t>1.6)reelIn('It got away!');
    }else if(fishing.state==='land'){
     const p=Math.min(1,fishing.t/.9),above=hero.position.clone();above.y=2.9;
     fishing.fish.position.lerpVectors(fishing.from,above,p);fishing.fish.position.y+=Math.sin(p*Math.PI)*2.5;fishing.fish.rotation.z=Math.sin(time*18)*.3;
     if(fishing.t>2.4){const {kind,fish}=fishing;scene.remove(fish);caught++;addToTank(kind);reelIn();shout('You caught '+kind[0]+'!')}
    }
    if(fishing&&line.visible){
     const tip=rod.localToWorld(new T.Vector3(0,1.15,1));lineGeo.setFromPoints([tip,bobber.position]);
    }
   }
   tank.forEach((f,i)=>{const a=time*(.5+i*.06)+i*1.9;f.position.set(21+Math.sin(a)*.8,1+(i%4)*.2,80.2+Math.cos(a*1.7)*.12);f.rotation.y=Math.cos(a)>0?0:Math.PI});
  }
 };
}
