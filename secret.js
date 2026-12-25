import * as T from 'three';
// The secret place: all six treasures open a rainbow door to Cloud Island and a baby dragon to fly.
export function createSecret({scene,box,ball,cone,cyl,group,hero,camera,point,landmarks,sound,shout,toast,fun}){
 const DOOR={x:18,z:75},ISLE={x:170,z:40},rainbow=[0xf0626e,0xf7a548,0xf7dd5a,0x78c46a,0x5aa9e6,0x9b7ad8];
 function arch(x,z){
  const g=group(x,0,z);
  rainbow.forEach((color,i)=>{const m=new T.Mesh(new T.TorusGeometry(2.3-i*.17,.09,8,32,Math.PI),new T.MeshBasicMaterial({color}));m.position.y=.1;g.add(m)});
  return g;
 }
 const door=arch(DOOR.x,DOOR.z);door.visible=false;

 // Cloud Island.
 cyl(0xf6f4ff,ISLE.x,-.55,ISLE.z,11,1,11);
 for(let i=0;i<22;i++){const a=i*Math.PI*2/22;ball(0xffffff,ISLE.x+Math.cos(a)*10.6,-.5,ISLE.z+Math.sin(a)*10.6,2,1.2+(i%3)*.3,2)}
 for(let i=0;i<14;i++){const a=i*2.4,r=3+(i%5)*1.6;cone(rainbow[i%6],ISLE.x+Math.cos(a)*r,.45,ISLE.z+Math.sin(a)*r-1,.22,.9,.22)}
 const exit={x:ISLE.x,z:ISLE.z+8};arch(exit.x,exit.z);

 // A baby dragon with a ruby on her forehead.
 const dragon=group(ISLE.x,0,ISLE.z-3),wings=[];
 ball(0x8a6fd1,0,.9,0,.8,.7,1.15,dragon);ball(0xf6dfa0,0,.65,.35,.55,.45,.75,dragon);
 ball(0x8a6fd1,0,1.75,1.05,.55,.5,.55,dragon);ball(0x9d84de,0,1.6,1.55,.3,.22,.3,dragon);
 ball(0xe0334f,0,2.14,1.45,.13,.16,.08,dragon);
 for(const s of [-1,1]){
  ball(0xffffff,s*.25,1.88,1.5,.13,.15,.09,dragon);ball(0x22252a,s*.25,1.88,1.6,.065,.08,.04,dragon);
  cone(0xf6dfa0,s*.3,2.3,.9,.1,.42,.1,dragon);box(0x6d54b3,s*.45,.22,.4,.26,.44,.34,dragon);box(0x6d54b3,s*.45,.22,-.45,.26,.44,.34,dragon);
  const wing=group(0,0,0);scene.remove(wing);dragon.add(wing);wing.position.set(s*.55,1.3,-.1);ball(0xb59be8,s*.95,0,0,1,.07,.55,wing);ball(0xb59be8,s*1.55,0,-.3,.55,.06,.4,wing);wings.push(wing);
 }
 for(let i=0;i<4;i++)ball(0x8a6fd1,0,.75-i*.1,-1.15-i*.45,.36-i*.07,.3-i*.05,.36,dragon);
 cone(0xf6dfa0,0,.45,-3,.22,.45,.12,dragon).rotation.x=-Math.PI/2;

 // Rainbow rings in the sky to fly through.
 const HEIGHT=11,spots=[[18,52],[-6,40],[-34,58],[-40,20],[-12,-10],[20,-28],[48,6],[34,40]];
 const rings=spots.map(([x,z],i)=>{
  const m=new T.Mesh(new T.TorusGeometry(2,.22,10,32),new T.MeshBasicMaterial({color:rainbow[i%6]}));m.position.set(x,HEIGHT+1,z);m.visible=false;scene.add(m);return {m,done:false};
 });
 let where='home',count=0,arrived=0;
 const flat=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 function jump(x,y,z){hero.position.set(x,y,z);camera.position.set(x,y+14,z+15)}
 point('funsecret','Step through the rainbow door',DOOR.x,DOOR.z,()=>{
  where='island';arrived=0;jump(ISLE.x,0,ISLE.z+5);hero.rotation.y=Math.PI;sound('solve');shout('Whoosh!');
  toast('Cloud Island! A baby dragon is waiting. Walk up to her and press Action to fly.');
 });
 const marker=landmarks.find(p=>p.id==='funsecret');marker.done=true;
 function mount(){where='flying';count=0;for(const r of rings){r.done=false;r.m.visible=true}jump(DOOR.x,HEIGHT,DOOR.z);sound('rune');shout('Up, up and away!')}
 function land(){where='island';for(const r of rings)r.m.visible=false;dragon.position.set(ISLE.x,0,ISLE.z-3);dragon.rotation.y=0;jump(ISLE.x,0,ISLE.z);sound('step1')}

 return {
  away:()=>where!=='home',
  region:()=>where==='island'?'Cloud Island':'Dragon Flight',
  action(){
   if(where==='home')return false;
   if(where==='flying')land();else if(flat(hero.position,dragon.position)<3.8)mount();
   return true;
  },
  prompt(){
   if(where==='home')return null;
   if(where==='flying')return 'Fly through the rings ('+count+'/8) · Land';
   return flat(hero.position,dragon.position)<3.8?'Ride the baby dragon':'Walk to the dragon, or through the rainbow to go home';
  },
  status:()=>({where,open:!marker.done,rings:count,ringSpots:rings.filter(r=>!r.done).map(r=>({x:r.m.position.x,z:r.m.position.z}))}),
  update(dt,time,paused,input){
   const open=fun.treasures===6;marker.done=!open;door.visible=open;
   wings.forEach((w,i)=>w.rotation.z=Math.sin(time*(where==='flying'?9:2.5))*(i?-1:1)*(where==='flying'?.6:.2));
   if(where==='home'||paused)return;
   const length=Math.max(1,Math.hypot(input.x,input.z)),x=input.x/length,z=input.z/length,speed=where==='flying'?13:7;
   if(x||z)hero.rotation.y=Math.atan2(x,z);
   let nx=hero.position.x+x*speed*dt,nz=hero.position.z+z*speed*dt;
   if(where==='island'){
    arrived+=dt;
    if(Math.hypot(nx-ISLE.x,nz-ISLE.z)<10)hero.position.set(nx,0,nz);
    if(arrived>1&&flat(hero.position,exit)<1.3){where='home';jump(DOOR.x,0,DOOR.z+2.5);sound('step2');shout('Home again!')}
    return;
   }
   nx=T.MathUtils.clamp(nx,-90,90);nz=T.MathUtils.clamp(nz,-80,84);
   const y=HEIGHT+Math.sin(time*2)*.4;hero.position.set(nx,y,nz);
   dragon.position.set(nx,y-1.5,nz);dragon.rotation.y=hero.rotation.y;
   for(const r of rings){
    r.m.rotation.y=time*.8;
    if(r.done||Math.hypot(r.m.position.x-nx,r.m.position.z-nz)>2.4)continue;
    r.done=true;r.m.visible=false;count++;sound('item');shout('Ring '+count+' of 8!');
    if(count===8){sound('solve');toast('All eight rainbow rings! Nora, Royal Dragon Rider!')}
   }
  }
 };
}
