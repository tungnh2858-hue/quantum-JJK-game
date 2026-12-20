const T=THREE,$=id=>document.getElementById(id),{Z,MOBS,SKT,TECH,WPN,need,pad,npc,ROLL,RAR}=SH,SK9=['J','Z','X','C','V','F','B','N','M'];
let ws,myId=0,inv=null,me=null,cur='kn',px=0,pz=0,pry=0,cy=0,inGame=false,dead=0,dashT=0,dvx=0,dvz=0,atkT=0,cd={},cdm={},keys={},shake=0,fogC=new T.Color(Z.kn.fog),tabSel='t',lastZ='',locked=false;
const PE=new Map(),ME=new Map(),FX=[],V=new T.Vector3();
// ===== cảnh 3D =====
const R=new T.WebGLRenderer({antialias:true});R.setPixelRatio(Math.min(devicePixelRatio,2));R.toneMapping=T.ACESFilmicToneMapping;R.outputEncoding=T.sRGBEncoding;document.body.prepend(R.domElement);
const sc=new T.Scene();sc.background=new T.Color(0x07040f);sc.fog=new T.FogExp2(0x0b1330,.017);const cam=new T.PerspectiveCamera(60,1,.1,400);
const rs=()=>{R.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()};addEventListener('resize',rs);rs();
sc.add(new T.HemisphereLight(0x7a6cff,0x12081f,.8));const sun=new T.DirectionalLight(0xa9b8ff,.8);sun.position.set(-30,50,-20);sc.add(sun);
function glow(rgb,s,o){const k=document.createElement('canvas');k.width=k.height=64;const x=k.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,`rgba(${rgb},1)`);g.addColorStop(.35,`rgba(${rgb},.3)`);g.addColorStop(1,`rgba(${rgb},0)`);x.fillStyle=g;x.fillRect(0,0,64,64);
 const p=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(k),blending:T.AdditiveBlending,transparent:true,depthWrite:false,opacity:o||1}));p.scale.setScalar(s);return p}
const rgb=h=>[h>>16&255,h>>8&255,h&255].join(','),std=(c,e)=>new T.MeshStandardMaterial({color:c,roughness:.8,emissive:e||0});
function label(txt,col){const k=document.createElement('canvas');k.width=512;k.height=96;const x=k.getContext('2d');x.font='800 40px sans-serif';x.textAlign='center';x.fillStyle='#'+col.toString(16).padStart(6,'0');x.shadowColor='#000';x.shadowBlur=8;x.fillText(txt,256,58);
 const s=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(k),transparent:true,depthWrite:false}));s.scale.set(10,1.9,1);return s}
const moon=new T.Mesh(new T.SphereGeometry(14,24,16),new T.MeshBasicMaterial({color:0xe8b4a8,fog:false}));moon.position.set(-90,80,-170);const mg=glow('209,22,58',110,.8);mg.material.fog=false;mg.position.copy(moon.position);sc.add(moon,mg);
const sea=new T.Mesh(new T.PlaneGeometry(1200,1200),new T.MeshStandardMaterial({color:0x050b22,roughness:.25,metalness:.6}));sea.rotation.x=-Math.PI/2;sea.position.set(80,-1.2,80);sc.add(sea);
function mkChar(col,coat){const g=new T.Group(),cm=std(coat),sk=std(0xe9e2d0),add=(geo,m,x,y,z)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);g.add(o);return o};
 add(new T.CylinderGeometry(.45,.72,1.7,10),cm,0,1.4,0);add(new T.SphereGeometry(.38,14,10),sk,0,2.5,0);add(new T.SphereGeometry(.42,14,10),std(0x0a0716),0,2.62,-.08).scale.set(1,.8,1);
 add(new T.CylinderGeometry(.2,.22,1,8),cm,-.25,.5,0);add(new T.CylinderGeometry(.2,.22,1,8),cm,.25,.5,0);add(new T.CylinderGeometry(.62,.62,.2,12),std(0xd1163a,0x5a0010),0,1.55,0);
 const cape=add(new T.BoxGeometry(.95,1.7,.08),cm,0,1.5,-.55),pv=new T.Group();pv.position.set(.55,1.5,.2);g.add(pv);
 const bl=new T.Mesh(new T.BoxGeometry(.1,.1,2.4),new T.MeshBasicMaterial({color:col}));bl.position.z=1.3;pv.add(bl);const bg=glow(rgb(col),3.2,.9);bg.position.z=1.5;pv.add(bg);
 const au=glow(rgb(col),6,.45);au.position.y=1.4;g.add(au);return{g,pv,cape}}
