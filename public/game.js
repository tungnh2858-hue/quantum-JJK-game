const T=THREE,$=id=>document.getElementById(id),{Z,MOBS,SKT,TECH,WPN,need,pad,npc,ROLL,RAR,ITEMS,EVT,MAS,PXU,PGEM,campPos,bossPos,STY,NPCL}=SH,SK9=['J','Z','X','C','V','F'],CATS=[['v','Võ','fist'],['t','Thuật thức','star'],['c','Chú cụ','tool'],['i','Vật phẩm','inv']];
let selCat=-1,ws,myId=0,inv=null,me=null,cur='kn',px=0,pz=0,pry=0,cy=0,inGame=false,dead=0,dashT=0,dvx=0,dvz=0,atkT=0,cd={},cdm={},keys={},shake=0,fogC=new T.Color(Z.kn.fog),tabSel='inv',lastZ='',locked=false;
const PE=new Map(),ME=new Map(),FX=[],V=new T.Vector3(),H={};
// ===== cảnh 3D =====
const R=new T.WebGLRenderer({antialias:true});R.setPixelRatio(Math.min(devicePixelRatio,2));R.toneMapping=T.ACESFilmicToneMapping;R.outputEncoding=T.sRGBEncoding;document.body.prepend(R.domElement);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMappingExposure=1.15;
const sc=new T.Scene();sc.background=new T.Color(0x07040f);sc.fog=new T.FogExp2(0x0b1330,.013);const cam=new T.PerspectiveCamera(60,1,.1,400);
const rs=()=>{R.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()};addEventListener('resize',rs);rs();
sc.add(new T.HemisphereLight(0x7a6cff,0x12081f,.8));const sun=new T.DirectionalLight(0xa9b8ff,.9);sun.position.set(-30,50,-20);sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);const shc=sun.shadow.camera;shc.left=shc.bottom=-40;shc.right=shc.top=40;shc.far=160;sun.shadow.bias=-.0005;sc.add(sun,sun.target);
function glow(rgb,s,o){const k=document.createElement('canvas');k.width=k.height=64;const x=k.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,`rgba(${rgb},1)`);g.addColorStop(.35,`rgba(${rgb},.3)`);g.addColorStop(1,`rgba(${rgb},0)`);x.fillStyle=g;x.fillRect(0,0,64,64);
 const p=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(k),blending:T.AdditiveBlending,transparent:true,depthWrite:false,opacity:o||1}));p.scale.setScalar(s);return p}
const rgb=h=>[h>>16&255,h>>8&255,h&255].join(','),std=(c,e)=>new T.MeshStandardMaterial({color:c,roughness:.8,emissive:e||0});
function label(txt,col){const k=document.createElement('canvas');k.width=512;k.height=96;const x=k.getContext('2d');x.font='800 40px sans-serif';x.textAlign='center';x.fillStyle='#'+col.toString(16).padStart(6,'0');x.shadowColor='#000';x.shadowBlur=8;x.fillText(txt,256,58);
 const s=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(k),transparent:true,depthWrite:false}));s.scale.set(10,1.9,1);return s}
const moon=new T.Mesh(new T.SphereGeometry(14,24,16),new T.MeshBasicMaterial({color:0xe8b4a8,fog:false}));moon.position.set(-90,80,-170);const mg=glow('209,22,58',110,.8);mg.material.fog=false;mg.position.copy(moon.position);sc.add(moon,mg);
const swg=new T.PlaneGeometry(640,640,64,64);swg.rotateX(-Math.PI/2);const swp=swg.attributes.position,sea=new T.Mesh(swg,new T.MeshStandardMaterial({color:0x07204d,roughness:.16,metalness:.8,transparent:true,opacity:.95}));sea.position.y=-1.2;sea.receiveShadow=true;sc.add(sea);
function waves(tm,cx,cz){sea.position.x=Math.round(cx/10)*10;sea.position.z=Math.round(cz/10)*10;for(let i=0;i<swp.count;i++){const wx=swp.getX(i)+sea.position.x,wz=swp.getZ(i)+sea.position.z;swp.setY(i,Math.sin(wx*.06+tm*1.1)*.35+Math.cos(wz*.08+tm*.9)*.3+Math.sin((wx+wz)*.03+tm*.6)*.4)}swp.needsUpdate=true;swg.computeVertexNormals()}
const dk=document.createElement('canvas');dk.width=8;dk.height=256;{const x=dk.getContext('2d'),gr=x.createLinearGradient(0,0,0,256);gr.addColorStop(0,'#04020c');gr.addColorStop(.45,'#0c1236');gr.addColorStop(.7,'#2b1a52');gr.addColorStop(.86,'#3a2a6a');gr.addColorStop(1,'#0b1330');x.fillStyle=gr;x.fillRect(0,0,8,256)}
const dome=new T.Mesh(new T.SphereGeometry(380,24,16),new T.MeshBasicMaterial({map:new T.CanvasTexture(dk),side:T.BackSide,fog:false,depthWrite:false}));sc.add(dome);
const SN=700,sp=new Float32Array(SN*3);for(let i=0;i<SN;i++){const a=Math.random()*6.283,e=Math.random()*1.35+.1,r=360;sp[i*3]=Math.cos(a)*Math.cos(e)*r;sp[i*3+1]=Math.sin(e)*r;sp[i*3+2]=Math.sin(a)*Math.cos(e)*r}
const sg=new T.BufferGeometry();sg.setAttribute('position',new T.BufferAttribute(sp,3));const stars=new T.Points(sg,new T.PointsMaterial({color:0xdfe8ff,size:1.7,sizeAttenuation:false,fog:false,transparent:true,opacity:.9,depthWrite:false}));sc.add(stars);
const clouds=[];for(let i=0;i<10;i++){const c=glow('120,130,190',150,.22);c.scale.set(160+Math.random()*90,38,1);c.material.fog=false;const a=i*.63,r=270;c.position.set(Math.cos(a)*r,50+Math.random()*30,Math.sin(a)*r);sc.add(c);clouds.push(c)}
function mkChar(col,coat,nb){
 const g=new T.Group(),cm=std(coat),sk=std(0xe9e2d0),tr=std(0x0e1018),add=(p,geo,m,x,y,z)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);p.add(o);return o};
 add(g,new T.CylinderGeometry(.5,.62,1.35,12),cm,0,1.55,0);add(g,new T.CylinderGeometry(.56,.56,.22,12),std(0x1a2a55,0x0a1a3a),0,1.0,0);
 add(g,new T.SphereGeometry(.36,16,12),sk,0,2.55,0);add(g,new T.SphereGeometry(.4,16,12),std(0x0a0716),0,2.68,-.06).scale.set(1,.8,1);add(g,new T.BoxGeometry(.56,.09,.1),new T.MeshBasicMaterial({color:col}),0,2.6,.33);
 const legs=[-.22,.22].map(x=>{const p=new T.Group();p.position.set(x,1.0,0);g.add(p);add(p,new T.CylinderGeometry(.2,.17,.95,8),tr,0,-.48,0);add(p,new T.BoxGeometry(.32,.18,.48),tr,0,-.98,.08);return p});
 const arm=x=>{const y=new T.Group();y.position.set(x,2.05,0);g.add(y);const p=new T.Group();y.add(p);add(p,new T.CylinderGeometry(.14,.12,.62,8),cm,0,-.31,0);const f=new T.Group();f.position.y=-.62;p.add(f);add(f,new T.CylinderGeometry(.12,.1,.55,8),cm,0,-.28,0);add(f,new T.SphereGeometry(.14,10,8),sk,0,-.6,0);const hg=glow(rgb(col),1.6,.9);hg.position.y=-.6;f.add(hg);return{y,p,f}};
 const AR=arm(.64),AL=arm(-.64);AR.p.rotation.x=-.9;AL.p.rotation.x=.1;
 if(!nb){add(AR.f,new T.BoxGeometry(.08,2.2,.08),new T.MeshBasicMaterial({color:col}),0,-1.7,0);add(AR.f,new T.BoxGeometry(.2,.1,.2),std(0x222a44),0,-.72,0);const bg=glow(rgb(col),3.6,.8);bg.position.y=-1.8;AR.f.add(bg)}
 const cape=add(g,new T.BoxGeometry(.95,1.7,.08),cm,0,1.5,-.55),au=glow(rgb(col),6.5,.5);au.position.y=1.4;g.add(au);
 const orb=[0,1,2,3].map(()=>{const s=glow(rgb(col),.9,.9);g.add(s);return s});
 g.traverse(o=>{if(o.isMesh)o.castShadow=true});return{g,pv:AR.y,armR:AR.p,armL:AL.p,legs,cape,orb}}
