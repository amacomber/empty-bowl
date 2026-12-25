// Ground-plane collision. All static solids use their rendered footprints.
export const PLAYER_RADIUS=.32;
export const MOUNTAIN_WALLS=[
 [-10, -73, 3, 15],[10,-73,3,15],[0,-81,23,3]
];
export function makeCollision(){
 const solids=[];
 return {
  solids,
  rect(x,z,w,d,label='solid',enabled=()=>true){solids.push({type:'rect',x,z,w,d,label,enabled})},
  circle(x,z,r,label='solid',enabled=()=>true){solids.push({type:'circle',x,z,r,label,enabled})},
  hit(x,z){
   return solids.some(s=>{if(!s.enabled())return false;
    if(s.type==='circle')return Math.hypot(x-s.x,z-s.z)<s.r+PLAYER_RADIUS;
    const dx=Math.max(0,Math.abs(x-s.x)-s.w/2),dz=Math.max(0,Math.abs(z-s.z)-s.d/2);
    return Math.hypot(dx,dz)<PLAYER_RADIUS;
   });
  }
 };
}
export function slideMove(x,z,dx,dz,hit){
 // Substeps prevent tunneling at low frame rates and allow sliding along walls.
 const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.18));
 for(let i=0;i<n;i++){
  if(!hit(x+dx/n,z))x+=dx/n;
  if(!hit(x,z+dz/n))z+=dz/n;
 }
 return {x,z};
}
