import * as T from 'three';
// Shared low-poly geometry and palette, with independent articulated rigs.
const mats=new Map(),geos=new Map();
function mat(c){if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.87,flatShading:true}));return mats.get(c)}
function geo(k){if(!geos.has(k)){const g=k==='sphere'?new T.SphereGeometry(1,12,9):k==='box'?new T.BoxGeometry(1,1,1):k==='cone'?new T.ConeGeometry(1,1,10):k==='ring'?new T.TorusGeometry(1,.15,5,12):k==='taper'?new T.CylinderGeometry(.78,1,1,10):new T.CylinderGeometry(1,1,1,10);geos.set(k,g)}return geos.get(k)}
function part(p,k,c,x,y,z,a,b,d){const m=new T.Mesh(geo(k),mat(c));m.position.set(x,y,z);m.scale.set(a,b,d);p.add(m);return m}
const oval=(p,c,x,y,z,a,b,d)=>part(p,'sphere',c,x,y,z,a,b,d);
const block=(p,c,x,y,z,a,b,d)=>part(p,'box',c,x,y,z,a,b,d);
const tube=(p,c,x,y,z,a,b,d)=>part(p,'cyl',c,x,y,z,a,b,d);
function joint(p,x=0,y=0,z=0){const g=new T.Group();g.position.set(x,y,z);p.add(g);return g}
function strap(p,c,x,y,z,w,h,rot){const m=block(p,c,x,y,z,w,h,.045);m.rotation.z=rot;return m}
const profiles={
 hero:{name:'The Adventurer',coat:0x285e73,trim:0xdeb96d,pants:0x41475a,skin:0xc99469,hair:0x412a23,boots:0x493126,style:'hero'},
 princess:{name:'The Princess',coat:0x9c4675,trim:0xf6cf83,pants:0x61385d,skin:0xe7b48e,hair:0x7a4932,boots:0x633f56,style:'royal'},
 keeper:{name:'Royal Cat Keeper',coat:0x66508f,trim:0xc9a86b,pants:0x51445f,skin:0xb98561,hair:0xc3b7a4,boots:0x4c3c35,style:'keeper'},
 cook:{name:'Village Cook',coat:0x9e4e37,trim:0xece0bd,pants:0x67524b,skin:0xe2a981,hair:0x5f372a,boots:0x45352d,style:'cook'},
 tinkerer:{name:'Woodland Tinkerer',coat:0x54734b,trim:0xc9b47c,pants:0x4d5040,skin:0x9f6c4d,hair:0x362c26,boots:0x58412d,style:'tinker'},
 engineer:{name:'Silverstream Engineer',coat:0x447a86,trim:0xd5ae68,pants:0x454952,skin:0xc99a77,hair:0x5c5145,boots:0x55402f,style:'engineer'}
};
export const CHARACTER_ROLES=Object.keys(profiles);
export function buildCharacter(scene,x,z,role='hero'){
 const c=profiles[role];if(!c)throw Error('Unknown character role: '+role);
 const root=new T.Group();root.name=c.name;root.position.set(x,0,z);scene.add(root);
 const body=joint(root),torso=joint(body,0,.94,0);
 const belt=0x50382b,metal=0xcba356,eye=0x302b29;
 // Broad shoulders, tailored tunic and waist. The tapered hem gives a readable silhouette.
 oval(torso,c.coat,0,.36,0,.39,.52,.25);
 const tunic=part(torso,'taper',c.coat,0,.04,0,.37,.53,.29);
 tube(torso,c.trim,0,-.215,0,.38,.055,.30);
 tube(torso,belt,0,.16,0,.39,.13,.28);
 block(torso,metal,0,.16,.287,.17,.13,.05);
 block(torso,0x674b32,0,.16,.317,.095,.065,.02);
 oval(torso,c.trim,0,.71,.045,.19,.095,.17);
 tube(torso,c.skin,0,.77,0,.115,.17,.115);
 // Head with ears, nose, eyes, brows, cheeks and hair, front faces +Z.
 const head=joint(body,0,1.96,0);
 oval(head,c.skin,0,0,0,.285,.34,.26);
 oval(head,c.hair,0,.19,-.065,.30,.205,.275);oval(head,c.hair,0,-.04,-.17,.28,.28,.15);
 for(const s of [-1,1]){
  oval(head,c.skin,s*.275,-.025,0,.065,.105,.07);
  oval(head,0x594139,s*.273,-.025,.035,.025,.05,.025);
  oval(head,0xf5e7cc,s*.106,.015,.235,.072,.052,.035);
  oval(head,eye,s*.108,.012,.266,.036,.04,.018);
  oval(head,0xf8f4e6,s*.113,.025,.282,.011,.012,.008);
  const brow=block(head,c.hair,s*.105,.101,.243,.13,.027,.027);brow.rotation.z=s*-.10;
  oval(head,c.skin,s*.15,-.105,.213,.105,.07,.055);
 }
 oval(head,c.skin,0,-.055,.26,.055,.075,.07);
 oval(head,0x704a3a,0,-.155,.229,.085,.018,.025);
 const arms=[],legs=[];
 for(const s of [-1,1]){
  const a=joint(torso,s*.37,.57,0);a.rotation.z=s*.10;arms.push(a);
  oval(a,c.coat,0,-.075,0,.15,.19,.15);
  part(a,'taper',c.coat,0,-.235,0,.13,.36,.125);
  tube(a,c.trim,0,-.405,0,.133,.075,.13);
  oval(a,c.skin,0,-.50,.015,.107,.13,.10);
  const l=joint(body,s*.165,.82,0);legs.push(l);
  part(l,'taper',c.pants,0,-.20,0,.143,.44,.145);
  part(l,'taper',c.boots,0,-.50,0,.14,.36,.14);
  block(l,c.trim,0,-.37,.08,.20,.055,.10);
  oval(l,c.boots,0,-.68,.078,.159,.122,.24);
  block(l,0x322b28,0,-.755,.08,.27,.055,.37);
 }
 const accessories=joint(torso);
 if(role==='hero'){
  // A practical blue traveling coat with scarf, diagonal satchel strap and pack.
  strap(accessories,belt,0,.46,.244,.095,.69,-.62);
  oval(accessories,0x805438,-.29,.11,.12,.19,.22,.16);
  block(accessories,metal,-.29,.15,.275,.08,.07,.03);
  block(accessories,0x805438,0,.38,-.35,.58,.64,.32);block(accessories,0xc49b60,0,.60,-.53,.59,.22,.06);for(const x of [-.18,.18])block(accessories,0x352a24,x,.36,-.53,.065,.58,.045);
  tube(accessories,0x9a493d,0,.73,0,.17,.105,.16);
  const scarf=block(accessories,0x9a493d,.11,.57,-.24,.16,.36,.08);scarf.rotation.z=-.18;
  // Swept hair lock and simple fringe, no borrowed character design.
  for(let i=0;i<3;i++){const h=oval(head,c.hair,-.17+i*.12,.20,.17,.12,.12,.13);h.rotation.z=-.4}
 }else if(role==='princess'){
  // Layered skirt, gold bodice detail, long hair and an individual-point crown.
  tunic.visible=false;
  part(body,'taper',c.coat,0,.48,0,.53,.95,.38);
  tube(body,c.trim,0,.065,0,.54,.07,.39);
  part(body,'taper',0xb76190,0,.37,.02,.45,.62,.32);
  tube(torso,c.trim,0,.16,0,.40,.11,.29);
  oval(torso,0x62a7ab,0,.56,.257,.065,.075,.025);
  oval(head,c.hair,0,-.12,-.15,.32,.45,.19);
  for(const s of [-1,1])oval(head,c.hair,s*.245,-.1,-.025,.10,.34,.12);
  tube(head,metal,0,.30,0,.25,.085,.22);
  for(let i=0;i<5;i++){const a=i*Math.PI*2/5;part(head,'cone',metal,Math.sin(a)*.19,.40,Math.cos(a)*.17,.072,.24,.072)}
  oval(head,0xb94e63,0,.35,.22,.048,.055,.022);
 }else if(role==='keeper'){
  part(body,'taper',c.coat,0,.48,0,.43,.89,.33);
  tube(body,c.trim,0,.07,0,.44,.055,.34);
  strap(accessories,c.trim,0,.46,.247,.13,.56,0);
  oval(head,c.hair,0,-.19,.10,.24,.19,.15);
  tube(head,0x54416f,0,.30,0,.31,.085,.28);
  part(head,'taper',c.coat,0,.43,-.015,.24,.26,.23);
  oval(accessories,metal,0,.56,.28,.08,.09,.03);
 }else if(role==='cook'){
  // Apron and soft chef's cap.
  block(accessories,0xece0bd,0,.23,.27,.43,.52,.045);
  block(accessories,0xc8b89c,0,.09,.30,.23,.16,.035);
  strap(accessories,0xece0bd,-.18,.52,.24,.07,.38,-.15);
  strap(accessories,0xece0bd,.18,.52,.24,.07,.38,.15);
  tube(head,0xe5d9bf,0,.31,0,.28,.14,.25);
  oval(head,0xf5e9ce,0,.48,0,.33,.22,.30);
  oval(head,c.hair,-.085,-.12,.25,.10,.04,.035);oval(head,c.hair,.085,-.12,.25,.10,.04,.035);
 }else if(role==='tinkerer'){
  tube(head,0x4b6442,0,.23,0,.40,.075,.32);
  const cap=part(head,'cone',0x5e794b,0,.44,-.025,.28,.43,.26);cap.rotation.z=.13;
  strap(accessories,belt,0,.42,.25,.095,.65,.55);
  for(let i=0;i<2;i++)block(accessories,0x9b7847,-.16+i*.32,.10,.27,.14,.19,.10);
  oval(accessories,0xbb8054,0,.46,-.24,.24,.29,.13);
 }else if(role==='engineer'){
  // Leather work vest, brass goggles, tool loop and cap.
  for(const s of [-1,1])block(accessories,0x795c45,s*.16,.42,.24,.18,.44,.055);
  tube(head,0x66533c,0,.26,0,.29,.10,.26);
  oval(head,0x807156,0,.32,-.035,.30,.13,.27);
  for(const s of [-1,1]){
   const g=part(head,'ring',metal,s*.13,.12,.245,.10,.086,.07);
   oval(head,0x647b80,s*.13,.12,.25,.075,.062,.022);
  }
  block(accessories,0x8e9692,.30,.08,.20,.07,.38,.08).rotation.z=.23;
 }
 // Small grounding shadow, kept with the model rather than adding dynamic shadow maps.
 const shadow=new T.Mesh(new T.CircleGeometry(1,20),new T.MeshBasicMaterial({color:0x263329,transparent:true,opacity:.21,depthWrite:false}));shadow.rotation.x=-Math.PI/2;shadow.scale.set(.49,.35,1);shadow.position.y=.018;root.add(shadow);
 root.userData.character={role,body,torso,head,arms,legs,phase:(Math.abs(x*3+z)*.23)%6.28,walkBlend:0,walkPhase:0};
 return root;
}
export function animateCharacter(root,dt,time,moving=false){
 const r=root.userData.character;if(!r)return;
 r.walkBlend=T.MathUtils.lerp(r.walkBlend,moving?1:0,Math.min(1,dt*12));
 r.walkPhase+=dt*(moving?13:5);const swing=Math.sin(r.walkPhase)*.70*r.walkBlend;
 r.body.position.y=.025*Math.sin(time*2+r.phase)+Math.abs(Math.sin(r.walkPhase))*.065*r.walkBlend;
 for(let i=0;i<2;i++){const s=i===0?-1:1;r.legs[i].rotation.x=s*swing;r.arms[i].rotation.x=-s*swing*.72+.045*Math.sin(time*2+r.phase+i)}
 r.torso.rotation.z=Math.sin(r.walkPhase)*.045*r.walkBlend;
 r.head.rotation.y=Math.sin(time*.73+r.phase)*.09*(1-r.walkBlend);
 r.head.rotation.z=Math.sin(time*1.2+r.phase)*.025;
}