function animChar(m,tm,sp,ap){const sw=Math.sin(tm*9)*sp;m.legs[0].rotation.x=sw*.7;m.legs[1].rotation.x=-sw*.7;m.armL.rotation.x=.1-sw*.7;
 if(ap>=0){m.pv.rotation.y=-1.2+2.4*ap;m.armR.rotation.x=-1.5;m.armL.rotation.x=-.8}else{m.pv.rotation.y=-.15;m.armR.rotation.x=-.9+sw*.25}
 m.cape.rotation.x=.15+sp*.5+Math.sin(tm*4)*.05;
 m.orb.forEach((s,i)=>{const a=tm*2.2+i*1.57,h=(tm*.7+i*.5)%2.2,r=.8+h*.1;s.position.set(Math.cos(a)*r,.3+h,Math.sin(a)*r);s.material.opacity=Math.max(0,1-h/2.3)})}
const coatOf=c=>new T.Color(c).multiplyScalar(.25).getHex();
function mkMob(ty,boss){const col=boss?0x990022:MOBS[ty].col,s=boss?2.4:MOBS[ty].s,g=new T.Group(),b=new T.Mesh(new T.IcosahedronGeometry(1,1),std(0x1a1030,col));b.scale.set(.9,1.2,.9);g.add(b);
 const mk=new T.Mesh(new T.SphereGeometry(.6,14,10),std(0xe9e2d0));mk.scale.set(.9,1.1,.45);mk.position.set(0,.3,.78);g.add(mk);
 [-.22,.22].forEach(x=>{const e=new T.Mesh(new T.BoxGeometry(.2,.07,.05),new T.MeshBasicMaterial({color:0xff1a3c}));e.position.set(x,.42,1.05);g.add(e)});g.add(glow('209,22,58',3.2,.5));g.traverse(o=>{if(o.isMesh)o.castShadow=true});g.scale.setScalar(s);return{g,b,s}}
const floaters=[];
function ptex(base,spots,sz,rep){const k=document.createElement('canvas');k.width=k.height=256;const x=k.getContext('2d');x.fillStyle=base;x.fillRect(0,0,256,256);for(let i=0;i<1100;i++){x.fillStyle=spots[i%spots.length];x.globalAlpha=.05+Math.random()*.2;x.beginPath();x.arc(Math.random()*256,Math.random()*256,1+Math.random()*sz,0,6.283);x.fill()}
 x.globalAlpha=.4;x.strokeStyle='rgba(0,0,0,.55)';for(let i=0;i<16;i++){x.beginPath();let a=Math.random()*256,b=Math.random()*256;x.moveTo(a,b);for(let j=0;j<4;j++){a+=Math.random()*44-22;b+=Math.random()*44-22;x.lineTo(a,b)}x.stroke()}
 const t=new T.CanvasTexture(k);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rep,rep);t.anisotropy=4;return t}
const PAL={kn:['#2a4a3e',['#3e6a58','#1c3a2c','#5a8a6a'],'#1a2630'],rg:['#1c3a22',['#2d5a30','#102a14','#4a6a2a'],'#10200f'],pt:['#3a1a1e',['#5a2428','#220a0e','#7a3a2a'],'#240c10'],dt:['#2c2046',['#443470','#1a1230','#5a4a8a'],'#160f28']};
const rnd=(a,b)=>a+Math.random()*(b-a),at=(m,x,y,z)=>{m.position.set(x,y,z);return m};
function tree(x,z,leaf,s){const g=new T.Group();g.add(at(new T.Mesh(new T.CylinderGeometry(.18*s,.3*s,2.6*s,7),std(0x2a1e1a)),0,1.3*s,0));
 for(let i=0;i<3;i++){const l=new T.Mesh(new T.IcosahedronGeometry((1.5-i*.28)*s,1),std(leaf,leaf&0x3f3f3f));l.position.set(rnd(-.3,.3),(2.6+i*.9)*s,rnd(-.3,.3));l.scale.y=.8;g.add(l)}
 const gl=glow(rgb(leaf),6*s,.25);gl.position.y=3.4*s;g.add(gl);g.position.set(x,0,z);g.traverse(o=>{if(o.isMesh)o.castShadow=true});sc.add(g)}
function pine(x,z,s){const g=new T.Group(),m=std(0x0f3a22,0x04140a);g.add(at(new T.Mesh(new T.CylinderGeometry(.2*s,.3*s,1.6*s,6),std(0x2a1e1a)),0,.8*s,0));
 for(let i=0;i<4;i++){const c=new T.Mesh(new T.ConeGeometry((1.9-i*.4)*s,2.2*s,7),m);c.position.y=(2+i*1.1)*s;g.add(c)}g.position.set(x,0,z);g.traverse(o=>{if(o.isMesh)o.castShadow=true});sc.add(g)}
function lantern(x,z,col){const g=new T.Group();g.add(at(new T.Mesh(new T.CylinderGeometry(.35,.5,1.4,6),std(0x3a3f4c)),0,.7,0));
 const h=new T.Mesh(new T.BoxGeometry(.9,.8,.9),new T.MeshBasicMaterial({color:col}));h.position.y=1.8;g.add(h);const c=new T.Mesh(new T.ConeGeometry(.85,.6,4),std(0x2a2f3c));c.position.y=2.5;c.rotation.y=.78;g.add(c);
 const gl=glow(rgb(col),6,.8);gl.position.y=1.8;g.add(gl);g.position.set(x,0,z);g.traverse(o=>{if(o.isMesh)o.castShadow=true});sc.add(g)}
function pillar(x,z,h,col,tall){const g=new T.Group(),m=std(tall?0x8a84a8:0x4a3038,tall?0x1a1030:0x1a0a0c);const c=new T.Mesh(new T.CylinderGeometry(.6,.75,h,8),m);c.position.y=h/2;g.add(c);
 if(tall){const cp=new T.Mesh(new T.BoxGeometry(1.8,.4,1.8),m);cp.position.y=h;g.add(cp);const gl=glow(rgb(col),5,.7);gl.position.y=h+.8;g.add(gl)}else{g.rotation.z=rnd(-.35,.35);g.rotation.x=rnd(-.25,.25)}
 g.position.set(x,0,z);g.rotation.y=Math.random()*3;g.traverse(o=>{if(o.isMesh)o.castShadow=true});sc.add(g)}
function crystal(x,z,col,s,fl){const m=new T.Mesh(new T.OctahedronGeometry(s,0),new T.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:.8,roughness:.2,metalness:.3}));m.scale.y=1.8;const gl=glow(rgb(col),s*5,.7);m.add(gl);const y0=fl?rnd(3,6):s*1.6;m.position.set(x,y0,z);m.castShadow=true;sc.add(m);if(fl)floaters.push({m,y0,ph:Math.random()*6})}
function mush(x,z,col){const g=new T.Group(),s=rnd(.5,1.1);g.add(at(new T.Mesh(new T.CylinderGeometry(.1*s,.14*s,.8*s,6),std(0xcfd8c0)),0,.4*s,0));
 const c=new T.Mesh(new T.SphereGeometry(.55*s,10,6,0,6.283,0,1.6),new T.MeshBasicMaterial({color:col}));c.position.y=.8*s;g.add(c);const gl=glow(rgb(col),3*s,.7);gl.position.y=.9*s;g.add(gl);g.position.set(x,0,z);sc.add(g)}