const coatOf=c=>new T.Color(c).multiplyScalar(.25).getHex();
function mkMob(ty,boss){const col=boss?0x990022:MOBS[ty].col,s=boss?2.4:MOBS[ty].s,g=new T.Group(),b=new T.Mesh(new T.IcosahedronGeometry(1,1),std(0x1a1030,col));b.scale.set(.9,1.2,.9);g.add(b);
 const mk=new T.Mesh(new T.SphereGeometry(.6,14,10),std(0xe9e2d0));mk.scale.set(.9,1.1,.45);mk.position.set(0,.3,.78);g.add(mk);
 [-.22,.22].forEach(x=>{const e=new T.Mesh(new T.BoxGeometry(.2,.07,.05),new T.MeshBasicMaterial({color:0xff1a3c}));e.position.set(x,.42,1.05);g.add(e)});g.add(glow('209,22,58',3.2,.5));g.scale.setScalar(s);return{g,b,s}}
const PADS=[],NPCS=[];
for(const k in Z){const z=Z[k],isl=new T.Mesh(new T.CylinderGeometry(z.r,z.r+3,4,56),std(z.col));isl.position.set(z.x,-2,z.z);sc.add(isl);
 const rg=new T.Mesh(new T.TorusGeometry(z.r-.5,.25,8,64),new T.MeshBasicMaterial({color:z.acc}));rg.rotation.x=Math.PI/2;rg.position.set(z.x,.1,z.z);sc.add(rg);
 for(let i=0;i<22;i++){const a=Math.random()*6.283,d=12+Math.random()*(z.r-16),h=1+Math.random()*(z.pvp?4:3),m=new T.Mesh(k==='rg'?new T.ConeGeometry(1.2,h*3,6):new T.BoxGeometry(1.4,h,1.4),std(k==='rg'?0x0f3a1f:0x211a3a,z.pvp?0x2a0510:0));m.position.set(z.x+Math.cos(a)*d,(k==='rg'?h*1.5:h/2),z.z+Math.sin(a)*d);m.rotation.y=Math.random()*3;sc.add(m)}
 const nt=npc(k),nm=mkChar(0xf4c542,0x3a2a08);nm.g.position.set(nt.x,0,nt.z);nm.g.rotation.y=-1.57;sc.add(nm.g);const nl=label('Nhiệm vụ [E]',0xf4c542);nl.position.set(nt.x,4.4,nt.z);sc.add(nl);NPCS.push({k,...nt});
 for(const o in Z){if(o===k)continue;const p=pad(k,o),g=new T.Group(),ang=Math.atan2(Z[o].x-z.x,Z[o].z-z.z),rm=new T.MeshStandardMaterial({color:0x6b0f24,emissive:0x2a0510});
  [-2.2,2.2].forEach(x=>{const c=new T.Mesh(new T.CylinderGeometry(.3,.38,7,8),rm);c.position.set(x,3.5,0);g.add(c)});const bm=new T.Mesh(new T.BoxGeometry(7.6,.5,.7),std(0x120a1c));bm.position.y=7.2;g.add(bm);
  const gl=glow(rgb(Z[o].acc),9,.9);gl.position.y=3.5;g.add(gl);g.position.set(p.x,0,p.z);g.rotation.y=ang;sc.add(g);const lb=label(`${Z[o].n} (Cấp ${Z[o].lv})`,Z[o].acc);lb.position.set(p.x,9.2,p.z);sc.add(lb);PADS.push({from:k,to:o,...p})}}
