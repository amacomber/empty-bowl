import * as T from 'three';
// Original procedural low-poly model, based on the supplied Archie photographs.
// All coordinates are local to the boss; +Z faces the player.
const palette={base:0x8a7964,light:0xb29a7b,dark:0x40352d,cream:0xe1d4ba,pink:0xa66e66,eye:0x9ba769,ink:0x292621};
const plain=new Map();
function material(c){if(!plain.has(c))plain.set(c,new T.MeshStandardMaterial({color:c,roughness:1,flatShading:true}));return plain.get(c)}
function mesh(parent,geo,c,pos){const m=new T.Mesh(geo,typeof c==='number'?material(c):c);m.position.set(...pos);parent.add(m);return m}
const coat=new T.MeshStandardMaterial({vertexColors:true,roughness:1,flatShading:true});
const base=new T.Color(palette.base),light=new T.Color(palette.light),dark=new T.Color(palette.dark),cream=new T.Color(palette.cream);
function band(n,width=.26){return 1-T.MathUtils.smoothstep(Math.abs(Math.sin(n)),width*.65,width)}
function ellipsoid(parent,pos,scale,pattern='plain'){
 const geo=new T.SphereGeometry(1,40,28);const a=geo.attributes.position,colors=[];
 for(let i=0;i<a.count;i++){
  const x=a.getX(i),y=a.getY(i),z=a.getZ(i);
  let color=base.clone().lerp(light,T.MathUtils.clamp(.25-.24*y+.12*z,0,1));
  let stripe=0;
  if(pattern==='body')stripe=band(13*x+1.2*y+1.1*Math.sin(z*2.5),.43)*(1-T.MathUtils.smoothstep(-.85,-.45,y));
  if(pattern==='leg')stripe=band(11*z+1.1*y+.65*x,.46)*(1-T.MathUtils.smoothstep(-.92,-.55,y));
  if(pattern==='chest')stripe=band(12*y+2.2*Math.abs(x)+.8*z,.36)*T.MathUtils.smoothstep(-.1,.3,Math.abs(x));
  if(pattern==='head'){
   const front=T.MathUtils.smoothstep(.1,.65,z);
   const forehead=T.MathUtils.smoothstep(.12,.48,y);
   const foreheadLines=band(13*x+2.0*Math.abs(x)*(1-y),.38);
   const cheek=band(12*(y+.48*Math.abs(x))+.8*z,.42)*T.MathUtils.smoothstep(.24,.65,Math.abs(x));
   const side=band(10*y+2*x+z,.35);
   stripe=front*Math.max(forehead*foreheadLines,(1-forehead)*cheek)+(1-front)*side;
   const muzzle=(1-T.MathUtils.smoothstep(.32,.78,Math.abs(x)))*(1-T.MathUtils.smoothstep(-.48,-.14,y))*front;
   color.lerp(cream,muzzle*.8);
  }
  color.lerp(dark,T.MathUtils.clamp(stripe*.92,0,1));
  colors.push(color.r,color.g,color.b);
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 const m=mesh(parent,geo,coat,pos);m.scale.set(...scale);return m
}
function oval(parent,c,pos,scale){const m=mesh(parent,new T.SphereGeometry(1,18,12),c,pos);m.scale.set(...scale);return m}
function curve(parent,pts,r,c){const path=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)));return mesh(parent,new T.TubeGeometry(path,12,r,5,false),c,[0,0,0])}
function ear(parent,side){
 const v=[[side*.78,4.12,1.16],[side*1.67,3.95,1.03],[side*1.66,5.46,.99],[side*1.23,5.22,1.01],[side*1.18,4.45,.54]];
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v.flat(),3));geo.setIndex([0,1,2,0,2,3,0,3,4,3,2,4,2,1,4,1,0,4]);geo.computeVertexNormals();
 const m=mesh(parent,geo,palette.base,[0,0,0]);m.material.side=T.DoubleSide;
 const inner=new T.BufferGeometry();inner.setAttribute('position',new T.Float32BufferAttribute([[side*.99,4.25,1.18],[side*1.49,4.13,1.15],[side*1.56,5.18,1.09]].flat(),3));inner.computeVertexNormals();
 const im=mesh(parent,inner,palette.pink,[0,0,0]);im.material.side=T.DoubleSide;
}
function almond(parent,side){
 const g=new T.Group();g.position.set(side*.73,3.54,2.50);g.rotation.y=side*.27;g.rotation.z=side*.10;parent.add(g);
 const eyeShape=new T.Shape();eyeShape.moveTo(-.48,0);eyeShape.quadraticCurveTo(-.02,.28,.48,.025);eyeShape.quadraticCurveTo(.05,-.24,-.48,0);
 const geom=new T.ShapeGeometry(eyeShape,16);const outline=mesh(g,geom,palette.ink,[0,0,.015]);outline.scale.set(1.14,1.22,1);outline.material.side=T.DoubleSide;
 const eye=mesh(g,geom,palette.eye,[0,0,.025]);eye.material.side=T.DoubleSide;
 oval(g,0x242b21,[0,0,.052],[.095,.142,.018]);oval(g,0xf6f1d7,[-.065,.075,.067],[.035,.032,.008]);
 curve(g,[[-.49,.035,.052],[0,.14,.065],[.49,.05,.052]],.035,palette.ink);
 return g;
}
export function buildArchie(scene,x,y,z){
 const cat=new T.Group();cat.name='Archie-inspired giant tabby';cat.position.set(x,y,z);scene.add(cat);
 ellipsoid(cat,[-2.35,1.58,-.25],[3.7,1.65,2.35],'body');
 ellipsoid(cat,[-3.9,.87,-.15],[1.8,.83,1.8],'body');
 ellipsoid(cat,[-.15,1.88,.62],[1.78,1.76,1.62],'chest');
 ellipsoid(cat,[0,3.30,1.28],[1.67,1.40,1.34],'head');
 // Distinct pale chin, broad muzzle and warm nose bridge.
 oval(cat,0xc7b596,[0,2.65,2.35],[.92,.43,.50]);
 for(const side of [-1,1]){
  oval(cat,palette.cream,[side*.39,2.85,2.55],[.55,.37,.38]);
  ear(cat,side);almond(cat,side);
  // Long reclining forelegs and massive paws with dark tabby rings.
  const leg=ellipsoid(cat,[side*1.10,.67,2.58],[.76,.65,1.75],'leg');leg.rotation.y=side*.12;
  ellipsoid(cat,[side*1.28,.45,3.94],[.80,.43,.78],'leg');
  for(let i=0;i<3;i++){
   const sx=side*1.28+(i-1)*.24;
   curve(cat,[[sx,.57,4.57],[sx,.75,4.43],[sx,.79,4.30]],.019,0x655344);
  }
  // Whisker follicles and long tapered-looking whiskers.
  for(let j=0;j<3;j++){
   oval(cat,0x65513f,[side*(.32+j*.16),2.92-.07*(j%2),2.88-.065*j],[.039,.035,.022]);
   curve(cat,[[side*.62,2.91-j*.12,2.80],[side*1.20,2.96-j*.16,2.90],[side*2.03,3.07-j*.30,2.78]],.018-j*.003,0xf1e8d8);
  }
 }
 oval(cat,0x987b5c,[0,3.20,2.53],[.37,.48,.28]);
 // Pink-brown triangular nose and dark mouth crease.
 const n=new T.Shape();n.moveTo(-.25,.09);n.quadraticCurveTo(0,.20,.25,.09);n.lineTo(.09,-.11);n.quadraticCurveTo(0,-.22,-.09,-.11);n.closePath();
 const nose=mesh(cat,new T.ShapeGeometry(n,12),palette.pink,[0,3.02,2.90]);nose.material.side=T.DoubleSide;
 curve(cat,[[0,2.88,2.93],[0,2.76,2.91],[-.29,2.72,2.86],[-.46,2.77,2.78]],.023,palette.ink);
 curve(cat,[[0,2.76,2.91],[.29,2.72,2.86],[.46,2.77,2.78]],.023,palette.ink);
 // A continuous curved tail with integrated stripes, not disconnected balls.
 const tail=new T.Group();tail.position.set(-5.0,.53,-.9);cat.add(tail);
 const path=new T.CatmullRomCurve3([[0,0,0],[-.9,.17,.05],[-1.35,.33,.7],[-.95,.65,1.6],[-.23,.75,1.85]].map(p=>new T.Vector3(...p)));
 const tg=new T.TubeGeometry(path,40,.37,10,false), tc=[];
 for(let i=0;i<tg.attributes.position.count;i++){const u=tg.attributes.uv.getX(i);const col=base.clone().lerp(dark,band(u*25,.52));tc.push(col.r,col.g,col.b)}
 tg.setAttribute('color',new T.Float32BufferAttribute(tc,3));mesh(tail,tg,coat,[0,0,0]);oval(tail,palette.dark,[-.23,.75,1.85],[.37,.37,.37]);
 // Hidden until a comic, non-graphic chomp.
 const mouth=oval(cat,0x362322,[0,2.66,2.94],[.56,.34,.12]);mouth.visible=false;
 const tongue=oval(cat,0xb76d71,[0,2.51,3.02],[.30,.10,.045]);tongue.visible=false;
 cat.userData.mouth=mouth;cat.userData.tongue=tongue;
 cat.userData.tail=tail;return cat;
}
