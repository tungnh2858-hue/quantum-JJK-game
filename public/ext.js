// Mở rộng Dạ Chú: 8 kỹ năng, nhân vật, Ấn Khí, gacha, cấp độ, boss, online
(()=>{
const {CH,WP,base,pull,credit,need}=SH,KEYS=['KeyZ','KeyX','KeyC','KeyV','KeyF','KeyB','KeyN','KeyM'],LB='ZXCVFBNM';
const SK=[['Trảm',3,26],['Ấn',4,28],['Tam Ấn',6,16],['Phá Vực',8,30],['Độn Chém',5,34],['Hồi Khí',14,0],['Cuồng Khí',18,0],['Tuyệt Ấn',25,90]];
let G=base(),net=null,myId=0,CUR=CH[0],WPN=WP[0],cds=Array(8).fill(0),cdm=Array(8).fill(1),pend={k:0,b:0},xb=[],fxs=[],others=new Map(),online=0,lastLv=1,tries=0,opened=false;
try{G=Object.assign(base(),JSON.parse(localStorage.getItem('dachu_save')))}catch(e){}
const tok=(()=>{try{let t=localStorage.getItem('dachu_tok');if(!t){t=Math.random().toString(36).slice(2)+Date.now().toString(36);localStorage.setItem('dachu_tok',t)}return t}catch(e){return 'x'+Math.random().toString(36).slice(2)}})();
const saveL=()=>{if(!net)try{localStorage.setItem('dachu_save',JSON.stringify(G))}catch(e){}};
const rgb=h=>[h>>16&255,h>>8&255,h&255].join(','),send=o=>{if(net&&net.readyState===1)net.send(JSON.stringify(o))};
// ---- tô màu mô hình theo nhân vật / Ấn Khí
function tint(m,col,coat,blade){
 m.g.traverse(o=>{if(o.userData.c===undefined&&o.material&&o.material.color&&!o.isSprite)o.userData.c=o.material.color.getHex()});
 const sp=[];
 m.g.traverse(o=>{
  if(o.userData.c===0x17122f)o.material.color.setHex(coat);
  if(o.userData.c===0x8ff1ff)o.material.color.setHex(blade);
  if(o.isSprite)sp.push(o);
 });
 sp.forEach(s=>{const n=glow(rgb(col),s.scale.x,s.material.opacity);n.position.copy(s.position);s.parent.add(n);s.parent.remove(s)});
}
function eqp(){CUR=CH.find(c=>c.id===G.act)||CH[0];WPN=WP.find(w=>w.id===G.aw)||WP[0];tint(PM,CUR.col,CUR.coat,WPN.col)}
const mul=()=>CUR.atk*(1+.05*(G.ch[CUR.id]||0))*WPN.atk*(1+.05*((G.wp[WPN.id]||1)-1))*(1+.03*(G.lv-1))*(P&&P.buffT>0?1.5:1);
// ---- giao diện thêm vào
const st=document.createElement('style');st.textContent=`
[data-s=gacha] #gacha{display:block}#gacha{max-width:min(94vw,640px)}#gacha .gb{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:8px 0}
#gacha button{min-width:0;margin:0;padding:8px 12px;font-size:14px}#gacha button.on{background:var(--cy);color:var(--ink)}#gacha small{color:#a9a3cf}
.R-N{color:#a9a3cf}.R-R{color:#6ea8ff}.R-SR{color:#c28bff}.R-SSR{color:#ffd76a}
#acc{position:absolute;left:20px;top:54px;font-size:13px;font-weight:500}#chat{position:absolute;left:20px;top:82px;width:300px;font-size:13px;line-height:1.4;text-shadow:0 0 4px #000}
#ci{position:absolute;left:20px;bottom:20px;width:260px;display:none;pointer-events:auto;background:rgba(7,4,15,.85);color:var(--bone);border:1px solid var(--cy);padding:6px;font:inherit}
.tag{position:fixed;transform:translate(-50%,-100%);font-size:12px;font-weight:800;text-shadow:0 0 4px #000;pointer-events:none;color:var(--bone)}
#nm{display:block;margin:0 auto 10px;width:240px;padding:10px;text-align:center;background:rgba(7,4,15,.7);color:var(--bone);border:1px solid var(--vi);font:inherit}
#lbx{margin-top:14px;font-size:13px;color:#c9c3e8;line-height:1.5}#sk2{position:absolute;bottom:100px;left:50%;transform:translateX(-50%);display:flex;gap:8px}
#sk2 .s{width:46px;height:46px;line-height:46px;font-size:15px}#sk2 .s b{bottom:-15px;font-size:9px}`;
document.head.appendChild(st);
const hud=$('hud'),sk2=document.createElement('div');sk2.id='sk2';
sk2.innerHTML=SK.map((s,i)=>`<div class="s" id="z${i}">${LB[i]}<u></u><b>${s[0]}</b></div>`).join('');hud.appendChild(sk2);
hud.insertAdjacentHTML('beforeend','<div id="acc"></div><div id="chat"></div><input id="ci" maxlength="120" placeholder="Nhắn tin, Enter để gửi">');
$('bPlay').insertAdjacentHTML('beforebegin','<input id="nm" maxlength="14" placeholder="Tên ấn sư" aria-label="Tên ấn sư">');
$('bPlay').insertAdjacentHTML('afterend','<button id="bGa">Kho và Triệu hồi</button><div id="lbx"></div><div id="onl" style="font-size:12px;color:#a9a3cf"></div>');
const gd=document.createElement('div');gd.className='card';gd.id='gacha';$('ov').appendChild(gd);
$('nm').value=G.name||'';
// ---- kỹ năng
function ring(x,z,r,col,life){const m=new T.Mesh(new T.RingGeometry(.9,1,40),new T.MeshBasicMaterial({color:col,transparent:true,opacity:.9,side:T.DoubleSide,blending:T.AdditiveBlending,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(x,.3,z);sc.add(m);fxs.push({m,t:0,life,r})}
function proj(d,off){const a=Math.atan2(P.fx,P.fz)+off,m=new T.Mesh(new T.SphereGeometry(.5,10,8),new T.MeshBasicMaterial({color:CUR.col}));m.add(glow(rgb(CUR.col),4,.9));m.position.set(P.x,1.6,P.z);sc.add(m);xb.push({m,x:P.x,z:P.z,vx:Math.sin(a)*32,vz:Math.cos(a)*32,t:1.3,d})}
function arcHit(r,arc,d,kb){for(const e of EN.slice()){if(e.dead)continue;const dx=e.x-P.x,dz=e.z-P.z,k=Math.hypot(dx,dz)||1;if(k<r+e.c.s&&(dx*P.fx+dz*P.fz)/k>Math.cos(arc/2))hurtE(e,d+P.lvl,dx/k,dz/k,kb,6)}}
function aoe(r,d,kb){for(const e of EN.slice()){if(e.dead)continue;const dx=e.x-P.x,dz=e.z-P.z,k=Math.hypot(dx,dz)||1;if(k<r+e.c.s)hurtE(e,d+P.lvl,dx/k,dz/k,kb,5)}}
function cast(i){
 if(S.mode!=='play'||!P||P.st==='dead'||cds[i]>0)return;
 if(i===7&&P.en<60){pop(P.x,3,P.z,'Cần 60 linh khí','');return}
 cdm[i]=cds[i]=SK[i][1]*(1-WPN.cdr);const n=nearest(30);if(n)aimAt(n);
 const d=SK[i][2],c=CUR.col;pop(P.x,3.4,P.z,CUR.el+' '+SK[i][0],'c');sfx(300+i*60,.25,'sawtooth',.06);
 if(i===0){arcHit(5.8,2.8,d,20);ring(P.x+P.fx*2.5,P.z+P.fz*2.5,5,c,.3)}
 else if(i===1)proj(d,0);
 else if(i===2)[-.4,0,.4].forEach(o=>proj(d,o));
 else if(i===3){aoe(9,d,22);ring(P.x,P.z,9,c,.4)}
 else if(i===4){
  for(let s=1;s<=6;s++){const x=P.x+P.fx*1.6*s,z=P.z+P.fz*1.6*s;for(const e of EN)if(!e.dead&&!e._h&&Math.hypot(e.x-x,e.z-z)<2.6+e.c.s){e._h=1;hurtE(e,d+P.lvl,P.fx,P.fz,14,6)}}
  EN.forEach(e=>e._h=0);let nx=P.x+P.fx*9.6,nz=P.z+P.fz*9.6;const r=Math.hypot(nx,nz);if(r>42){nx*=42/r;nz*=42/r}
  P.x=nx;P.z=nz;P.inv=Math.max(P.inv,.4);ring(P.x,P.z,3,c,.3);
 }
 else if(i===5){const h=Math.round(P.max*.3);P.hp=Math.min(P.max,P.hp+h);pop(P.x,2.5,P.z,'+'+h,'c');ring(P.x,P.z,4,0x3fe8a0,.6)}
 else if(i===6){P.buffT=7;ring(P.x,P.z,5,0xff3a5a,.6)}
 else{P.en-=60;P.inv=Math.max(P.inv,.9);shake=1.2;stop=.1;aoe(18,d,34);ring(P.x,P.z,18,c,.7);ring(P.x,P.z,12,0xffffff,.5)}
}
// ---- móc vào vòng lặp game gốc
const _u=update;update=function(dt,tm){
 for(let i=0;i<8;i++)cds[i]=Math.max(0,cds[i]-dt);if(P.buffT>0)P.buffT-=dt;
 _u(dt,tm);
 for(const b of xb){b.t-=dt;b.x+=b.vx*dt;b.z+=b.vz*dt;b.m.position.x=b.x;b.m.position.z=b.z;
  for(const e of EN){if(!b.dead&&!e.dead&&Math.hypot(e.x-b.x,e.z-b.z)<e.c.s+.9){b.dead=1;const k=Math.hypot(b.vx,b.vz);hurtE(e,b.d+P.lvl,b.vx/k,b.vz/k,10,5)}}
  if(b.t<=0)b.dead=1;if(b.dead)sc.remove(b.m)}
 xb=xb.filter(b=>!b.dead);
 for(const f of fxs){f.t+=dt;f.m.scale.setScalar(.5+f.r*f.t/f.life);f.m.material.opacity=Math.max(0,.9*(1-f.t/f.life));if(f.t>=f.life)sc.remove(f.m)}
 fxs=fxs.filter(f=>f.t<f.life);
};
const _h=hurtE;hurtE=function(e,a,nx,nz,kb,en){
 const dmgv=Math.round(a*mul()),r=_h(e,dmgv,nx,nz,kb,en);
 if(WPN.ls&&P.st!=='dead')P.hp=Math.min(P.max,P.hp+dmgv*WPN.ls*.5);
 if(e.dead&&!e._c){e._c=1;if(net){pend.k++;if(e.boss)pend.b++}else{credit(G,1,e.boss?1:0);saveL()}if(e.boss)pop(e.x,3,e.z,'+60 Ngọc','c')}
 return r;
};
const _sw=spawnWave;spawnWave=function(){
 _sw();
 if(P.wave%5===0&&EN.length){const e=EN[EN.length-1];e.boss=1;e.max*=9;e.hp=e.max;e.atk*=1.5;e.g.scale.multiplyScalar(1.9);e.c=Object.assign({},e.c,{s:e.c.s*1.9,rg:e.c.rg*1.6});e.base=0x990022;banner('Boss: Đại Oán')}
};
const _s=start;start=function(){
 _s();xb.forEach(b=>sc.remove(b.m));fxs.forEach(f=>sc.remove(f.m));xb=[];fxs=[];cds.fill(0);
 eqp();P.max=Math.round(CF.hp*CUR.hp*(1+.03*(G.lv-1)));P.hp=P.max;CF.sp=11*CUR.sp;P.buffT=0;
};
const _o=over;over=function(){send({t:'score',w:P.wave,s:P.score});flush();if(P.wave>(G.best||0)){G.best=P.wave;saveL()}_o()};
$('bPlay').onclick=start;$('bAgain').onclick=start;
// ---- gacha UI
const nm=(k,id)=>(k==='c'?CH:WP).find(x=>x.id===id).n;
function gui(msg){
 const own=(arr,tb,k)=>arr.map(x=>{const o=tb[x.id]!==undefined,on=(k==='c'?G.act:G.aw)===x.id;
  return o?`<button class="${on?'on':''}" data-e="${k}:${x.id}"><span class="R-${x.r}">${x.n}</span>${k==='c'?' ★'+tb[x.id]:' ×'+tb[x.id]}</button>`:`<small>? ${x.r}</small>`}).join(' ');
 gd.innerHTML=`<h2>Triệu hồi</h2><p>Ngọc: <b>${G.gems}</b>. Bảo hiểm SSR sau ${Math.max(0,50-G.pity)} lượt. Tỉ lệ: N 60%, R 28%, SR 9,5%, SSR 2,5%.</p>
 <div class="gb"><button data-p="c1">Ấn sư ×1 (100)</button><button data-p="c10">Ấn sư ×10 (900)</button><button data-p="w1">Ấn Khí ×1 (80)</button><button data-p="w10">Ấn Khí ×10 (720)</button></div>
 <p id="gres">${msg||'Trùng nhân vật: tăng sao (+5% sức mạnh mỗi sao). Trùng Ấn Khí: tăng cấp.'}</p>
 <p><b>Ấn sư</b></p><div class="gb">${own(CH,G.ch,'c')}</div><p><b>Ấn Khí</b></p><div class="gb">${own(WP,G.wp,'w')}</div>
 <button data-b="1">Quay lại</button>`;
}
function showRes(res){gui(res.map(r=>`<span class="R-${r.rar}">${nm(r.k,r.id)} [${r.rar}]${r.dup?' trùng':' mới'}</span>`).join(', '))}
gd.onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.b){$('ov').dataset.s='menu';return}
 if(b.dataset.p){const bn=b.dataset.p[0],n=+b.dataset.p.slice(1);
  if(net)send({t:'pull',bn,n});else{const r=pull(G,bn,n);if(r){saveL();showRes(r)}else gui('Không đủ Ngọc.')}return}
 if(b.dataset.e){const [k,id]=b.dataset.e.split(':');if(k==='c')G.act=id;else G.aw=id;eqp();saveL();send({t:'eq',ch:k==='c'?id:null,wp:k==='w'?id:null});gui()}
};
$('bGa').onclick=()=>{gui();$('ov').dataset.s='gacha'};
$('nm').onchange=e=>{G.name=e.target.value.slice(0,14);saveL();send({t:'name',n:G.name})};
// ---- bàn phím, chat
const ci=$('ci');
addEventListener('keydown',e=>{
 if(e.target.tagName==='INPUT'){
  e.stopPropagation();
  if(e.target===ci&&e.code==='Enter'){const t=ci.value.trim();if(t){if(net)send({t:'chat',m:t});else addChat(G.name||'Bạn',t)}ci.value='';ci.style.display='none';ci.blur()}
  return;
 }
 if(S.mode==='play'&&e.code==='Enter'){e.preventDefault();e.stopPropagation();ci.style.display='block';ci.focus();return}
 const i=KEYS.indexOf(e.code);if(i>=0&&!e.repeat)cast(i);
},true);
function addChat(n,t){const d=document.createElement('div');d.textContent=n+': '+t;$('chat').appendChild(d);while($('chat').children.length>6)$('chat').firstChild.remove();setTimeout(()=>d.remove(),15000)}
// ---- mạng
function flush(){if(!pend.k&&!pend.b)return;send({t:'earn',k:pend.k,b:pend.b});pend={k:0,b:0}}
function connect(){
 let w;try{w=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host)}catch(e){return}
 w.onopen=()=>{opened=true;net=w;send({t:'hi',tok,name:$('nm').value})};
 w.onmessage=ev=>{let m;try{m=JSON.parse(ev.data)}catch(e){return}
  if(m.t==='me'){myId=m.id;G=Object.assign(base(),m.save);$('nm').value=G.name;eqp()}
  else if(m.t==='save'||m.t==='pulled'){G=Object.assign(base(),m.save);eqp();if(m.t==='pulled'){showRes(m.res)}}
  else if(m.t==='err')gui(m.m);
  else if(m.t==='chat')addChat(m.n,m.m);
  else if(m.t==='lb')$('lbx').innerHTML='<b>Bảng xếp hạng (đợt cao nhất)</b><br>'+(m.l.length?m.l.map((r,i)=>`${i+1}. ${r[0].replace(/[<>&]/g,'')}: đợt ${r[1]}`).join('<br>'):'Chưa có ai.');
  else if(m.t==='ps')syncOthers(m);
 };
 w.onclose=()=>{net=null;online=0;for(const o of others.values()){sc.remove(o.m.g);o.tag.remove()}others.clear();if(opened||++tries<3)setTimeout(connect,4000)};
}
function syncOthers(m){
 online=m.n;const seen=new Set();
 for(const [id,name,x,z,ry,ch,lv] of m.p){
  if(id===myId)continue;seen.add(id);let o=others.get(id);
  if(!o){const mm=mkPlayer(),c=CH.find(q=>q.id===ch)||CH[0],tag=document.createElement('div');tag.className='tag';document.body.appendChild(tag);
   tint(mm,c.col,c.coat,c.col);mm.g.position.set(x,0,z);sc.add(mm.g);o={m:mm,tag,ch,x,z,ry,tx:x,tz:z};others.set(id,o)}
  o.tx=x;o.tz=z;o.ry=ry;o.tag.textContent=`${name} (Cấp ${lv})`;
  if(o.ch!==ch){o.ch=ch;const c=CH.find(q=>q.id===ch)||CH[0];tint(o.m,c.col,c.coat,c.col)}
 }
 for(const [id,o] of others)if(!seen.has(id)){sc.remove(o.m.g);o.tag.remove();others.delete(id)}
}
setInterval(()=>{if(net&&P&&S.mode==='play')send({t:'st',x:P.x,z:P.z,ry:Math.atan2(P.fx,P.fz)})},100);
setInterval(flush,3000);setInterval(()=>send({t:'lb'}),15000);
// ---- HUD mỗi khung hình
const vv=new T.Vector3();
(function hudLoop(){
 requestAnimationFrame(hudLoop);
 for(let i=0;i<8;i++){const e=$('z'+i);e.firstElementChild.style.height=Math.min(1,cds[i]/cdm[i])*100+'%';e.classList.toggle('rdy',cds[i]<=0&&(i<7||(P&&P.en>=60)))}
 $('acc').textContent=`${CUR.n} | Cấp ${G.lv} (${G.xp}/${need(G.lv)}) | Ngọc ${G.gems}`+(P&&P.buffT>0?' | Cuồng khí':'');
 $('onl').textContent=net?`Trực tuyến: ${online} người chơi`:'Ngoại tuyến: tiến trình lưu trên máy này';
 if(G.lv>lastLv&&P&&S.mode==='play')pop(P.x,4,P.z,'Cấp '+G.lv+'!','c');lastLv=G.lv;
 for(const o of others.values()){
  const g=o.m.g;g.position.x+=(o.tx-g.position.x)*.25;g.position.z+=(o.tz-g.position.z)*.25;g.rotation.y=o.ry;
  vv.set(g.position.x,3.7,g.position.z).project(cam);const vis=vv.z<1&&S.mode!=='menu';
  o.tag.style.display=vis?'block':'none';if(vis){o.tag.style.left=(vv.x*.5+.5)*innerWidth+'px';o.tag.style.top=(-vv.y*.5+.5)*innerHeight+'px'}
 }
})();
eqp();connect();
})();