const PN=500,pg=new T.BufferGeometry(),pa=new Float32Array(PN*3);for(let i=0;i<PN;i++){pa[i*3]=-60+Math.random()*280;pa[i*3+1]=Math.random()*30;pa[i*3+2]=-60+Math.random()*280}
pg.setAttribute('position',new T.BufferAttribute(pa,3));sc.add(new T.Points(pg,new T.PointsMaterial({color:0xb18cff,size:.3,transparent:true,opacity:.8,blending:T.AdditiveBlending,depthWrite:false})));
const PM=mkChar(0x5de6ff,coatOf(0x5de6ff));PM.g.visible=false;sc.add(PM.g);let pmAt='';
// ===== tài khoản =====
async function api(p,u,pw){try{const r=await fetch('/api/'+p,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({u,p:pw})});return{ok:r.ok,d:await r.json()}}catch(e){return{ok:false,d:{e:'Không kết nối được server'}}}}
async function doAuth(kind){const u=$('un').value.trim(),pw=$('pw').value;$('err').textContent='';const r=await api(kind,u,pw);if(!r.ok){$('err').textContent=r.d.e||'Lỗi';return}localStorage.setItem('dc_tok',r.d.tok);connect(r.d.tok)}
$('bLogin').onclick=()=>doAuth('login');$('bReg').onclick=()=>doAuth('register');$('pw').onkeydown=e=>{if(e.key==='Enter')doAuth('login')};
const sendj=o=>ws&&ws.readyState===1&&ws.send(JSON.stringify(o));
function connect(tok){ws=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host);ws.onopen=()=>sendj({t:'auth',tok});
 ws.onmessage=ev=>{const m=JSON.parse(ev.data);
  if(m.t==='init'){myId=m.id;$('login').style.display='none';$('hud').style.display='block';inGame=true;buildSlots()}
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
function fogT(){const z=Z[cur];fogC.setHex(z.fog);sun.color.setHex(z.acc);$('zn').textContent=z.n.replace(' (PvP)','');$('pvp').style.display=z.pvp?'block':'none';if(lastZ!==cur){lastZ=cur;toast(z.n,2)}}
function tag(map,id,html){let o=map.get(id);return o}
function snap(m){
 me=m.me;dead=me.dead;
 $('hpf').style.width=me.hp/me.max*100+'%';$('enf').style.width=me.en+'%';$('xpf').style.width=me.xp/me.nd*100+'%';
 $('info').innerHTML=`<b>${inv?inv.name:''}</b> Cấp ${me.lv} | HP ${me.hp}/${me.max}<br>Xu: ${me.xu} | Truy nã: ${me.b}`+(inv&&inv.q?`<br>Nhiệm vụ: ${MOBS[inv.q.mob].n} ${inv.q.got}/${inv.q.need}`:'')+`<br>Nhấn I: kho đồ, Enter: chat`;
 const seen=new Set();
 for(const [id,name,x,z,ry,hp,max,at,lv,dd,bf] of m.p){if(id===myId)continue;seen.add(id);let o=PE.get(id);
  if(!o||o.at!==at){if(o){sc.remove(o.m.g);o.tag.remove()}const t=TECH.find(q=>q.id===at),c=t?t.col:0x8ff1ff,mm=mkChar(c,coatOf(c)),tg=document.createElement('div');tg.className='tag';document.body.appendChild(tg);mm.g.position.set(x,0,z);sc.add(mm.g);o={m:mm,tag:tg,at,x,z,ry};PE.set(id,o)}
  o.x=x;o.z=z;o.ry=ry;o.m.g.visible=!dd;o.tag.innerHTML=`${name} (Cấp ${lv})<i><b style="width:${hp/max*100}%"></b></i>`;o.tag.dataset.on=dd?0:1}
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
 if(e.y==='dmg'){MPOP(e.x,3,e.z,e.v,e.c===1?'#ff5a6a':e.c===2?'#3fe8a0':'#fff');if(e.c===1&&Math.hypot(e.x-px,e.z-pz)<1)shake=1;return}
 if(e.y==='die'){ring(e.x,e.z,4,0xffffff,.4);return}
 const M=new T.MeshBasicMaterial({color:e.c||0x8ff1ff,transparent:true,opacity:.8,side:T.DoubleSide,blending:T.AdditiveBlending,depthWrite:false});let m;
 if(e.y==='arc'){m=new T.Mesh(new T.RingGeometry(1,e.r,24,1,-1.2,2.4),M);m.rotation.x=-Math.PI/2;const g=new T.Group();g.add(m);g.position.set(e.x,1.3,e.z);g.rotation.y=Math.atan2(-Math.cos(e.a),Math.sin(e.a));sc.add(g);FX.push({m:g,M,t:0,l:.3,g:0});return}
 if(e.y==='line'||e.y==='fan'||e.y==='dash'){const as=e.y==='fan'?[-.35,0,.35]:[0];for(const o of as){const L=e.r,b=new T.Mesh(new T.BoxGeometry(.7,.4,L),M),g=new T.Group();b.position.z=L/2;g.add(b);g.position.set(e.x,1.5,e.z);g.rotation.y=e.a+o;sc.add(g);FX.push({m:g,M,t:0,l:.3,g:0})}return}
 ring(e.x,e.z,e.y==='nova'?e.r:4,e.c||0x8ff1ff,.5);if(e.y==='nova')shake=Math.max(shake,.6)}
function ring(x,z,r,c,l){const M=new T.MeshBasicMaterial({color:c,transparent:true,opacity:.9,side:T.DoubleSide,blending:T.AdditiveBlending,depthWrite:false}),m=new T.Mesh(new T.RingGeometry(.9,1,40),M);m.rotation.x=-Math.PI/2;m.position.set(x,.3,z);sc.add(m);FX.push({m,M,t:0,l,r,g:1})}
// ===== kỹ năng, bảng điều khiển =====
function skDef(k){if(k==='J')return'basic';if(!inv)return null;let i='ZXCVF'.indexOf(k);if(i>=0){const t=TECH.find(x=>x.id===inv.at);return t?t.sk[i]:null}i='BNM'.indexOf(k);const w=WPN.find(x=>x.id===inv.aw);return w?w.sk[i]:null}
function buildSlots(){$('sk').innerHTML=SK9.map(k=>{const d=skDef(k);return`<div class="s" id="k${k}">${k}<u></u><b>${d?SKT[d].n:'-'}</b></div>`}).join('')}
function target(){let b=null,bd=30;for(const o of ME.values()){const d=Math.hypot(o.x-px,o.z-pz);if(d<bd){bd=d;b=o}}if(Z[cur].pvp)for(const o of PE.values()){if(o.tag.dataset.on==='0')continue;const d=Math.hypot(o.x-px,o.z-pz);if(d<bd){bd=d;b=o}}return b}
function press(k){const d=skDef(k);if(!d||dead||!me)return;const t=performance.now();if((cd[k]||0)>t)return;if(me.en<SKT[d].en){toast('Thiếu linh khí',.8);return}
 cd[k]=t+SKT[d].cd*1000;cdm[k]=SKT[d].cd*1000;const tg=target();if(tg)pry=Math.atan2(tg.x-px,tg.z-pz);atkT=.3;sendj({t:'sk',k,a:pry})}
function interact(){if(dead)return;for(const p of PADS)if(p.from===cur&&Math.hypot(p.x-px,p.z-pz)<6)return sendj({t:'tp',z:p.to});const n=NPCS.find(q=>q.k===cur);if(n&&Math.hypot(n.x-px,n.z-pz)<9)sendj({t:'q'})}
function panel(){
 const s=inv,tabs=[['t','Thuật thức'],['w','Ấn Khí'],['l','Xếp hạng']].concat(s.role==='admin'?[['a','Admin']]:[]);let h=`<h2>Kho đồ</h2><div class="g">${tabs.map(t=>`<button data-tab="${t[0]}" class="${tabSel===t[0]?'on':''}">${t[1]}</button>`).join('')}</div>`;
 if(tabSel==='t')h+=`<p>Xu: <b>${s.xu}</b>. Quay ngẫu nhiên tốn ${ROLL} Xu. Tỉ lệ: Phàm 55%, Hiếm 30%, Sử Thi 12%, Huyền Thoại 3%. Quái cũng có thể rơi thuật thức.</p><div class="g"><button data-roll="1">Quay thuật thức (${ROLL})</button></div><div class="g">${TECH.map(t=>s.tech[t.id]!==undefined?`<button data-at="${t.id}" class="${s.at===t.id?'on':''}"><span class="R-${t.r}">${t.n}</span> x${s.tech[t.id]}</button>`:`<span class="R-${t.r}" style="opacity:.4">? ${RAR[t.r][0]}</span>`).join(' ')}</div><p>Thuật thức cho kỹ năng Z X C V F.</p>`;
 else if(tabSel==='w')h+=`<p>Xu: <b>${s.xu}</b>. Ấn Khí cho kỹ năng B N M và tăng sát thương.</p><div class="g">${WPN.map(w=>s.wp[w.id]?`<button data-aw="${w.id}" class="${s.aw===w.id?'on':''}">${w.n} (x${w.mult})</button>`:`<button data-buy="${w.id}">Mua ${w.n}: ${w.price} Xu</button>`).join('')}</div>`;
 else if(tabSel==='l'){h+='<div id="lbx">Đang tải...</div>';sendj({t:'lb'})}
 else h+=`<div class="g"><select id="ac"><option value="ann">Thông báo toàn server</option><option value="xu">Tặng Xu</option><option value="lv">Đặt cấp</option><option value="tech">Tặng thuật thức (t1..t13)</option><option value="kick">Đuổi</option><option value="ban">Khóa tài khoản</option><option value="unban">Mở khóa</option><option value="boss">Hồi sinh boss (kn/rg/pt/dt)</option><option value="tp">Dịch chuyển (kn/rg/pt/dt)</option></select><input id="au" placeholder="Tên người chơi"><input id="av" placeholder="Giá trị / nội dung"><button data-adm="1">Thực hiện</button></div>`;
 h+='<p><button data-close="1">Đóng (I)</button></p>';$('pbox').innerHTML=h}
$('pbox').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.close)togglePanel();else if(d.tab){tabSel=d.tab;panel()}else if(d.roll)sendj({t:'roll'});else if(d.at)sendj({t:'eq',at:d.at});else if(d.aw)sendj({t:'eq',aw:d.aw});else if(d.buy)sendj({t:'buy',w:d.buy});
 else if(d.adm)sendj({t:'adm',c:$('ac').value,u:$('au').value,v:$('av').value})};