function buildIsland(k,z){
 const p=PAL[k],top=new T.MeshStandardMaterial({map:ptex(p[0],p[1],6,Math.round(z.r/5)),roughness:.95}),side=new T.MeshStandardMaterial({map:ptex(p[2],['#333a44','#111418','#556070'],9,3),roughness:1});
 const isl=new T.Mesh(new T.CylinderGeometry(z.r,z.r+5,5,64,1),[side,top,side]);isl.position.set(z.x,-2.5,z.z);isl.receiveShadow=true;sc.add(isl);
 for(let i=0;i<80;i++){const a=i/80*6.283+Math.random()*.1,s=1+Math.random()*2.2,r=new T.Mesh(new T.DodecahedronGeometry(s,0),side),d=z.r-.3+Math.random()*1.6;r.position.set(z.x+Math.cos(a)*d,s*.3-.3,z.z+Math.sin(a)*d);r.rotation.set(Math.random()*3,Math.random()*3,0);r.scale.y=.7;r.castShadow=true;r.receiveShadow=true;sc.add(r)}
 const rg=new T.Mesh(new T.TorusGeometry(z.r-1.2,.16,8,80),new T.MeshBasicMaterial({color:z.acc,transparent:true,opacity:.8}));rg.rotation.x=Math.PI/2;rg.position.set(z.x,.15,z.z);sc.add(rg);
 const fm=new T.Mesh(new T.RingGeometry(z.r+3,z.r+7.5,64),new T.MeshBasicMaterial({color:0x9fd8ff,transparent:true,opacity:.16,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending}));fm.rotation.x=-Math.PI/2;fm.position.set(z.x,-1.05,z.z);sc.add(fm);
 const pl=new T.Mesh(new T.CylinderGeometry(11,11.6,.3,48),new T.MeshStandardMaterial({map:ptex('#3a4252',['#566074','#232a36','#6a7488'],5,3),roughness:.9}));pl.position.set(z.x,.08,z.z);pl.receiveShadow=true;sc.add(pl);
 const pr=new T.Mesh(new T.TorusGeometry(10.5,.12,6,64),new T.MeshBasicMaterial({color:z.acc}));pr.rotation.x=Math.PI/2;pr.position.set(z.x,.28,z.z);sc.add(pr);
 const pads=Object.keys(Z).filter(o=>o!==k).map(o=>pad(k,o));
 for(const q of pads){const dx=q.x-z.x,dz=q.z-z.z,d=Math.hypot(dx,dz),L=d-9,ux=dx/d,uz=dz/d,pt=new T.Mesh(new T.BoxGeometry(3.6,.16,L),new T.MeshStandardMaterial({map:ptex('#2c3242',['#4a5368','#1a1f2c'],4,1),roughness:.9}));pt.position.set(z.x+ux*(9+L/2),.1,z.z+uz*(9+L/2));pt.rotation.y=Math.atan2(dx,dz);pt.receiveShadow=true;sc.add(pt)}
 const camps=z.camps.map((c,i)=>campPos(k,i)).concat([bossPos(k)]);
 let n=0,guard=0;while(n<80&&guard++<900){const a=Math.random()*6.283,d=rnd(14,z.r-3),x=z.x+Math.cos(a)*d,zz=z.z+Math.sin(a)*d;
  if(pads.some(q=>Math.hypot(q.x-x,q.z-zz)<9)||camps.some(q=>Math.hypot(q.x-x,q.z-zz)<10))continue;n++;const r=Math.random();
  if(k==='kn'){r<.55?tree(x,zz,0x6a5cff,rnd(1,1.6)):r<.8?lantern(x,zz,0x6fd8ff):mush(x,zz,0x5de6ff)}
  else if(k==='rg'){r<.7?pine(x,zz,rnd(1,1.8)):mush(x,zz,r<.85?0x3fe8a0:0x9cff6a)}
  else if(k==='pt'){r<.4?pillar(x,zz,rnd(2,5),0xff3a5a,0):r<.8?crystal(x,zz,0xff2a4a,rnd(.7,1.4),0):lantern(x,zz,0xff5a3a)}
  else{r<.35?pillar(x,zz,rnd(6,10),0xb07cff,1):r<.75?crystal(x,zz,0xb07cff,rnd(.7,1.3),1):lantern(x,zz,0xb07cff)}}}
function sparks(x,y,z,c,n){for(let i=0;i<n;i++){const s=glow(rgb(c),1.1,1);s.position.set(x,y,z);sc.add(s);FX.push({m:s,M:s.material,t:0,l:.55,g:0,vx:(Math.random()-.5)*9,vy:Math.random()*5+1,vz:(Math.random()-.5)*9})}}
const PADS=[],NPCS=[];
for(const k in Z){const z=Z[k];buildIsland(k,z);
 const nt=npc(k),nm=mkChar(0xf4c542,0x3a2a08,1);nm.g.position.set(nt.x,0,nt.z);nm.g.rotation.y=-1.57;sc.add(nm.g);const nl=label('Nhiệm vụ [E]',0xf4c542);nl.position.set(nt.x,4.4,nt.z);sc.add(nl);NPCS.push({k,...nt});
 for(const o in Z){if(o===k)continue;const p=pad(k,o),g=new T.Group(),ang=Math.atan2(Z[o].x-z.x,Z[o].z-z.z),rm=new T.MeshStandardMaterial({color:0x6b0f24,emissive:0x2a0510});
  [-2.2,2.2].forEach(x=>{const c=new T.Mesh(new T.CylinderGeometry(.3,.38,7,8),rm);c.position.set(x,3.5,0);g.add(c)});const bm=new T.Mesh(new T.BoxGeometry(7.6,.5,.7),std(0x120a1c));bm.position.y=7.2;g.add(bm);
  const gl=glow(rgb(Z[o].acc),9,.9);gl.position.y=3.5;g.add(gl);g.position.set(p.x,0,p.z);g.rotation.y=ang;sc.add(g);const lb=label(`${Z[o].n} (Cấp ${Z[o].lv})`,Z[o].acc);lb.position.set(p.x,9.2,p.z);sc.add(lb);PADS.push({from:k,to:o,...p})}}
const NC={old:0xb8a080,smith:0xff8a3c,'dojo:vp':0x4d8bff,'dojo:vh':0xff3a5a};
for(const n of NPCL){if(n.k==='quest')continue;const c=NC[n.k]||0xffffff,m=mkChar(c,coatOf(c),1);m.g.position.set(n.x,0,n.z);m.g.rotation.y=Math.atan2(Z[n.zn].x-n.x,Z[n.zn].z-n.z);sc.add(m.g);const l=label(n.n+' [E]',c);l.position.set(n.x,4.4,n.z);sc.add(l)}
for(const k in Z){Z[k].camps.forEach((c,i)=>{const p=campPos(k,i),r=new T.Mesh(new T.RingGeometry(7.5,8,40),new T.MeshBasicMaterial({color:Z[k].acc,transparent:true,opacity:.5,side:T.DoubleSide}));r.rotation.x=-Math.PI/2;r.position.set(p.x,.12,p.z);sc.add(r);const l=label(`${MOBS[c[0]].n} Cấp ${c[1]}-${c[2]}`,0xe9e2d0);l.position.set(p.x,6,p.z);sc.add(l)});const b=bossPos(k),bl=label(`Boss: ${Z[k].boss.n} (Cấp ${Z[k].boss.lv})`,0xff5a6a);bl.position.set(b.x,11,b.z);sc.add(bl)}
const PN=500,pg=new T.BufferGeometry(),pa=new Float32Array(PN*3);for(let i=0;i<PN;i++){pa[i*3]=Math.random()*200-100;pa[i*3+1]=Math.random()*30;pa[i*3+2]=Math.random()*200-100}
pg.setAttribute('position',new T.BufferAttribute(pa,3));const pts=new T.Points(pg,new T.PointsMaterial({color:0xb18cff,size:.3,transparent:true,opacity:.8,blending:T.AdditiveBlending,depthWrite:false}));sc.add(pts);
const PM=mkChar(0x4db8ff,coatOf(0x4d6aa8));PM.g.visible=false;sc.add(PM.g);let pmAt='';
// ===== tài khoản =====
async function api(p,u,pw){try{const r=await fetch('/api/'+p,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({u,p:pw})});return{ok:r.ok,d:await r.json()}}catch(e){return{ok:false,d:{e:'Không kết nối được server'}}}}
async function doAuth(kind){const u=$('un').value.trim(),pw=$('pw').value;$('err').textContent='';const r=await api(kind,u,pw);if(!r.ok){$('err').textContent=r.d.e||'Lỗi';return}localStorage.setItem('dc_tok',r.d.tok);connect(r.d.tok)}
$('bLogin').onclick=()=>doAuth('login');$('bReg').onclick=()=>doAuth('register');$('pw').onkeydown=e=>{if(e.key==='Enter')doAuth('login')};
const sendj=o=>ws&&ws.readyState===1&&ws.send(JSON.stringify(o));
function connect(tok){ws=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host);ws.onopen=()=>sendj({t:'auth',tok});
 ws.onmessage=ev=>{const m=JSON.parse(ev.data);if(H[m.t])return H[m.t](m);
  if(m.t==='init'){myId=m.id;$('login').style.display='none';$('hud').style.display='block';inGame=true;buildSlots();toast('Nhấn 1 để chọn Võ, rồi dùng Z X C',3)}
  else if(m.t==='authfail'){localStorage.removeItem('dc_tok');$('err').textContent='Phiên hết hạn, hãy đăng nhập lại'}
  else if(m.t==='inv'){const z0=inv&&inv.zone;inv=m.s;if(!z0||z0!==inv.zone){cur=inv.zone;fogT()}buildSlots();if($('panel').style.display==='flex')panel()}
  else if(m.t==='s')snap(m);else if(m.t==='pos'){px=m.x;pz=m.z}else if(m.t==='msg')toast(m.m,1);else if(m.t==='ann')toast('Thông báo: '+m.m,3);
  else if(m.t==='c')chat(m.n,m.m,m.a);else if(m.t==='rolled'){const t=TECH.find(x=>x.id===m.id);toast(`<span class="R-${t.r}">${t.n} [${RAR[t.r][0]}]</span>${m.dup?' (trùng)':''}`,2.5)}
  else if(m.t==='lb')$('lbx')&&($('lbx').innerHTML='<b>Truy nã</b><br>'+m.b.map((r,i)=>`${i+1}. ${r[0]}: ${r[1]}`).join('<br>')+'<br><br><b>Cấp độ</b><br>'+m.l.map((r,i)=>`${i+1}. ${r[0]}: ${r[1]}`).join('<br>'))};
 ws.onclose=()=>{inGame=false;$('login').style.display='flex';$('hud').style.display='none';$('err').textContent='Mất kết nối server'}}
