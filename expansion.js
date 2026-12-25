import * as T from 'three';
export const LIMIT=86;
export const REGIONS=[
 {name:'Royal Village',x:0,z:45},{name:'Whiskerwood Maze',x:-63,z:15},
 {name:'Silverstream Waterworks',x:62,z:23},{name:'Temple of Four Lights',x:48,z:-48},
 {name:'Starwatch Hill',x:-47,z:-52},{name:'Ravenous Mountain',x:0,z:-75},
 {name:'French Fry World',x:0,z:72},{name:'Royal Adventure Fair',x:44,z:70}
];
// A compact labyrinth with alternating gaps. Entrance on the east side.
export const MAZE_WALLS=[
 [-78,15,2,34],[-48,0,2,4],[-48,30,2,4],[-48,9,2,12],[-48,24,2,10],
 [-63,-2,32,2],[-63,32,32,2],
 [-56,9,2,22],[-64,22,2,20],[-72,9,2,22]
];
export function blocked(x,z,extra=[]){
 return [...MAZE_WALLS,...extra].some(([cx,cz,w,d])=>Math.abs(x-cx)<w/2+.43&&Math.abs(z-cz)<d/2+.43);
}
export function buildExpansion({scene,box,ball,cone,cyl,group,tree,path,house,rnd,collision}){
 // Wide approach paths, new groves and rocky foothills.
 const hedge=0x476d42;
 for(const [x,z,w,d] of MAZE_WALLS){
  box(hedge,x,.85,z,w,1.7,d);box(0x628a4c,x,1.77,z,w+.12,.24,d+.12);
 }
 for(let i=0;i<65;i++){
  const x=-85+rnd()*170,z=-85+rnd()*170;
  if(Math.abs(x)<13||Math.abs(z-15)<5||Math.abs(z-23)<5||Math.abs(z+52)<5||
    (x<-44&&z>-7&&z<37)||(x>39&&z>7&&z<37)||(x>33&&z<-34&&z>-65)||(x<-36&&z<-40&&z>-64)||Math.abs(x-48)<5||Math.abs(x+46)<5)continue;
  tree(x,z);
 }
 // Maze shrine and pressure plate. The gate is separately animated by the game.
 box(0xa58d67,-75,.13,25,4,.26,4);box(0xc3b68a,-75,.29,25,1.5,.08,1.5);
 for(const x of [-77,-73]){cyl(0x9b9277,x,.8,27,.23,1.6,.23);collision.circle(x,27,.23,'gate post')}
 const gate=box(0x86654b,-75,1.0,28,4,2,.35);
 // The gate spans the entire entrance to a three-sided treasure enclosure.
 for(const [x,z,w,d] of [[-77.3,30,.6,4],[-72.7,30,.6,4],[-75,32,5,.6]]){
  box(0x476d42,x,1,z,w,2,d);collision.rect(x,z,w,d,'treasure enclosure');
 }
 collision.rect(-75,28,4,.35,'treasure gate',()=>!gate.userData.open);
 // Waterworks: pond, three colored channels and real mechanical wheels.
 collision.rect(62,18,22,20,'waterworks pool');box(0x71a7b7,62,.05,18,22,.1,20);box(0x9cc5cb,62,.11,18,20,.025,18);
 
 const wheels=[],streams=[];
 for(let i=0;i<3;i++){
  const x=54+i*8;
  box(0x8d8a7e,x,.42,27,3,.84,1.3);collision.rect(x,27,3,1.3,'wheel base');
  const g=group(x,1.25,28);const ring=new T.Mesh(new T.TorusGeometry(.66,.11,8,24),new T.MeshStandardMaterial({color:0x93633c,roughness:1}));g.add(ring);
  for(let j=0;j<4;j++){const spoke=box(0xa77d50,0,0,0,.09,1.2,.09,g);spoke.rotation.z=j*Math.PI/4}
  wheels.push(g);
  const stream=box(0x5e9fb5,x,.16,24,1.25,.09,5.3);stream.visible=false;streams.push(stream);
 }
 house(74,38,0x537a75);house(52,38,0x537a75);
 // Open-air temple with four engraved pedestals, readable from the overhead camera.
 box(0xc0b5a1,48,.13,-48,22,.25,19);
 for(let i=0;i<6;i++){const x=38+i*4;box(0x9f9d92,x,1.6,-57,.8,3.2,.8);collision.rect(x,-57,.8,.8,'temple column');box(0xc8bfae,x,3.25,-57,1.1,.26,1.1)}
 box(0xb5ab97,48,3.6,-57,22,.65,1.4);
 // Starwatch Hill, the source of the temple clue.
 cyl(0x8e9183,-47,.35,-52,4,.7,4);cyl(0xadae9e,-47,.8,-52,2.8,.3,2.8);
 for(let i=0;i<6;i++){const a=i*Math.PI/3;box(0x8c9087,-47+Math.cos(a)*3.6,1.5,-52+Math.sin(a)*3.6,.6,3,.6);collision.rect(-47+Math.cos(a)*3.6,-52+Math.sin(a)*3.6,.6,.6,'hill column')}
 cone(0x8c93a3,-47,3.1,-52,1.4,1.8,1.4);
 return {gate,wheels,streams};
}