function togglePanel(){const p=$('panel');if(p.style.display==='flex'){p.style.display='none';return}if(!inv)return;document.exitPointerLock&&document.exitPointerLock();p.style.display='flex';panel()}
// ===== điều khiển =====
const ci=$('ci');
addEventListener('keydown',e=>{
 if(e.target.tagName==='INPUT'){if(e.target===ci&&e.key==='Enter'){const t=ci.value.trim();if(t)sendj({t:'chat',m:t});ci.value='';ci.style.display='none';ci.blur()}return}
 if(!inGame)return;if(['Space','ArrowUp','ArrowDown'].includes(e.code))e.preventDefault();if(e.repeat)return;keys[e.code]=true;
 if(e.code==='KeyI'||(e.code==='Escape'&&$('panel').style.display==='flex'))return togglePanel();
 if($('panel').style.display==='flex')return;
 if(e.code==='Enter'){ci.style.display='block';ci.focus();return}
 if(e.code==='KeyE')return interact();
 if(e.code==='Space'||e.code==='ShiftLeft'){if(dashT<=0&&!dead){const m=Math.hypot(dvx,dvz);let ix=(keys.KeyD?1:0)-(keys.KeyA?1:0),iz=(keys.KeyS?1:0)-(keys.KeyW?1:0);let dx=-Math.sin(cy)*-iz+Math.cos(cy)*ix,dz=-Math.cos(cy)*-iz-Math.sin(cy)*ix;const l=Math.hypot(dx,dz);if(l<.1){dx=Math.sin(pry);dz=Math.cos(pry)}else{dx/=l;dz/=l}dvx=dx;dvz=dz;dashT=.18;cd.D=performance.now()+1200}return}
 const k=e.code.startsWith('Key')?e.code[3]:'';if(SK9.includes(k))press(k)});