const saved=localStorage.getItem('dc_tok');if(saved)connect(saved);
// ===== hiển thị snapshot =====
function toast(h,s){const t=$('toast');t.innerHTML=h;clearTimeout(t._t);t._t=setTimeout(()=>t.innerHTML='',(s||1.5)*1000)}
function chat(n,m,a){const d=document.createElement('div');d.textContent=n+': '+m;if(a)d.style.color='#f4c542';$('chat').appendChild(d);while($('chat').children.length>7)$('chat').firstChild.remove();setTimeout(()=>d.remove(),20000)}
function fogT(){const z=Z[cur];fogC.setHex(z.fog);sun.color.setHex(z.acc);$('zn').innerHTML=ic(ZI[cur],hx(z.acc),24)+' '+z.n.replace(' (PvP)','');$('pvp').style.display=z.pvp?'block':'none';if(lastZ!==cur){lastZ=cur;toast(z.n,2)}}
function tag(map,id,html){let o=map.get(id);return o}
function snap(m){
 me=m.me;dead=me.dead;
 $('hpf').style.width=me.hp/me.max*100+'%';$('enf').style.width=me.en/me.emax*100+'%';$('xpf').style.width=me.xp/me.nd*100+'%';
 $('info').innerHTML=`<b>${inv?inv.name:''}</b> Cấp ${me.lv} | HP ${me.hp}/${me.max}<br>Xu: ${me.xu} | Ngọc: ${me.gem} | Truy nã: ${me.b}`+(inv&&inv.q?`<br>Nhiệm vụ: ${MOBS[inv.q.mob].n} ${inv.q.got}/${inv.q.need}`:'')+`<br>1-4: chọn ô, Z X C V F: kỹ năng, J: đánh thường<br>I Kho | O Cửa hàng | U Chợ | K Tộc | T Nạp | Alt: chuột`;
 const seen=new Set();
 for(const [id,name,x,z,ry,hp,max,at,lv,dd,bf,cl] of m.p){if(id===myId)continue;seen.add(id);let o=PE.get(id);
  if(!o||o.at!==at){if(o){sc.remove(o.m.g);o.tag.remove()}const t=TECH.find(q=>q.id===at),mm=mkChar(0x4db8ff,coatOf(t?t.col:0x4d6aa8)),tg=document.createElement('div');tg.className='tag';document.body.appendChild(tg);mm.g.position.set(x,0,z);sc.add(mm.g);o={m:mm,tag:tg,at,x,z,ry};PE.set(id,o)}
  o.sp=Math.min(1,Math.hypot(x-o.x,z-o.z)/.05/12);o.x=x;o.z=z;o.ry=ry;o.m.g.visible=!dd;o.tag.innerHTML=`${cl?'['+cl+'] ':''}${name} (Cấp ${lv})<i><b style="width:${hp/max*100}%"></b></i>`;o.tag.dataset.on=dd?0:1}
 for(const [id,o] of PE)if(!seen.has(id)){sc.remove(o.m.g);o.tag.remove();PE.delete(id)}
 const sm=new Set();
 for(const [id,ty,x,z,hp,max,lv,st,boss,ry] of m.m){sm.add(id);let o=ME.get(id);
  if(!o){const mm=mkMob(ty,boss),tg=document.createElement('div');tg.className='tag';document.body.appendChild(tg);mm.g.position.set(x,1.5,z);sc.add(mm.g);o={m:mm,tag:tg,x,z,boss,ty};ME.set(id,o)}
  o.x=x;o.z=z;o.st=st;o.ry=ry;o.tag.innerHTML=`${boss?Z[cur].boss.n:MOBS[ty].n} (Cấp ${lv})<i><b style="width:${hp/max*100}%"></b></i>`;o.hp=hp}
 for(const [id,o] of ME)if(!sm.has(id)){sc.remove(o.m.g);o.tag.remove();ME.delete(id)}
 for(const e of m.e)fx(e);
}
const MPOP=(x,y,z,t,c)=>{V.set(x,y,z).project(cam);if(V.z>1)return;const d=document.createElement('div');d.className='pop';d.textContent=t;d.style.color=c;d.style.left=(V.x*.5+.5)*innerWidth+'px';d.style.top=(-V.y*.5+.5)*innerHeight+'px';document.body.appendChild(d);setTimeout(()=>d.remove(),800)};
function fx(e){
 if(e.y==='dmg'){MPOP(e.x,3,e.z,e.v,e.c===1?'#ff5a6a':e.c===2?'#3fe8a0':e.c===3?'#9fb3c8':'#fff');if(e.c===1&&Math.hypot(e.x-px,e.z-pz)<1)shake=1;if(e.c===0)sparks(e.x,2.2,e.z,0x7fd0ff,7);return}
 if(e.y==='die'){ring(e.x,e.z,4,0xffffff,.4);return}
 if(e.y==='flash'){ring(e.x,e.z,10,0xffffff,.35);ring(e.x,e.z,6,0x2a6bff,.5);sparks(e.x,2,e.z,0xffffff,14);sparks(e.x,2,e.z,0x3aa0ff,14);shake=Math.max(shake,1.4);toast('Nguyệt Bạo!',.8);return}
 const M=new T.MeshBasicMaterial({color:e.c||0x8ff1ff,transparent:true,opacity:.8,side:T.DoubleSide,blending:T.AdditiveBlending,depthWrite:false});let m;
 if(e.y==='arc'){m=new T.Mesh(new T.RingGeometry(1,e.r,24,1,-1.2,2.4),M);m.rotation.x=-Math.PI/2;const g=new T.Group();g.add(m);g.position.set(e.x,1.3,e.z);g.rotation.y=Math.atan2(-Math.cos(e.a),Math.sin(e.a));sc.add(g);FX.push({m:g,M,t:0,l:.3,g:0});return}
 if(e.y==='line'||e.y==='fan'||e.y==='dash'){const as=e.y==='fan'?[-.35,0,.35]:[0];for(const o of as){const L=e.r,M2=new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.95,blending:T.AdditiveBlending,depthWrite:false}),b=new T.Mesh(new T.BoxGeometry(.9,.5,L),M),c2=new T.Mesh(new T.BoxGeometry(.28,.2,L),M2),g=new T.Group();b.position.z=c2.position.z=L/2;g.add(b,c2);g.position.set(e.x,1.5,e.z);g.rotation.y=e.a+o;sc.add(g);FX.push({m:g,M,t:0,l:.32,g:0},{m:g,M:M2,t:0,l:.32,g:0});sparks(e.x+Math.sin(e.a)*L*.5,1.6,e.z+Math.cos(e.a)*L*.5,e.c||0x7fd0ff,5)}return}
 ring(e.x,e.z,e.y==='nova'?e.r:4,e.c||0x8ff1ff,.5);if(e.y==='nova')shake=Math.max(shake,.6)}
