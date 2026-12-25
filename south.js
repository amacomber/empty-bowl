import * as T from 'three';
// Scenery and life for the southern kingdom. Positive Z is south.
export const SOUTH_ROADS=[[0,57,4,10,0],[36,72,3,46,Math.PI/2],[-23,72,3,20,Math.PI/2]];
// Circles [x,z,radius] where no tree may grow.
export const SOUTH_CLEARINGS=[[-39,73,8],[54,78,9],[25,77,7],[19,57,7],[-17,57,7],[-68,70,13],[65,76,6]];

export function buildSouth({scene,box,ball,cone,cyl,group,collision}){
 const geo={ball:new T.SphereGeometry(1,10,8),stem:new T.CylinderGeometry(1,1,1,6)};
 const basic=c=>new T.MeshStandardMaterial({color:c,roughness:1});
 const dummy=new T.Object3D();
 function scatter(g,color,spots){
  const m=new T.InstancedMesh(g,basic(color),spots.length);
  spots.forEach(([x,y,z,sx,sy,sz],i)=>{dummy.position.set(x,y,z);dummy.scale.set(sx,sy,sz);dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix)});
  scene.add(m);return m;
 }
 // Flower beds along the new roads and around the cottage.
 const petals=[0xf28ca0,0xf6d25c,0xf4f0e2,0xb99be0],blooms=petals.map(()=>[]),stems=[];
 const noise=(i,k)=>{const v=Math.sin(i*12.9898+k*78.233)*43758.5453;return v-Math.floor(v)};
 const bed=(cx,cz,w,d,n)=>{for(let i=0;i<n;i++){
  const x=cx+(noise(i,cx+cz)-.5)*w,z=cz+(noise(i+71,cx-cz)-.5)*d;
  stems.push([x,.17,z,.025,.34,.025]);blooms[(i+Math.round(cx))%4&3].push([x,.37,z,.14,.09,.14]);
 }};
 for(const x of [-4.5,4.5])bed(x,56,2.4,8,30);
 for(const x of [18,33,45]){bed(x,69,7,1.6,22);bed(x,75.2,x===18?6:2,1.4,10)}
 for(const x of [-18,-28]){bed(x,69.2,7,1.6,20);bed(x,74.8,7,1.6,20)}
 bed(25,82,9,2,40);bed(-52,62,8,6,45);bed(68,60,10,8,60);bed(-28,82,9,4,35);bed(40,82,9,4,35);
 blooms.forEach((s,i)=>scatter(geo.ball,petals[i],s));scatter(geo.stem,0x4f7d3a,stems);

 // Royal Fair entrance arch with bunting.
 for(const x of [-3.2,3.2]){cyl(0x8a5a3b,x,2.8,58.5,.22,5.6,.22);ball(0xf6d25c,x,5.75,58.5,.34,.34,.34);collision.circle(x,58.5,.25,'fair arch')}
 function sign(text,x,y,z,w){
  const c=document.createElement('canvas');c.width=512;c.height=96;const a=c.getContext('2d');
  a.fillStyle='#8f3044';a.fillRect(0,0,512,96);a.strokeStyle='#ffe4a0';a.lineWidth=8;a.strokeRect(4,4,504,88);
  a.fillStyle='#fff4c7';a.font='bold 52px Georgia';a.textAlign='center';a.textBaseline='middle';a.fillText(text,256,50);
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
  const m=new T.Mesh(new T.PlaneGeometry(w,w*96/512),new T.MeshBasicMaterial({map,side:T.DoubleSide}));m.position.set(x,y,z);scene.add(m);
 }
 sign('ROYAL FAIR',0,5.2,58.5,6);
 const flags=[0xe2586a,0xf6c94e,0x63b4d1,0x8fc06a];
 function bunting(x1,z1,x2,z2,y){
  const n=Math.round(Math.hypot(x2-x1,z2-z1)/1.1);
  for(let i=0;i<=n;i++){const t=i/n;const f=cone(flags[i%4],x1+(x2-x1)*t,y-Math.sin(t*Math.PI)*.6,z1+(z2-z1)*t,.24,.45,.06);f.rotation.x=Math.PI}
  for(const [x,z] of [[x1,z1],[x2,z2]]){cyl(0x8a5a3b,x,y/2,z,.11,y,.11);collision.circle(x,z,.14,'bunting pole')}
 }
 bunting(-13,61.5,-4,61.5,3.6);bunting(4,61.5,13,61.5,3.6);bunting(-13,78.5,-13,63,3.6);bunting(13,63,13,69,3.6);

 // Ferris wheel.
 const wheel=group(19,4.6,57),cars=[];
 for(const x of [-2.1,2.1]){const leg=box(0x7b5a8c,19+x/2,2.3,57,.3,5.1,.3);leg.rotation.z=x>0?.42:-.42}
 box(0xb99be0,19,.15,57,6,.3,3);collision.rect(19,57,6,3,'ferris wheel');
 const rim=new T.Mesh(new T.TorusGeometry(3.6,.13,8,40),basic(0xf4f0e2));wheel.add(rim);
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4,spoke=box(0xd8cfe8,Math.cos(a)*1.8,Math.sin(a)*1.8,0,3.6,.09,.09,wheel);spoke.rotation.z=a;
  const car=group(0,0,0);box(flags[i%4],0,-.35,.2,.95,.6,.9,car);box(0xf4f0e2,0,-.02,-.24,.95,.14,.08,car);cars.push({car,a});
 }
 let turn=0,last=null;
 const ferris={speed:.18,board(){turn=-Math.PI/2;this.speed=.42},seat:()=>cars[0].car.position};

 // Carousel with little horses.
 cyl(0xb9566a,-17,.2,57,3.4,.4,3.4);collision.circle(-17,57,3.4,'carousel');
 const spin=group(-17,0,57),horses=[];
 cyl(0xf2d9a0,0,2,0,.35,3.6,.35,spin);const canopy=cone(0xe2586a,0,4.3,0,3.8,1.6,3.8,spin);canopy.material=canopy.material.clone();canopy.material.transparent=true;ball(0xf6d25c,0,5.2,0,.3,.3,.3,spin);
 for(let i=0;i<6;i++){
  const a=i*Math.PI/3,h=group(0,0,0);scene.remove(h);spin.add(h);h.position.set(Math.cos(a)*2.5,1.2,Math.sin(a)*2.5);h.rotation.y=-a;
  cyl(0xd6aa57,0,.9,0,.06,2.6,.06,h);ball([0xf4f0e2,0xc99a6b,0x8d7ab5][i%3],0,0,0,.25,.32,.6,h);
  ball([0xf4f0e2,0xc99a6b,0x8d7ab5][i%3],0,.34,.52,.17,.3,.2,h);for(const z of [-.3,.3])box(0x53453b,0,-.35,z,.3,.4,.09,h);horses.push(h);
 }

 // Sheep pen (open to the north) and a red barn.
 const rail=(x1,z1,x2,z2)=>{
  const len=Math.hypot(x2-x1,z2-z1),along=x2!==x1,n=Math.ceil(len/1.6);
  for(let i=0;i<=n;i++)box(0x9b7248,x1+(x2-x1)*i/n,.55,z1+(z2-z1)*i/n,.18,1.1,.18);
  for(const y of [.45,.85])box(0xb88a5a,(x1+x2)/2,y,(z1+z2)/2,along?len:.1,.12,along?.1:len);
  collision.rect((x1+x2)/2,(z1+z2)/2,along?len:.2,along?.2:len,'sheep pen');
 };
 rail(49.5,75.8,49.5,81);rail(59,75.8,59,81);rail(49.5,81,59,81);
 box(0xd9b35f,54.3,.03,78.4,9,.05,4.6);
 box(0xb4483c,65,1.6,76,4.6,3.2,4.4);const roof=cone(0x6d4a3a,65,4.1,76,4.1,1.9,4.1);roof.rotation.y=Math.PI/4;
 box(0xf4f0e2,65,1,78.22,1.7,2,.08);collision.rect(65,76,4.6,4.4,'barn');
 for(const [x,z] of [[61.4,79],[62.6,80],[61.7,80.6]]){const hay=cyl(0xe0bd57,x,.45,z,.55,1,.55);hay.rotation.z=Math.PI/2;collision.circle(x,z,.55,'hay')}

 // Ice cream cart and striped tents.
 function tent(x,z,color){
  cyl(color,x,.9,z,1.6,1.8,1.6);const top=cone(0xf4f0e2,x,2.55,z,2.1,1.5,2.1);top.rotation.y=.4;ball(color,x,3.4,z,.24,.24,.24);
  box(0x5a3a34,x,.65,z+1.55,.8,1.3,.15);collision.circle(x,z,1.65,'fair tent');
 }
 tent(-9,66,0xe2586a);tent(9,66,0x63b4d1);
 box(0xf6c3d0,17,.8,66,2.2,1,1.2);for(const x of [-.8,.8]){const w=cyl(0x54423a,17+x,.35,66.65,.35,.15,.35);w.rotation.x=Math.PI/2}
 cyl(0x8a5a3b,17,1.9,65.6,.07,1.8,.07);cone(0xf28ca0,17,3,65.6,1.4,.8,1.4);
 cone(0xd9a866,17,1.55,66,.18,.5,.18).rotation.x=Math.PI;ball(0xf4f0e2,17,1.92,66,.24,.22,.24);collision.rect(17,66,2.2,1.2,'ice cream cart');

 // Sunflower garden in the southwest, with a path through the middle.
 const stalk=[],face=[],petal=[];
 for(let x=-78;x<=-58;x+=2)for(let z=62;z<=80;z+=2){
  if(z===70||z===72)continue;const u=x+((z/2)%2)*.6;
  stalk.push([u,.8,z,.07,1.6,.07]);petal.push([u,1.7,z,.48,.48,.1]);face.push([u,1.7,z+.1,.23,.23,.09]);
 }
 scatter(geo.stem,0x4f7d3a,stalk);scatter(geo.ball,0xf8cc3c,petal);scatter(geo.ball,0x6b4326,face);
 sign('SUNFLOWER GARDEN',-55,2,71,5);for(const x of [-57,-53]){cyl(0x8a5a3b,x,.85,71,.1,1.7,.1);collision.circle(x,71,.15,'sign post')}

 // Pond dock, lily pads and ducks.
 box(0x9b7248,-34.6,.2,73,3.2,.18,1.6);
 for(const [x,z] of [[-41,71],[-37,75.5],[-42,75]])cyl(0x5f9a55,x,.21,z,.55,.04,.55);
 for(const [x,z] of [[-43.6,70],[-35.5,70],[-43,76.3]])for(let i=0;i<5;i++){cyl(0x5b7b3a,x+i*.22,.6,z+(i%2)*.25,.035,1.2,.035);cyl(0x7a5230,x+i*.22,1.25,z+(i%2)*.25,.09,.35,.09)}
 const ducks=[0,1,2].map(i=>{const d=group(-39,0,73);ball(0xf8e27a,0,.34,0,.3,.24,.45,d);ball(0xf8e27a,0,.66,.3,.19,.19,.19,d);ball(0xe98a3a,0,.63,.52,.09,.05,.14,d);return d});

 // Hot air balloons drift beyond the map edges so they never block the camera.
 const balloons=[[-101,6,52,0xe2586a],[102,7,58,0x63b4d1],[-103,8,78,0xf6c94e],[101,6,80,0x8fc06a]].map(([x,y,z,c],i)=>{
  const g=group(x,y,z);ball(c,0,0,0,2,2.3,2,g);ball(0xf4f0e2,0,0,0,2.03,.45,2.03,g);box(0x8a5a3b,0,-3.4,0,.9,.7,.9,g);
  for(const s of [-.4,.4])cyl(0x6d4a3a,s,-2.6,0,.03,1.2,.03,g);return {g,y,i};
 });

 // The roof turns see-through while someone rides, so the rider stays visible.
 const carousel={seat:()=>horses[0].getWorldPosition(new T.Vector3()),heading:()=>spin.rotation.y,see(on){canopy.material.opacity=on?.22:1;canopy.material.depthWrite=!on}};
 return {ferris,carousel,update(time){
  turn+=last===null?0:Math.min(time-last,.05)*ferris.speed;last=time;
  wheel.rotation.z=turn;
  for(const {car,a} of cars){const t=a+turn;car.position.set(19+Math.cos(t)*3.6,4.6+Math.sin(t)*3.6,57)}
  spin.rotation.y=time*.45;horses.forEach((h,i)=>h.position.y=1.2+Math.sin(time*2.4+i*2)*.28);
  ducks.forEach((d,i)=>{const a=time*.28+i*2.1;d.position.set(-39+Math.cos(a)*2.6,0,73+Math.sin(a)*1.9);d.rotation.y=Math.atan2(-Math.sin(a)*2.6,Math.cos(a)*1.9)});
  for(const b of balloons)b.g.position.y=b.y+Math.sin(time*.6+b.i*1.7)*.7;
 }};
}
