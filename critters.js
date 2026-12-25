import * as T from 'three';
// Sheep to herd, butterflies to net, treasure to dig up, ice cream, and Nora's trophy shelf.
export function createCritters({scene,box,ball,cone,cyl,group,collision,blocked,hero,point,landmarks,sound,shout,toast,fun,fair,funHud,freeSpot}){
 const flat=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),free=(x,z)=>!blocked(x,z)&&!collision.hit(x,z);
 function walk(p,dx,dz){if(free(p.x+dx,p.z))p.x+=dx;if(free(p.x,p.z+dz))p.z+=dz}

 // Sheep run away from the player, so walk behind them to steer them into the pen.
 function sheepModel(x,z,size){
  const g=group(x,0,z);ball(0xf4eedc,0,.65,0,.65,.55,.8,g);ball(0x534b43,0,.78,.72,.29,.32,.3,g);
  for(const a of [-1,1]){ball(0x534b43,a*.3,.98,.62,.17,.07,.08,g);ball(0xffffff,a*.12,.86,.97,.06,.06,.04,g);for(const b of [-1,1])box(0x534b43,a*.3,.23,b*.36,.13,.46,.13,g)}
  g.scale.setScalar(size);return g;
 }
 const sheep=[0,1,2,3,4].map(i=>({g:sheepModel(35+i*3,66+i%2*5,1),home:false,phase:i*1.7}));
 const inPen=p=>p.x>49.9&&p.x<58.6&&p.z>76.3&&p.z<80.6;
 let lamb=null,trot=0,bounce=0;
 function moveSheep(s,dt,time){
  const p=s.g.position;let dx=0,dz=0;
  // Each sheep at home drifts around its own patch of the pen.
  if(s.home){const k=sheep.indexOf(s);dx=(50.8+k*1.65+Math.cos(time*.4+s.phase)*.3-p.x);dz=((k%2?79.6:77.6)+Math.sin(time*.55+s.phase)*.3-p.z)}
  else{
   const away={x:p.x-hero.position.x,z:p.z-hero.position.z},d=Math.hypot(away.x,away.z)||1;
   if(d<4.5){dx=away.x/d*5;dz=away.z/d*5}
   // Close to the gate a sheep sees its friends and trots in, going around the fence if needed.
   if(Math.hypot(p.x-54,p.z-75)<5.5){
    const outside=p.z>75.2&&(p.x<50||p.x>58.5),goal={x:outside?p.x:54,z:outside?73.8:78.4};
    const gx=goal.x-p.x,gz=goal.z-p.z,g=Math.hypot(gx,gz)||1;dx=dx*.3+gx/g*3.5;dz=dz*.3+gz/g*3.5;
   }
  }
  if(dx||dz){
   walk(p,dx*dt,dz*dt);s.g.rotation.y=Math.atan2(dx,dz);
   p.x=T.MathUtils.clamp(p.x,28,70);p.z=T.MathUtils.clamp(p.z,60,83);
  }
  if(s.home){p.x=T.MathUtils.clamp(p.x,50,58.4);p.z=T.MathUtils.clamp(p.z,76.5,80.4)}
  p.y=Math.abs(Math.sin(time*9+s.phase))*(dx||dz?.09:0);
  if(!s.home&&inPen(p)){
   s.home=true;fair.sheep++;sound('item');shout('Sheep home! '+fair.sheep+' of 5');
   if(fair.sheep===5){lamb=sheepModel(54,74,.55);sound('solve');toast('Every sheep is safe! A little lamb wants to follow you around the kingdom.')}
  }
 }

 // Butterflies flutter and dodge. Run into one to catch it in your net.
 const net=new T.Group();net.position.set(.5,1.1,.1);hero.add(net);net.visible=false;
 box(0x7a5230,0,.35,.35,.06,.06,1.1,net).rotation.x=-.7;
 const hoop=new T.Mesh(new T.TorusGeometry(.42,.05,8,20),new T.MeshStandardMaterial({color:0xfdfcf2}));hoop.position.set(0,.75,.75);hoop.rotation.x=.9;net.add(hoop);
 let swing=0;
 function butterflyModel(x,z,color){
  const g=group(x,1.1,z),wings=[];
  for(const side of [-1,1]){const w=group(0,0,0);scene.remove(w);g.add(w);ball(color,side*.23,0,0,.3,.06,.38,w);ball(color,side*.16,0,-.24,.21,.05,.24,w);wings.push(w)}
  ball(0x423a36,0,0,0,.06,.07,.3,g);return {g,wings};
 }
 const colors=[0xf6b84b,0x9bc9ef,0xc58be2,0xf08792];
 const flies=Array.from({length:8},(_,i)=>{const [x,z]=freeSpot(9+i%4*5,2+Math.floor(i/4)*8);return {...butterflyModel(x,z,colors[i%4]),home:{x,z},at:{x,z},got:0,color:colors[i%4],phase:i*2.3}});
 const jar=[];
 function moveFly(f,dt,time){
  f.wings.forEach((w,i)=>w.rotation.z=Math.sin(time*17+f.phase)*(i?1:-1)*.9);
  if(f.got){
   f.got+=dt;f.g.position.set(hero.position.x+Math.sin(f.got*9)*.8,1.4+f.got*2,hero.position.z+Math.cos(f.got*9)*.8);
   if(f.got>1.6)f.g.visible=false;return;
  }
  const d=flat(f.at,hero.position);
  if(d<3.2){f.at.x+=(f.at.x-hero.position.x)/(d||1)*dt*3.2;f.at.z+=(f.at.z-hero.position.z)/(d||1)*dt*3.2}
  // A short leash brings each one back to the meadow.
  const far=flat(f.at,f.home);if(far>7){f.at.x+=(f.home.x-f.at.x)/far*dt*4;f.at.z+=(f.home.z-f.at.z)/far*dt*4}
  f.g.position.set(f.at.x+Math.sin(time*1.3+f.phase)*.8,1.2+Math.sin(time*3+f.phase)*.35,f.at.z+Math.cos(time*1.7+f.phase)*.8);
  if(flat(f.g.position,hero.position)<1.4){
   f.got=.001;swing=.7;fun.butterflies++;funHud();sound('item');jar.push(butterflyModel(29,80.2,f.color));
   if(fun.butterflies===8)toast('All eight butterflies! See them dance in the jar at your cottage.');else shout('Caught one! '+fun.butterflies+' of 8');
  }
 }

 // Buried treasure: dig, watch the chest rise and open, then keep the prize.
 const names=['a silver bell','a ruby','an ancient coin','a pearl','a golden feather','a tiny crown'];
 function prize(i){
  const g=group(0,0,0),parts=[
   ()=>{cone(0xd9e2ea,0,0,0,.3,.45,.3,g);ball(0xaab7c4,0,-.27,0,.09,.09,.09,g)},
   ()=>{cone(0xe0334f,0,.15,0,.28,.3,.28,g);cone(0xc0203c,0,-.15,0,.28,.3,.28,g).rotation.x=Math.PI},
   ()=>{cyl(0xffcb45,0,0,0,.34,.08,.34,g).rotation.x=Math.PI/2},
   ()=>{ball(0xfdf6ff,0,0,0,.27,.27,.27,g)},
   ()=>{ball(0xffd35a,0,0,0,.1,.45,.04,g).rotation.z=.5},
   ()=>{cyl(0xffcb45,0,0,0,.3,.18,.3,g);for(let j=0;j<5;j++)cone(0xffe27a,Math.cos(j*1.256)*.24,.2,Math.sin(j*1.256)*.24,.07,.24,.07,g)}];
  parts[i]();return g;
 }
 const shelf=[];
 let dig=null;
 function shelve(i){const kept=prize(i);kept.position.set(31.2+shelf.length*.75,1.35,80.2);shelf.push(kept)}
 // Found treasures are saved on the device, so a reload does not lock the rainbow door again.
 const SAVE='emptyBowl.treasures.v1';
 let found=[];
 try{const saved=JSON.parse(localStorage.getItem(SAVE));if(Array.isArray(saved))found=[...new Set(saved)].filter(i=>Number.isInteger(i)&&i>=0&&i<6)}catch{}
 const dirt=Array.from({length:14},()=>{const m=ball(0x8a6440,0,-5,0,.1,.1,.1);return m});
 [[-22,42],[32,42],[-37,-24],[22,-35],[65,-18],[-20,65]].forEach(([a,b],i)=>{
  const [x,z]=freeSpot(a,b),g=group(x,0,z),id='funtreasure'+i;
  ball(0x99744f,0,.10,0,.55,.15,.42,g);
  for(const turn of [.7,-.7])box(0x68503a,0,.23,0,.65,.035,.09,g).rotation.y=turn;
  point(id,'Dig up buried treasure',x,z,()=>{
   const p=landmarks.find(p=>p.id===id);p.done=true;
   const chest=group(x,-.8,z);box(0x8a5a34,0,.3,0,1,.6,.7,chest);box(0xe4bc67,0,.3,.36,.14,.6,.04,chest);
   const lid=group(0,0,0);scene.remove(lid);chest.add(lid);lid.position.set(0,.6,-.35);box(0x9c6a3e,0,.1,.35,1.04,.2,.74,lid);
   dig={t:0,i,x,z,chest,lid,item:null,mound:g};
   // Step to one side so the chest and the prize are in plain view.
   const side=[-1.9,1.9].find(d=>free(x+d,z));if(side!==undefined)hero.position.set(x+side,0,z);
   hero.rotation.y=Math.atan2(x-hero.position.x,z-hero.position.z);sound('step3');shout('Digging...');
  });
  landmarks.find(p=>p.id===id).secret=true;
  if(found.includes(i)){landmarks.find(p=>p.id===id).done=true;g.visible=false;shelve(i);fun.treasures++}
 });
 funHud();
 function moveDig(dt,time){
  dig.t+=dt;const t=dig.t;
  hero.rotation.x=t<1.2?Math.abs(Math.sin(t*9))*.35:0;
  dirt.forEach((m,j)=>{const k=(t*2+j/14)%1,a=j*2.4;m.position.set(dig.x+Math.cos(a)*k*1.3,t<1.2?Math.sin(k*Math.PI)*1.2:-5,dig.z+Math.sin(a)*k*1.3)});
  if(t>1.2){dig.chest.position.y=Math.min(0,-.8+(t-1.2)*1.4);dig.mound.visible=false}
  if(t>1.9)dig.lid.rotation.x=-Math.min(1.9,(t-1.9)*4);
  if(t>2.2&&!dig.item){
   dig.item=prize(dig.i);fun.treasures++;funHud();sound('solve');shout('You found '+names[dig.i]+'!');
   shelve(dig.i);found.push(dig.i);try{localStorage.setItem(SAVE,JSON.stringify(found))}catch{}
  }
  if(dig.item){dig.item.position.set(dig.x,1+Math.min(1.6,(t-2.2)*2),dig.z);dig.item.rotation.y=time*3}
  if(t>4.2){
   scene.remove(dig.item);dig=null;
   if(fun.treasures===6)toast('All six royal treasures found! Something magical just appeared beside your cottage.');
  }
 }

 // Ice cream in hand.
 const scoopColors=[0xf28ca0,0xf6e7b0,0x8a5a3b,0x9fe0b0];
 const treat=new T.Group();treat.position.set(.48,1.15,.3);hero.add(treat);treat.visible=false;
 cone(0xd9a866,0,0,0,.14,.4,.14,treat).rotation.x=Math.PI;const scoop=ball(scoopColors[0],0,.3,0,.2,.2,.2,treat);
 const scoopMats=scoopColors.map(c=>new T.MeshStandardMaterial({color:c,roughness:1}));
 let treatFor=0,served=0;
 point('funicecream','Get an ice cream',17,68,()=>{
  scoop.material=scoopMats[served%4];served++;treatFor=14;treat.visible=true;sound('item');shout(['Strawberry!','Vanilla!','Chocolate!','Mint!'][(served-1)%4]);
 });

 // Trophy corner: a butterfly jar and a shelf for treasure.
 box(0x8a5a3b,29,.3,80.2,1.6,.6,1);collision.rect(29,80.2,1.6,1,'butterfly jar');
 const glass=new T.Mesh(new T.CylinderGeometry(.85,.85,1.5,16),new T.MeshStandardMaterial({color:0xcfefff,transparent:true,opacity:.22,depthWrite:false}));glass.position.set(29,1.35,80.2);scene.add(glass);
 box(0x8a5a3b,33.1,.9,80.2,4.8,.14,.8);for(const x of [30.9,35.3])box(0x8a5a3b,x,.45,80.2,.16,.9,.6);collision.rect(33.1,80.2,4.8,.8,'trophy shelf');

 return {
  busy:()=>!!dig,
  status:()=>({sheepHome:fair.sheep,sheep:sheep.map(s=>({x:s.g.position.x,z:s.g.position.z,home:s.home})),flies:flies.map(f=>({x:f.g.position.x,z:f.g.position.z,got:!!f.got})),lamb:!!lamb,lambAt:lamb&&{x:lamb.position.x,y:lamb.position.y,z:lamb.position.z},digging:!!dig,shelf:shelf.length,holding:treatFor>0}),
  update(dt,time,paused){
   if(!paused){
    for(const s of sheep)moveSheep(s,dt,time);
    for(const f of flies)moveFly(f,dt,time);
    if(dig)moveDig(dt,time);
    if(treatFor>0){treatFor-=dt;treat.position.y=1.15+Math.max(0,Math.sin(time*3))*.35;treat.position.x=.48-Math.max(0,Math.sin(time*3))*.35;if(treatFor<=0)treat.visible=false}
    if(lamb){
     const p=lamb.position,d=flat(p,hero.position);
     if(d>15)p.set(hero.position.x-1.5,0,hero.position.z+1.5);
     else{
      // Speed grows with the gap, so the lamb settles into the player's pace with no stop and start.
      const speed=Math.min(10,Math.max(0,d-1.8)*4),step=Math.min(speed*dt,d);
      if(step>0){walk(p,(hero.position.x-p.x)/d*step,(hero.position.z-p.z)/d*step);lamb.rotation.y=Math.atan2(hero.position.x-p.x,hero.position.z-p.z)}
      // A slow trot that fades in and out with the walking speed.
      bounce+=(Math.min(1,speed/4)-bounce)*Math.min(1,dt*6);trot+=dt*7;
      p.y=Math.abs(Math.sin(trot))*.14*bounce;
     }
    }
   }
   swing=Math.max(0,swing-dt);net.visible=swing>0;net.rotation.y=(swing/.7)*3-1.5;
   jar.forEach((f,i)=>{const a=time*(1+i*.13)+i;f.g.scale.setScalar(.45);f.g.position.set(29+Math.sin(a)*.45,.85+(i%5)*.24,80.2+Math.cos(a*1.4)*.4);f.wings.forEach((w,j)=>w.rotation.z=Math.sin(time*14+i)*(j?1:-1)*.9)});
   shelf.forEach(g=>g.rotation.y=time);
  }
 };
}