function ring(x,z,r,c,l){const M=new T.MeshBasicMaterial({color:c,transparent:true,opacity:.9,side:T.DoubleSide,blending:T.AdditiveBlending,depthWrite:false}),m=new T.Mesh(new T.RingGeometry(.9,1,40),M);m.rotation.x=-Math.PI/2;m.position.set(x,.3,z);sc.add(m);FX.push({m,M,t:0,l,r,g:1})}
// ===== kỹ năng, bảng điều khiển =====
// Hotbar: ô 1 Võ, 2 Thuật thức, 3 Chú cụ, 4 Vật phẩm. Chọn ô để hiện kỹ năng, dùng bằng Z X C V F.
function catSlots(c){if(!inv)return[];
 if(c===0){const y=STY.find(x=>x.id===inv.style)||STY[0];return y.sk.map((d,i)=>({d,id:y.id,ms:y.ms[i],col:y.col}))}
 if(c===1){const t=TECH.find(x=>x.id===inv.at);return t?t.sk.map((d,i)=>({d,id:t.id,ms:MAS[i],col:t.col})):[]}
 if(c===2){const w=WPN.find(x=>x.id===inv.aw);return w?[{d:w.sk,id:w.id,ms:20,col:w.col}]:[]}
 return Object.keys(ITEMS).filter(k=>(inv.items[k]||0)>0).map(k=>({it:k,d:k,col:k==='hp'?0xff5a6a:k==='en'?0x4db8ff:0xf4c542}))}
const catHas=c=>catSlots(c).length>0,skAt=k=>{const i='ZXCVF'.indexOf(k);return selCat<0||i<0?null:catSlots(selCat)[i]||null},mastOf=q=>q&&q.id?Math.max(0,q.ms-(inv.mast[q.id]||0)):0;
function selectCat(c){if(!catHas(c)){toast(['Chưa có võ','Chưa có thuật thức (quay hoặc mua ở Cửa hàng)','Chưa có chú cụ (mua ở Ông Lão)','Chưa có vật phẩm (mua ở Cửa hàng)'][c],1.4);return}selCat=selCat===c?-1:c;buildSlots()}
function buildSlots(){
 if(selCat>=0&&!catHas(selCat))selCat=-1;
 $('sk').innerHTML=selCat<0?'':catSlots(selCat).slice(0,5).map((q,i)=>{const k='ZXCVF'[i],r=mastOf(q),c=hx(q.col),nm=q.it?ITEMS[q.it].n.split(' ').pop():(r>0?'Khóa '+r:SKT[q.d].n);
  return`<div class="s" id="k${k}" style="${r>0?'filter:grayscale(.85) brightness(.6)':''}"><i class="k">${k}</i><span class="ico" style="background:radial-gradient(circle at 50% 45%,${c}77,transparent 68%)">${ic(q.it||q.d,c,28)}</span><u></u><b>${nm}</b>${q.it?`<em>x${inv.items[q.it]}</em>`:''}</div>`}).join('');
 $('ib').innerHTML=CATS.map((x,c)=>catHas(c)?`<div class="s it${c===selCat?' sel':''}" data-c="${c}" title="${x[1]}"><i class="k">${c+1}</i><span class="ico">${ic(x[2],c===selCat?'#9ff':'#cfe8ff',26)}</span><b>${x[1]}</b></div>`:`<div class="s it empty" data-c="${c}"><i class="k">${c+1}</i><b>Trống</b></div>`).join('')
  +`<div class="s it sm" data-a="mouse" title="Alt: bật/tắt con trỏ chuột"><i class="k">Alt</i><span class="ico">${ic('eye','#cfe8ff',20)}</span></div><div class="s it sm" data-a="map" title="Bản đồ"><i class="k">Map</i><span class="ico">${ic('map','#cfe8ff',20)}</span></div>`;
 $('tbad').style.display=inv&&inv.role!=='player'?'inline-block':'none'}
function target(){let b=null,bd=30;for(const o of ME.values()){const d=Math.hypot(o.x-px,o.z-pz);if(d<bd){bd=d;b=o}}if(Z[cur].pvp)for(const o of PE.values()){if(o.tag.dataset.on==='0')continue;const d=Math.hypot(o.x-px,o.z-pz);if(d<bd){bd=d;b=o}}return b}
function press(k){
 if(dead||!me||!inv)return;
 if(k==='J'){const t=performance.now();if((cd.J||0)>t)return;cd.J=t+450;const tg=target();if(tg)pry=Math.atan2(tg.x-px,tg.z-pz);atkT=.3;sendj({t:'sk',k:'J',a:pry});return}
 if(selCat<0){toast('Nhấn 1-4 để chọn ô trước',1);return}
 const q=skAt(k);if(!q)return;if(q.it){useItem(q.it);return}
 const r=mastOf(q);if(r>0){toast('Cần thêm '+r+' lần trúng đòn để mở khóa',1);return}
 const t=performance.now(),ck=CATS[selCat][0]+k;if((cd[ck]||0)>t)return;if(me.en<SKT[q.d].en){toast('Thiếu linh khí',.8);return}
 cd[ck]=t+SKT[q.d].cd*1000;cdm[ck]=SKT[q.d].cd*1000;const tg=target();if(tg)pry=Math.atan2(tg.x-px,tg.z-pz);atkT=.3;sparks(px,1.8,pz,0x7fd0ff,6);ring(px,pz,2.4,0x4db8ff,.3);sendj({t:'sk',k,a:pry,c:CATS[selCat][0]})}