addEventListener('keyup',e=>keys[e.code]=false);
addEventListener('mousedown',e=>{if(!inGame||$('panel').style.display==='flex')return;if(!document.pointerLockElement)try{R.domElement.requestPointerLock()}catch(x){}else if(e.button===0)press('J')});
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
  const tc=TECH.find(x=>x.id===inv.at),c=tc?tc.col:0x5de6ff;PM.g.visible=!dead;PM.g.position.set(px,dashT>0?.3:0,pz);PM.g.rotation.y=pry;
  PM.pv.rotation.y=atkT>0?-1.2+2.4*(1-atkT/.3):-.4;PM.pv.rotation.x=atkT>0?0:.4;atkT-=dt;PM.cape.rotation.x=.15+Math.sin(tm*4)*.06;
  const key=(inv.at||'')+inv.aw;if(pmAt!==key){pmAt=key;sc.remove(PM.g);const n=mkChar(c,coatOf(c));PM.g=n.g;PM.pv=n.pv;PM.cape=n.cape;sc.add(n.g)}
  for(const k of SK9){const e=$('k'+k);if(e){const f=Math.max(0,((cd[k]||0)-now)/(cdm[k]||1));e.firstElementChild.style.height=Math.min(1,f)*100+'%'}}
  let hint='';for(const p of PADS)if(p.from===cur&&Math.hypot(p.x-px,p.z-pz)<6)hint=`E: đến ${Z[p.to].n} (Cấp ${Z[p.to].lv})`;const n=NPCS.find(q=>q.k===cur);if(!hint&&n&&Math.hypot(n.x-px,n.z-pz)<9)hint='E: nhận nhiệm vụ';if(dead)hint='Bạn đã gục ngã, hồi sinh tại Đảo Khởi Nguyên...';$('hint').textContent=hint;
 }else{cy=tm*.12;px=0;pz=0;PM.g.visible=false}
 for(const o of PE.values()){const g=o.m.g;g.position.x+=(o.x-g.position.x)*.3;g.position.z+=(o.z-g.position.z)*.3;g.rotation.y=o.ry}
 for(const o of ME.values()){const g=o.m.g;g.position.x+=(o.x-g.position.x)*.3;g.position.z+=(o.z-g.position.z)*.3;g.position.y=1.5*o.m.s+Math.sin(tm*3+g.id)*.25;g.rotation.y=o.ry||0;o.m.b.material.emissive.setHex(o.st===2?0xaa1030:(o.boss?0x990022:MOBS[o.ty].col))}
 for(const f of FX){f.t+=dt;if(f.g)f.m.scale.setScalar(.5+f.r*f.t/f.l);f.M.opacity=Math.max(0,.85*(1-f.t/f.l));if(f.t>=f.l)sc.remove(f.m)}
 for(let i=FX.length-1;i>=0;i--)if(FX[i].t>=FX[i].l)FX.splice(i,1);
 const pa=pg.attributes.position.array;for(let i=0;i<PN;i++){pa[i*3+1]+=dt*.8;if(pa[i*3+1]>30)pa[i*3+1]=0}pg.attributes.position.needsUpdate=true;
 sc.fog.color.lerp(fogC,.03);sc.background.lerp(fogC,.03);shake=Math.max(0,shake-dt*3);
 const D=inGame?11:30,H=inGame?6.5:12,cx=px+(Math.random()-.5)*shake*.5;cam.position.set(cx+Math.sin(cy)*D,H,pz+Math.cos(cy)*D);cam.lookAt(px,inGame?2:0,pz);
 for(const o of [...PE.values(),...ME.values()]){const g=o.m.g;V.set(g.position.x,(o.boss?9:4.2),g.position.z).project(cam);const vis=V.z<1&&o.tag.dataset.on!=='0'&&Math.hypot(g.position.x-px,g.position.z-pz)<60&&inGame;o.tag.style.display=vis?'block':'none';if(vis){o.tag.style.left=(V.x*.5+.5)*innerWidth+'px';o.tag.style.top=(-V.y*.5+.5)*innerHeight+'px'}}
 R.render(sc,cam)})(performance.now());