function interact(){if(dead)return;for(const p of PADS)if(p.from===cur&&Math.hypot(p.x-px,p.z-pz)<6)return sendj({t:'tp',z:p.to});const n=NPCL.find(q=>q.zn===cur&&Math.hypot(q.x-px,q.z-pz)<9);if(!n)return;if(n.k==='quest')sendj({t:'q'});else openNpc(n.k)}
let EVTN=null;const SD={};
let npcK='';const TABS=[['inv','Kho và Chỉ số'],['shop','Cửa hàng'],['mk','Chợ'],['cl','Tộc'],['tu','Nạp tiền'],['map','Bản đồ'],['lb','Xếp hạng'],['npc','NPC'],['ad','Admin']],rar=t=>`<span class="R-${t.r}">${t.n}</span>`,gg=x=>`<div class="g">${x}</div>`;
const rp=t=>{if($('panel').style.display==='flex'&&tabSel===t)panel()};
H.evt=m=>{EVTN=m.e};H.shop=m=>{SD.shop=m;rp('shop')};H.mk=m=>{SD.mk=m;rp('mk')};H.cl=m=>{SD.cl=m;rp('cl')};H.tu=m=>{SD.tu=m;rp('tu')};H.ad=m=>{SD.ad=m;rp('ad')};
H.adres=m=>{toast(m.m,2);if($('admres'))$('admres').textContent=m.m};H.c=m=>chat((m.cl?'[Tộc] ':'')+m.n,m.m,m.a);
function openNpc(k){npcK=k;tabSel='npc';document.exitPointerLock&&document.exitPointerLock();$('panel').style.display='flex';panel()}
function openTab(t){const p=$('panel');if(p.style.display==='flex'&&tabSel===t){closePanel();return}if(!inv||(t==='ad'&&inv.role==='player'))return;tabSel=t;document.exitPointerLock&&document.exitPointerLock();p.style.display='flex';if(['shop','mk','cl','tu','ad'].includes(t))sendj({t:'get',w:t});panel()}
const closePanel=()=>{$('panel').style.display='none'},useItem=k=>k&&sendj({t:'use',i:k}),toggleMouse=()=>{if(document.pointerLockElement)document.exitPointerLock();else try{R.domElement.requestPointerLock()}catch(e){}};
function panel(){
 const s=inv;if(!s)return;const t0=Date.now(),exp=id=>s.perm[id]?'vĩnh viễn':Math.max(0,Math.ceil((s.tx[id]-t0)/36e5))+' giờ';
 let h=`<h2>${TABS.find(x=>x[0]===tabSel)[1]}</h2>`+gg(TABS.filter(x=>(x[0]!=='ad'||s.role!=='player')&&(x[0]!=='npc'||tabSel==='npc')).map(x=>`<button data-tab="${x[0]}" class="${tabSel===x[0]?'on':''}">${ic(IM[x[0]],'currentColor',16)} ${x[1]}</button>`).join(''))+`<p>${ic('xu','#f4c542',16)} <b>${s.xu}</b> &nbsp; ${ic('gem','#5de6ff',16)} <b>${s.gem}</b></p>`;
 if(tabSel==='inv'){
  h+=`<p><b>Chỉ số</b> (còn ${s.pts} điểm)</p>`+gg([['atk','Sức đánh'],['hp','Thể lực'],['def','Hộ thể'],['en','Linh khí']].map(([k,n])=>`<button data-st="${k}">${n}: ${s.st[k]} +</button>`).join('')+`<button data-rs="1">Rửa điểm (20 Ngọc)</button>`);
  h+=`<p><b>Thuật thức</b> (ô 2; quay ngẫu nhiên 500 Xu, thuật thức tạm thời hết hạn sau 3 ngày)</p>`+gg(`<button data-roll="1">Quay thuật thức</button>`)+gg(TECH.filter(x=>s.tech[x.id]!==undefined).map(x=>`<button data-at="${x.id}" class="${s.at===x.id?'on':''}">${rar(x)}<br><small>${exp(x.id)} | Thông thạo ${s.mast[x.id]||0}</small></button>`).join('')||'<small>Chưa có thuật thức</small>');
  h+=`<p><b>Võ</b> (ô 1; đổi võ tại Ông Lão ở Đảo Khởi Nguyên)</p>`+gg(STY.filter(y=>s.styles[y.id]).map(y=>`<button data-sty="${y.id}" class="${s.style===y.id?'on':''}">${ic('fist','currentColor',16)} ${y.n}<br><small>Thông thạo ${s.mast[y.id]||0}</small></button>`).join(''));
  h+=`<p><b>Chú cụ</b> (ô 3, kỹ năng ở phím Z, mở khóa ở 20 thông thạo)</p>`+gg(`<button data-aw="none" class="${!s.aw?'on':''}">Tay không</button>`+WPN.filter(w=>s.wp[w.id]).map(w=>`<button data-aw="${w.id}" class="${s.aw===w.id?'on':''}">${ic('tool',hx(w.col),16)} ${w.n}<br><small>Nâng cấp ${s.tl[w.id]||0}/5 | Thông thạo ${s.mast[w.id]||0}</small></button>`).join(''));
  h+=`<p><b>Vật phẩm</b> (phím 1-3)</p>`+gg(Object.keys(ITEMS).map(k=>`<button data-use="${k}">${ITEMS[k].n} x${s.items[k]||0}</button>`).join(''));
  h+=`<p><small>Chọn ô bằng phím 1-4 rồi dùng Z X C V F. Thông thạo tăng mỗi lần trúng đòn. Võ Cơ Bản: Z 0, X 10, C 20. Thuật thức: Z 0, X 20, C 50, V 100, F 170.</small></p>`}
 else if(tabSel==='shop'){const d=SD.shop;
  h+=`<p><b>Vật phẩm</b></p>`+gg(Object.keys(ITEMS).map(k=>`<button data-buyi="${k}">${ITEMS[k].n}<br><small>${ITEMS[k].d}</small><br>${ITEMS[k].price} Xu</button>`).join(''));
  h+=`<p><b>Thương nhân thuật thức</b> (tạm thời 3 ngày, đổi hàng mỗi 30 phút${d?', còn '+Math.ceil((d.until-t0)/60000)+' phút':''})</p>`+gg(d?d.stock.map(id=>{const x=TECH.find(q=>q.id===id);return`<button data-buys="${id}">${rar(x)} [${RAR[x.r][0]}]<br>${PXU[x.r]} Xu</button>`}).join(''):'Đang tải...');
  h+=`<p><b>Mua vĩnh viễn bằng Ngọc</b> (không bao giờ hết hạn, không bán lại được)</p>`+gg(TECH.map(x=>s.perm[x.id]?`<button disabled>${rar(x)}<br>đã sở hữu</button>`:`<button data-buyp="${x.id}">${rar(x)}<br>${PGEM[x.r]} Ngọc</button>`).join(''));
  h+=`<p><small>Võ và chú cụ bán tại NPC trên từng đảo (xem tab Bản đồ).</small></p>`}
 else if(tabSel==='mk'){
  h+=`<p><b>Đăng bán</b> (phí 5%, thuật thức vĩnh viễn không bán được)</p>`+gg(`<select id="mi">${TECH.filter(x=>s.tech[x.id]!==undefined&&!s.perm[x.id]).map(x=>`<option value="t:${x.id}">${x.n} (thuật thức)</option>`).join('')}${WPN.filter(w=>s.wp[w.id]&&w.id!=='w1').map(w=>`<option value="w:${w.id}">${w.n} (Ấn Khí)</option>`).join('')}</select><input id="mp" type="number" placeholder="Giá (Xu)"><button data-ml="1">Đăng bán</button>`);
  h+=`<p><b>Đang bán</b></p>`+gg(SD.mk?SD.mk.l.map(x=>{const n=x[2]==='t'?TECH.find(q=>q.id===x[3]).n:WPN.find(q=>q.id===x[3]).n;return x[1]===s.name?`<button data-mcan="${x[0]}">${n}: ${x[4]} Xu<br>(hủy tin)</button>`:`<button data-mbuy="${x[0]}">${n}<br>${x[4]} Xu, ${x[1]}</button>`}).join('')||'<small>Chưa có tin bán</small>':'Đang tải...')}
 else if(tabSel==='cl'){const d=SD.cl;
  if(d&&d.c)h+=`<p><b>${d.c.n}</b> (chủ tộc: ${d.c.owner})<br>Thành viên: ${d.c.m.map(x=>x[0]+(x[1]?' (online)':'')).join(', ')}<br><small>Chat riêng của tộc: gõ /t nội dung</small></p><button data-clv="1">Rời tộc</button>`;
  else h+=`<p>Lập tộc tốn 5000 Xu.</p>`+gg(`<input id="cn" placeholder="Tên tộc" maxlength="12"><button data-cc="1">Lập tộc</button>`)+`<p><b>Tộc nổi bật (bấm để gia nhập)</b></p>`+gg(d?d.list.map(x=>`<button data-cj="${x[0]}">${x[0]} (${x[1]})</button>`).join('')||'<small>Chưa có tộc nào</small>':'Đang tải...')}
 else if(tabSel==='tu'){const d=SD.tu;if(!d)h+='Đang tải...';else{
  h+=d.d?`<p>1 Ngọc = ${d.rate.toLocaleString('vi')}đ${d.bonus?`, đang thưởng thêm ${d.bonus}%`:''}.<br>Nơi nhận tiền do admin chọn: <b>${d.d.l}</b> | ${d.d.b||''} | STK <b>${d.d.a}</b> | ${d.d.h||''}</p><p><small>Chọn gói để tạo mã giao dịch, rồi chuyển khoản đúng số tiền với nội dung là mã đó. Admin duyệt xong Ngọc sẽ vào tài khoản của bạn.</small></p>`+gg([20000,50000,100000,200000,500000].map(v=>`<button data-tu="${v}">${v.toLocaleString('vi')}đ<br>${Math.floor(v/d.rate*(1+d.bonus/100))} Ngọc</button>`).join('')):'<p>Admin chưa mở nạp tiền.</p>';
  h+=`<p><b>Giao dịch gần đây</b></p>`+gg(d.mine.map(x=>`<small>#${x[0]} ${x[1].toLocaleString('vi')}đ, mã <b>${x[2]}</b>: ${x[3]==='ok'?'đã duyệt +'+x[4]+' Ngọc':x[3]==='no'?'bị từ chối':'chờ duyệt'}</small>`).join('<br>')||'<small>Chưa có</small>')}}
 else if(tabSel==='map'){h+=Object.keys(Z).map(k=>{const z=Z[k],ns=NPCL.filter(n=>n.zn===k).map(n=>n.n).join(', ');return`<div style="text-align:left;margin:10px 0;padding:8px;border:1px solid ${hx(z.acc)}">${ic(ZI[k],hx(z.acc),22)} <b>${z.n}</b> (từ cấp ${z.lv})<br><small>${z.info}</small><br><small><b>Farm:</b> ${z.farm}</small><br><small><b>Trại:</b> ${z.camps.map(c=>MOBS[c[0]].n+' '+c[1]+'-'+c[2]).join(' | ')}</small><br><small>${ic('boss','#ff5a6a',14)} <b>Boss:</b> ${z.boss.n} (cấp ${z.boss.lv}), rơi chú cụ ${WPN.find(w=>w.id===z.drop.id).n} (${Math.round(z.drop.p*100)}%)</small><br><small><b>NPC:</b> ${ns}</small></div>`}).join('')}
 else if(tabSel==='npc'){const toolRow=(w,sell)=>{if(s.wp[w.id]){const l=s.tl[w.id]||0,c=Math.round(Math.max(500,w.price*.5)*(l+1));return l>=5?`<button disabled>${w.n}<br>đã tối đa</button>`:`<button data-tup="${w.id}">Nâng cấp ${w.n} (${l}/5)<br>${c} Xu</button>`}return sell?`<button data-buy="${w.id}">${ic('tool',hx(w.col),16)} ${w.n}<br><small>+${Math.round((w.mult-1)*100)}% sát thương, G: ${SKT[w.sk].n}</small><br>${w.price} Xu</button>`:''};
  if(npcK==='old'){h+=`<p>Ông Lão: "Đây là chú cụ nhập môn cho người mới. Muốn đổi võ cứ đến gặp ta."</p><p><b>Đổi võ</b></p>`+gg(STY.filter(y=>s.styles[y.id]).map(y=>`<button data-sty="${y.id}" class="${s.style===y.id?'on':''}">${y.n}</button>`).join(''))+`<p><b>Chú cụ nhập môn</b></p>`+gg(WPN.filter(w=>w.at==='old').map(w=>toolRow(w,1)).join(''))+`<p><b>Nâng cấp chú cụ đang có</b></p>`+gg(WPN.filter(w=>s.wp[w.id]).map(w=>toolRow(w)).join('')||'<small>Chưa có chú cụ</small>')}
  else if(npcK==='smith'){h+=`<p>Thợ Rèn Ấn: chú cụ tầm trung và nâng cấp.</p>`+gg(WPN.filter(w=>w.at==='smith').map(w=>toolRow(w,1)).join(''))+`<p><b>Nâng cấp</b></p>`+gg(WPN.filter(w=>s.wp[w.id]).map(w=>toolRow(w)).join('')||'<small>Chưa có chú cụ</small>')}
  else if(npcK.startsWith('dojo:')){const y=STY.find(x=>x.id===npcK.slice(5));h+=`<p><b>${y.n}</b>: ${y.sk.map((d,i)=>`${'ZXCV'[i]} ${SKT[d].n} (thông thạo ${y.ms[i]})`).join(', ')}</p>`+gg(s.styles[y.id]?'<small>Bạn đã học võ này. Đổi võ tại Ông Lão ở Đảo Khởi Nguyên.</small>':`<button data-bsty="${y.id}">Học ${y.n}<br>${y.price} Xu</button>`)}}
 else if(tabSel==='lb'){h+='<div id="lbx">Đang tải...</div>';sendj({t:'lb'})}
 else{const d=SD.ad;if(!d)h+='Đang tải...';else{
  h+=`<p>Tài khoản ${d.stats.acc} | Online ${d.stats.on} | Tổng nạp đã duyệt ${d.stats.ok.toLocaleString('vi')}đ<br>Sự kiện: ${d.evt?EVT[d.evt.id].n:'không có'}</p>`;
  h+=`<p><b>Lệnh</b></p>`+gg(`<select id="ac">${[['ann','Thông báo'],['xu','Tặng Xu (+/-)'],['gem','Tặng Ngọc'],['lv','Đặt cấp'],['tech','Tặng thuật thức tạm (t1-t13)'],['techp','Tặng thuật thức vĩnh viễn'],['item','Tặng vật phẩm (vd hp:3)'],['style','Tặng võ (vb/vp/vh)'],['tool','Tặng chú cụ (c1-c5)'],['mast','Đặt thông thạo (id:số, vd vb:60)'],['info','Xem thông tin'],['kick','Đuổi'],['mute','Cấm chat'],['unmute','Bỏ cấm chat'],['ban','Khóa tài khoản'],['unban','Mở khóa'],['role','Đặt quyền player/mod/admin'],['boss','Hồi sinh boss (kn/rg/pt/dt)'],['tp','Dịch chuyển (kn/rg/pt/dt)'],['restock','Làm mới thương nhân'],['rate','Tỉ giá (đ/Ngọc)'],['bonus','Thưởng nạp (%)'],['dadd','Thêm nơi nhận: Nhãn|Ngân hàng|STK|Chủ TK']].map(c=>`<option value="${c[0]}">${c[1]}</option>`).join('')}</select><input id="au" placeholder="Tên người chơi"><input id="av" placeholder="Giá trị hoặc nội dung"><button data-adm="1">Thực hiện</button>`)+`<small id="admres"></small>`;
  h+=`<p><b>Sự kiện</b> (chạy 15 phút)</p>`+gg(d.stats.evts.map(id=>`<button data-evt="${id}">${EVT[id].n}</button>`).join('')+`<button data-evtstop="1">Tắt sự kiện</button>`);
  h+=`<p><b>Nơi nhận tiền nạp</b> (đang dùng ${d.cfg.active?'#'+d.cfg.active:'chưa chọn'}; ${d.cfg.rate}đ/Ngọc, thưởng ${d.cfg.bonus}%)</p>`+gg(d.cfg.dests.map(x=>`<button data-dact="${x.id}" class="${d.cfg.active===x.id?'on':''}">#${x.id} ${x.l}<br>${x.b||''} ${x.a}</button><button data-ddel="${x.id}">Xóa #${x.id}</button>`).join('')||'<small>Chưa có. Dùng lệnh "Thêm nơi nhận".</small>');
  h+=`<p><b>Yêu cầu nạp đang chờ</b></p>`+gg(d.tops.map(x=>`<button data-tapp="${x[0]}">Duyệt #${x[0]} ${x[1]} ${x[2].toLocaleString('vi')}đ<br>${x[3]}</button><button data-trej="${x[0]}">Từ chối</button>`).join('')||'<small>Không có</small>');
  h+=`<p><b>Người chơi online</b></p><small>${d.online.map(o=>`${o[0]} (Cấp ${o[1]}, ${o[2]}, ${o[3]})`).join(' | ')}</small><p><b>Nhật ký</b></p><small>${d.log.map(l=>new Date(l[0]).toLocaleTimeString('vi')+' '+l[1]+': '+l[2]).join('<br>')}</small>`}}
 $('pbox').innerHTML=h+'<p><button data-close="1">Đóng</button></p>'}
$('pbox').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset,A=(c,v,n)=>{sendj({t:'adm',c,u:$('au')?$('au').value:'',v,n});setTimeout(()=>sendj({t:'get',w:'ad'}),350)};
 if(d.close)closePanel();else if(d.tab){if(d.tab!==tabSel)openTab(d.tab)}else if(d.roll)sendj({t:'roll'});else if(d.at)sendj({t:'eq',at:d.at});else if(d.aw)sendj({t:'eq',aw:d.aw});else if(d.buy)sendj({t:'buy',w:d.buy});
 else if(d.buyi)sendj({t:'buyi',i:d.buyi});else if(d.buys)sendj({t:'buys',id:d.buys});else if(d.buyp)sendj({t:'buyp',id:d.buyp});else if(d.use)useItem(d.use);else if(d.st)sendj({t:'stat',k:d.st,n:1});else if(d.rs)sendj({t:'rs'});else if(d.sty)sendj({t:'sty',id:d.sty});else if(d.tup)sendj({t:'tup',w:d.tup});else if(d.bsty)sendj({t:'bsty',id:d.bsty});
 else if(d.ml){const[k,i]=($('mi').value||':').split(':');if(i)sendj({t:'ml',k,i,price:+$('mp').value})}else if(d.mbuy)sendj({t:'mbuy',id:+d.mbuy});else if(d.mcan)sendj({t:'mcan',id:+d.mcan});
 else if(d.cc)sendj({t:'cc',n:$('cn').value});else if(d.cj)sendj({t:'cj',n:d.cj});else if(d.clv)sendj({t:'clv'});else if(d.tu)sendj({t:'tu',vnd:+d.tu});
 else if(d.adm)A($('ac').value,$('av').value);else if(d.evt)A('evt',d.evt,15);else if(d.evtstop)A('evtstop');else if(d.dact)A('dact',d.dact);else if(d.ddel)A('ddel',d.ddel);else if(d.tapp)A('tapp',d.tapp);else if(d.trej)A('trej',d.trej)};
$('sk').onclick=e=>{const s=e.target.closest('.s');if(s)press(s.id.slice(1))};$('ib').onclick=e=>{const a=e.target.closest('[data-a]');if(a)return a.dataset.a==='mouse'?toggleMouse():openTab('map');const s=e.target.closest('[data-c]');if(s)selectCat(+s.dataset.c)};$('tb').onclick=e=>{const b=e.target.closest('button');if(b)openTab(b.dataset.tab)};
// ===== điều khiển =====
const ci=$('ci');
addEventListener('keydown',e=>{
 if(e.target.tagName==='INPUT'){if(e.target===ci&&e.key==='Enter'){const t=ci.value.trim();if(t){if(t.startsWith('/t '))sendj({t:'chat',ch:'c',m:t.slice(3)});else sendj({t:'chat',m:t})}ci.value='';ci.style.display='none';ci.blur()}return}
 if(!inGame)return;if(['Space','ArrowUp','ArrowDown'].includes(e.code))e.preventDefault();if(e.repeat)return;keys[e.code]=true;
 const TK={KeyI:'inv',KeyO:'shop',KeyU:'mk',KeyK:'cl',KeyT:'tu',KeyY:'ad'};if(TK[e.code])return openTab(TK[e.code]);if(e.code==='Escape'&&$('panel').style.display==='flex')return closePanel();if(e.code==='AltLeft'||e.code==='AltRight'){e.preventDefault();return toggleMouse()}
 if(/^Digit[1-4]$/.test(e.code)&&$('panel').style.display!=='flex')return selectCat(+e.code[5]-1);
 if($('panel').style.display==='flex')return;
 if(e.code==='Enter'){ci.style.display='block';ci.focus();return}
 if(e.code==='KeyE')return interact();
 if(e.code==='Space'||e.code==='ShiftLeft'){if(dashT<=0&&!dead){const m=Math.hypot(dvx,dvz);let ix=(keys.KeyD?1:0)-(keys.KeyA?1:0),iz=(keys.KeyS?1:0)-(keys.KeyW?1:0);let dx=-Math.sin(cy)*-iz+Math.cos(cy)*ix,dz=-Math.cos(cy)*-iz-Math.sin(cy)*ix;const l=Math.hypot(dx,dz);if(l<.1){dx=Math.sin(pry);dz=Math.cos(pry)}else{dx/=l;dz/=l}dvx=dx;dvz=dz;dashT=.18;cd.D=performance.now()+1200}return}
 const k=e.code.startsWith('Key')?e.code[3]:'';if(SK9.includes(k))press(k)});
addEventListener('keyup',e=>keys[e.code]=false);
addEventListener('mousedown',e=>{if(!inGame||$('panel').style.display==='flex'||e.target!==R.domElement)return;if(!document.pointerLockElement)try{R.domElement.requestPointerLock()}catch(x){}else if(e.button===0)press('J')});
addEventListener('mousemove',e=>{if(document.pointerLockElement)cy-=e.movementX*.003});addEventListener('contextmenu',e=>e.preventDefault());
// ===== vòng lặp =====
let lt=performance.now(),acc=0,tm=0;
(function loop(now){requestAnimationFrame(loop);const dt=Math.min(.05,(now-lt)/1000);lt=now;tm+=dt;
 if(inGame&&me){
  if(!dead&&$('panel').style.display!=='flex'&&document.activeElement.tagName!=='INPUT'){
   const fw=(keys.KeyW?1:0)-(keys.KeyS?1:0),rt=(keys.KeyD?1:0)-(keys.KeyA?1:0);if(keys.KeyQ)cy+=dt*2;if(keys.KeyZ&&0)0;
   let mx=-Math.sin(cy)*fw+Math.cos(cy)*rt,mz=-Math.cos(cy)*fw-Math.sin(cy)*rt;const m=Math.hypot(mx,mz);
   if(dashT>0){dashT-=dt;px+=dvx*38*dt;pz+=dvz*38*dt}else if(m>.1){mx/=m;mz/=m;px+=mx*12*dt;pz+=mz*12*dt;pry=Math.atan2(mx,mz)}
  }
  const z=Z[cur],d=Math.hypot(px-z.x,pz-z.z);if(d>z.r){px=z.x+(px-z.x)*z.r/d;pz=z.z+(pz-z.z)*z.r/d}
  acc+=dt;if(acc>.066){acc=0;sendj({t:'mv',x:+px.toFixed(2),z:+pz.toFixed(2),ry:+pry.toFixed(2),d:dashT>0?1:0})}
  const tc=TECH.find(x=>x.id===inv.at),c=0x4db8ff,cc=coatOf(tc?tc.col:0x4d6aa8),spd=Math.min(1,Math.hypot(px-(PM._lx??px),pz-(PM._lz??pz))/Math.max(dt,.001)/12);PM._lx=px;PM._lz=pz;PM.g.visible=!dead;PM.g.position.set(px,dashT>0?.3:0,pz);PM.g.rotation.y=pry;
  animChar(PM,tm,spd,atkT>0?1-atkT/.3:-1);atkT-=dt;
  const key=(inv.at||'')+inv.aw;if(pmAt!==key){pmAt=key;sc.remove(PM.g);const n=mkChar(c,cc);Object.assign(PM,n);sc.add(n.g)}
  for(const k of 'ZXCVF'){const e=$('k'+k);if(e){const ck=(selCat>=0?CATS[selCat][0]:'')+k,f=Math.max(0,((cd[ck]||0)-now)/(cdm[ck]||1)),q=skAt(k);e.querySelector('u').style.height=Math.min(1,f)*100+'%';e.classList.toggle('rdy',f<=0&&!!q&&mastOf(q)===0)}}
  let hint='';for(const p of PADS)if(p.from===cur&&Math.hypot(p.x-px,p.z-pz)<6)hint=`E: đến ${Z[p.to].n} (Cấp ${Z[p.to].lv})`;const n=NPCL.find(q=>q.zn===cur&&Math.hypot(q.x-px,q.z-pz)<9);if(!hint&&n)hint='E: '+n.n;if(dead)hint='Bạn đã gục ngã, hồi sinh tại Đảo Khởi Nguyên...';$('hint').textContent=hint;$('evt').textContent=EVTN?EVTN.n+' ('+Math.max(0,Math.ceil((EVTN.end-Date.now())/60000))+' phút)':'';
 }else{cy=tm*.12;px=0;pz=0;PM.g.visible=false}
 for(const o of PE.values()){const g=o.m.g;g.position.x+=(o.x-g.position.x)*.3;g.position.z+=(o.z-g.position.z)*.3;g.rotation.y=o.ry;animChar(o.m,tm,o.sp||0,-1)}
 for(const o of ME.values()){const g=o.m.g;g.position.x+=(o.x-g.position.x)*.3;g.position.z+=(o.z-g.position.z)*.3;g.position.y=1.5*o.m.s+Math.sin(tm*3+g.id)*.25;g.rotation.y=o.ry||0;o.m.b.material.emissive.setHex(o.st===2?0xaa1030:o.st===4?0x998800:o.st===5?0x225577:(o.boss?0x990022:MOBS[o.ty].col))}
 for(const f of FX){f.t+=dt;if(f.vx!==undefined){f.m.position.x+=f.vx*dt;f.m.position.y+=f.vy*dt;f.m.position.z+=f.vz*dt;f.vy-=5*dt}if(f.g)f.m.scale.setScalar(.5+f.r*f.t/f.l);f.M.opacity=Math.max(0,.85*(1-f.t/f.l));if(f.t>=f.l)sc.remove(f.m)}
 for(let i=FX.length-1;i>=0;i--)if(FX[i].t>=FX[i].l)FX.splice(i,1);
 pts.position.set(px,0,pz);const pa=pg.attributes.position.array;for(let i=0;i<PN;i++){pa[i*3+1]+=dt*.8;if(pa[i*3+1]>30)pa[i*3+1]=0}pg.attributes.position.needsUpdate=true;
 moon.position.set(cam.position.x-90,80,cam.position.z-170);mg.position.copy(moon.position);waves(tm,px,pz);dome.position.copy(cam.position);stars.position.copy(cam.position);stars.rotation.y=tm*.004;clouds.forEach((c,i)=>{c.position.x+=Math.sin(tm*.02+i)*.01});for(const f of floaters){f.m.position.y=f.y0+Math.sin(tm*1.4+f.ph)*.6;f.m.rotation.y+=dt*.8}sun.position.set(px-30,50,pz-20);sun.target.position.set(px,0,pz);sc.fog.color.lerp(fogC,.03);sc.background.lerp(fogC,.03);shake=Math.max(0,shake-dt*3);
 const D=inGame?11:30,H=inGame?6.5:12,cx=px+(Math.random()-.5)*shake*.5;cam.position.set(cx+Math.sin(cy)*D,H,pz+Math.cos(cy)*D);cam.lookAt(px,inGame?2:0,pz);
 for(const o of [...PE.values(),...ME.values()]){const g=o.m.g;V.set(g.position.x,(o.boss?9:4.2),g.position.z).project(cam);const vis=V.z<1&&o.tag.dataset.on!=='0'&&Math.hypot(g.position.x-px,g.position.z-pz)<60&&inGame;o.tag.style.display=vis?'block':'none';if(vis){o.tag.style.left=(V.x*.5+.5)*innerWidth+'px';o.tag.style.top=(-V.y*.5+.5)*innerHeight+'px'}}
 R.render(sc,cam)})(performance.now());

document.querySelectorAll('#tb button').forEach(b=>b.innerHTML=ic(IM[b.dataset.tab],'currentColor',16)+' '+b.textContent);$('logo').innerHTML=LOGO;
