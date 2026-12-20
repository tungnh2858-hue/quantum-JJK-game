const express=require('express'),http=require('http'),path=require('path'),fs=require('fs'),crypto=require('crypto'),{WebSocketServer}=require('ws'),SH=require('./public/shared.js');
const {Z,MOBS,SKT,TECH,WPN,ROLL,need,base,hpMax,pad,npc,rollTech}=SH;
const app=express();app.use(express.json({limit:'2kb'}));app.use(express.static(path.join(__dirname,'public')));app.get('/health',(q,r)=>r.send('ok'));
// ===== Dữ liệu tài khoản =====
const FILE=process.env.DATA_FILE||path.join(__dirname,'data.json');
let DB={users:{},sess:{}};try{DB=Object.assign(DB,JSON.parse(fs.readFileSync(FILE,'utf8')))}catch(e){}
let dirty=false;const flush=()=>{if(dirty){dirty=false;try{fs.mkdirSync(path.dirname(FILE),{recursive:true})}catch(e){}fs.writeFile(FILE,JSON.stringify(DB),()=>{})}};setInterval(flush,5000);
const hash=(pw,salt)=>crypto.scryptSync(pw,salt,32).toString('hex');
function mkUser(name,pw,role){const salt=crypto.randomBytes(8).toString('hex');DB.users[name.toLowerCase()]={name,salt,h:hash(pw,salt),role,ban:0,s:{lv:1,xp:0,xu:1000,bounty:0,tech:{},wp:{w1:1},at:null,aw:'w1',q:null}};dirty=true}
const AU=(process.env.ADMIN_USER||'admin').toLowerCase();
if(!DB.users[AU]){const pw=process.env.ADMIN_PASS||crypto.randomBytes(5).toString('hex');mkUser(AU,pw,'admin');console.log(`[ADMIN] tài khoản: ${AU} / mật khẩu: ${pw}`)}
const rl=new Map();const limited=ip=>{const t=Date.now(),r=rl.get(ip)||{n:0,t};if(t-r.t>60000){r.n=0;r.t=t}r.n++;rl.set(ip,r);return r.n>12};
const mkTok=u=>{const t=crypto.randomBytes(16).toString('hex');DB.sess[t]=u;dirty=true;return t};
app.post('/api/register',(q,r)=>{
 if(limited(q.ip))return r.status(429).json({e:'Thử lại sau ít phút'});
 const{u,p}=q.body||{};if(!/^[A-Za-z0-9_]{3,16}$/.test(u||''))return r.status(400).json({e:'Tên 3-16 ký tự chữ, số hoặc _'});
 if(typeof p!=='string'||p.length<6||p.length>64)return r.status(400).json({e:'Mật khẩu 6-64 ký tự'});
 if(DB.users[u.toLowerCase()])return r.status(409).json({e:'Tên đã tồn tại'});
 mkUser(u,p,'player');r.json({tok:mkTok(u.toLowerCase())});
});
app.post('/api/login',(q,r)=>{
 if(limited(q.ip))return r.status(429).json({e:'Thử lại sau ít phút'});
 const{u,p}=q.body||{},a=DB.users[String(u||'').toLowerCase()];
 if(!a||typeof p!=='string'||hash(p,a.salt)!==a.h)return r.status(401).json({e:'Sai tên hoặc mật khẩu'});
 if(a.ban)return r.status(403).json({e:'Tài khoản đã bị khóa'});r.json({tok:mkTok(u.toLowerCase())});
});
// ===== Thế giới =====
const PL=new Map(),R=Math.random,dist=(a,b,c,d)=>Math.hypot(a-c,b-d),num=(v,m=1e4)=>Math.max(-m,Math.min(m,+v||0));
let nid=1,EV=[],MB=[];
const send=(p,o)=>p.ws.readyState===1&&p.ws.send(JSON.stringify(o));
function setStats(m){const zn=Z[m.zk];
 if(m.boss){m.max=zn.boss.hp;m.atk=zn.boss.atk;m.sp=5;m.s=2.4;m.xp=zn.boss.lv*400;m.xu=zn.boss.lv*300}
 else{const b=MOBS[m.ty];m.max=Math.round(b.hp*(1+m.lv*.22));m.atk=b.atk*(1+m.lv*.12);m.sp=b.sp;m.s=b.s;m.xp=Math.round(b.xp*(1+m.lv*.3));m.xu=Math.round(b.xu*(1+m.lv*.2))}
 m.hp=m.max}
function newMob(zk,boss){const zn=Z[zk],a=R()*6.283,d=9+R()*(zn.r-16),ty=zn.mobs[Math.floor(R()*zn.mobs.length)];
 const m={id:nid++,zk,ty:boss?'boss':ty,boss:!!boss,lv:boss?zn.boss.lv:zn.ml[0]+Math.floor(R()*(zn.ml[1]-zn.ml[0]+1)),hx:zn.x+Math.cos(a)*d,hz:zn.z+Math.sin(a)*d,st:0,t:0,tg:0,dead:false,rt:0,kx:0,kz:0,ry:0};
 m.x=m.hx;m.z=m.hz;setStats(m);return m}
for(const k in Z){for(let i=0;i<12;i++)MB.push(newMob(k));MB.push(newMob(k,1))}
function inv(p){const s=p.u.s;send(p,{t:'inv',s:{tech:s.tech,wp:s.wp,at:s.at,aw:s.aw,q:s.q,zone:p.zone,lv:s.lv,xu:s.xu,b:s.bounty,role:p.u.role,name:p.u.name}})}
const msg=(p,m)=>send(p,{t:'msg',m});
function gain(p,xp){const s=p.u.s;s.xp+=xp;let up=0;while(s.xp>=need(s.lv)){s.xp-=need(s.lv);s.lv++;up=1}if(up){p.max=hpMax(s.lv);p.hp=p.max;msg(p,'Lên cấp '+s.lv+'!')}dirty=true}
function grantTech(p,t,free){const s=p.u.s,dup=s.tech[t.id]!==undefined;s.tech[t.id]=(s.tech[t.id]||0)+1;if(dup)s.xu+=Math.round(ROLL*.4);if(!s.at)s.at=t.id;return dup}
function killM(m,p){m.dead=true;m.rt=Date.now()+(m.boss?90000:8000);EV.push({y:'die',x:m.x,z:m.z,zk:m.zk});
 const s=p.u.s;gain(p,m.xp);s.xu+=m.xu;
 if(s.q&&s.q.mob===m.ty&&s.q.zk===m.zk){s.q.got++;if(s.q.got>=s.q.need){const q=Z[s.q.zk].q;gain(p,q.xp);s.xu+=q.xu;msg(p,`Hoàn thành nhiệm vụ! +${q.xp} KN, +${q.xu} Xu`);s.q=null}}
 if(R()<(m.boss?.6:.004)){const t=rollTech(),d=grantTech(p,t);msg(p,`Nhận thuật thức: ${t.n}${d?' (trùng, đổi Xu)':''}!`)}
 inv(p);dirty=true}
function hitM(m,d,p,dx,dz,kb){d=Math.max(1,Math.round(d*(.9+R()*.2)));m.hp-=d;m.tg=p.id;m.kx+=dx*(kb||8);m.kz+=dz*(kb||8);EV.push({y:'dmg',x:m.x,z:m.z,v:d,c:0,zk:m.zk});if(m.hp<=0)killM(m,p)}
function hurtP(p,amt,k){const t=Date.now();if(p.dead||p.inv>t)return;amt=Math.max(1,Math.round(amt*100/(100+p.u.s.lv*4)));p.hp-=amt;EV.push({y:'dmg',x:p.x,z:p.z,v:amt,c:1,zk:p.zone});
 if(p.hp<=0){p.hp=0;p.dead=t+3000;p.u.s.xu=Math.floor(p.u.s.xu*.95);
  if(k&&k.u){const s=k.u.s;s.bounty+=100+p.u.s.lv*5;s.xu+=200+p.u.s.lv*10;msg(k,`Bạn hạ ${p.u.name}! Truy nã +${100+p.u.s.lv*5}`);msg(p,`${k.u.name} đã hạ bạn`);inv(k)}dirty=true}}
function ai(m,dt){
 m.x+=m.kx*dt;m.z+=m.kz*dt;m.kx*=Math.pow(.01,dt);m.kz*=Math.pow(.01,dt);m.t+=dt;
 let tg=PL.get(m.tg);if(tg&&(tg.dead||tg.zone!==m.zk||dist(tg.x,tg.z,m.x,m.z)>(m.boss?45:32))){tg=null;m.tg=0}
 if(!tg){let bd=m.boss?22:14;for(const p of PL.values()){if(p.zone!==m.zk||p.dead)continue;const d=dist(p.x,p.z,m.x,m.z);if(d<bd){bd=d;tg=p;m.tg=p.id}}}
 if(m.st===2){if(m.t>=.6){if(tg&&dist(tg.x,tg.z,m.x,m.z)<m.s*1.4+2.4)hurtP(tg,m.atk,null);m.st=3;m.t=0}return}
 if(m.st===3){if(m.t>.8){m.st=0;m.t=0}return}
 if(tg){const dx=tg.x-m.x,dz=tg.z-m.z,d=Math.hypot(dx,dz)||1;m.ry=Math.atan2(dx,dz);if(d<m.s*1.4+1.8){m.st=2;m.t=0}else{m.x+=dx/d*m.sp*1.2*dt;m.z+=dz/d*m.sp*1.2*dt;m.st=1}}
 else{m.st=0;const dx=m.hx-m.x,dz=m.hz-m.z,d=Math.hypot(dx,dz);if(d>1){m.x+=dx/d*m.sp*dt;m.z+=dz/d*m.sp*dt;m.hp=Math.min(m.max,m.hp+m.max*.2*dt)}}
}
function skillOf(p,k){const s=p.u.s;let i='ZXCVF'.indexOf(k);if(i>=0){const t=TECH.find(x=>x.id===s.at);return t&&{k:t.sk[i],col:t.col}}
 i='BNM'.indexOf(k);if(i>=0){const w=WPN.find(x=>x.id===s.aw);return w&&{k:w.sk[i],col:w.col}}}
function cast(p,k,a){
 const t=Date.now();if(p.dead)return;a=num(a,7);const sk=k==='J'?{k:'basic',col:0x8ff1ff}:skillOf(p,k);if(!sk)return;
 const S=SKT[sk.k];if((p.cd[k]||0)>t||p.en<S.en)return;p.en-=S.en;p.cd[k]=t+S.cd*1000*.9;
 const s=p.u.s,w=WPN.find(x=>x.id===s.aw)||WPN[0],tc=TECH.find(x=>x.id===s.at),D=base(s.lv)*(tc?tc.mult:1)*w.mult*(p.buff>t?1.5:1)*S.m,dx=Math.sin(a),dz=Math.cos(a);
 const tg=[...MB.filter(m=>!m.dead&&m.zk===p.zone),...(Z[p.zone].pvp?[...PL.values()].filter(o=>o!==p&&!o.dead&&o.zone===p.zone):[])];
 const hit=(o,kb)=>o.u?hurtP(o,D,p):hitM(o,D,p,dx,dz,kb);
 const line=(ang,len,wd)=>{const ux=Math.sin(ang),uz=Math.cos(ang);for(const o of tg){if(o.dead)continue;const ex=o.x-p.x,ez=o.z-p.z,q=Math.max(0,Math.min(len,ex*ux+ez*uz));if(Math.hypot(ex-ux*q,ez-uz*q)<wd+(o.s||1))hit(o,10)}};
 const sh=S.sh;
 if(sh==='arc'){for(const o of tg){if(o.dead)continue;const ex=o.x-p.x,ez=o.z-p.z,d=Math.hypot(ex,ez)||1;if(d<S.r+(o.s||1)&&(ex*dx+ez*dz)/d>Math.cos(S.w/2))hit(o,12)}}
 else if(sh==='line')line(a,S.len,S.wd);else if(sh==='fan'){[-.35,0,.35].forEach(o=>line(a+o,S.len,S.wd))}
 else if(sh==='circle'){for(const o of tg){if(!o.dead&&dist(o.x,o.z,p.x,p.z)<S.r+(o.s||1))hit(o,24)}}
 else if(sh==='dash'){line(a,S.len,S.wd);const zn=Z[p.zone];let nx=p.x+dx*S.len,nz=p.z+dz*S.len;const d=dist(nx,nz,zn.x,zn.z);if(d>zn.r){nx=zn.x+(nx-zn.x)*zn.r/d;nz=zn.z+(nz-zn.z)*zn.r/d}p.x=nx;p.z=nz;p.inv=t+400;send(p,{t:'pos',x:nx,z:nz})}
 else if(sh==='heal'){p.hp=Math.min(p.max,p.hp+p.max*.25);EV.push({y:'dmg',x:p.x,z:p.z,v:'+'+Math.round(p.max*.25),c:2,zk:p.zone})}
 else if(sh==='buff')p.buff=t+7000;
 EV.push({y:sh==='circle'?'nova':sh,x:p.x,z:p.z,a,r:S.r||S.len||5,c:sk.col,zk:p.zone,id:p.id});
}
function respawn(p,zk){p.zone=zk;const z=Z[zk];p.x=z.x;p.z=z.z;p.dead=0;p.hp=p.max;p.en=100;p.inv=Date.now()+2500;send(p,{t:'pos',x:p.x,z:p.z});inv(p)}
const find=n=>[...PL.values()].find(p=>p.u.name.toLowerCase()===String(n||'').toLowerCase());
function admin(p,m){
 if(p.u.role!=='admin')return;const v=m.v,tp=find(m.u),rec=DB.users[String(m.u||'').toLowerCase()];dirty=true;
 if(m.c==='ann'){const o=JSON.stringify({t:'ann',m:String(v||'').slice(0,160)});PL.forEach(q=>q.ws.send(o))}
 else if(m.c==='boss'){MB.filter(b=>b.boss&&b.zk===(Z[v]?v:p.zone)).forEach(b=>{b.dead=false;setStats(b);b.x=b.hx;b.z=b.hz})}
 else if(m.c==='tp'&&Z[v])respawn(p,v);
 else if(rec){
  if(m.c==='xu'){rec.s.xu+=Math.round(num(v,1e9))}else if(m.c==='lv'){rec.s.lv=Math.max(1,Math.min(999,v|0));rec.s.xp=0;if(tp){tp.max=hpMax(rec.s.lv);tp.hp=tp.max}}
  else if(m.c==='tech'){const t=TECH.find(x=>x.id===v);if(t)(tp?grantTech(tp,t):(rec.s.tech[t.id]=(rec.s.tech[t.id]||0)+1,rec.s.at=rec.s.at||t.id))}
  else if(m.c==='kick'&&tp)tp.ws.close();else if(m.c==='ban'&&rec.role!=='admin'){rec.ban=1;if(tp)tp.ws.close()}else if(m.c==='unban')rec.ban=0;
  if(tp)inv(tp);msg(p,'Đã thực hiện: '+m.c)}
 else msg(p,'Không tìm thấy người chơi')}
// ===== Kết nối =====
const srv=http.createServer(app),W=new WebSocketServer({server:srv,maxPayload:2048});
W.on('connection',ws=>{
 let p=null;ws.isAlive=true;ws.on('pong',()=>ws.isAlive=true);
 ws.on('message',raw=>{
  let m;try{m=JSON.parse(raw)}catch(e){return}const t=Date.now();
  if(!p){
   if(m.t!=='auth')return;const un=DB.sess[m.tok],u=DB.users[un];if(!u||u.ban){ws.send('{"t":"authfail"}');return ws.close()}
   const old=find(u.name);if(old)old.ws.close();
   p={id:nid++,ws,u,zone:'kn',x:Z.kn.x,z:Z.kn.z,ry:0,hp:hpMax(u.s.lv),max:hpMax(u.s.lv),en:100,cd:{},buff:0,inv:t+2500,dead:0,lt:t,last:t,ct:0};
   PL.set(p.id,p);send(p,{t:'init',id:p.id});inv(p);return}
  if(m.t==='mv'){const dt=Math.min(1,(t-p.lt)/1000);p.lt=t;if(p.dead)return;const lim=12*1.6*dt+(p.inv>t?50*dt+3:0)+1.5;let nx=num(m.x),nz=num(m.z);
   if(dist(nx,nz,p.x,p.z)>lim&&!(m.d&&dist(nx,nz,p.x,p.z)<40*dt+6)){send(p,{t:'pos',x:p.x,z:p.z});return}
   const zn=Z[p.zone],d=dist(nx,nz,zn.x,zn.z);if(d>zn.r){nx=zn.x+(nx-zn.x)*zn.r/d;nz=zn.z+(nz-zn.z)*zn.r/d}p.x=nx;p.z=nz;p.ry=num(m.ry,7);if(m.d)p.inv=Math.max(p.inv,t+300)}
  else if(m.t==='sk')cast(p,String(m.k),m.a);
  else if(m.t==='tp'){const to=m.z,s=p.u.s;if(!Z[to]||to===p.zone||p.dead)return;const pd=pad(p.zone,to);if(dist(p.x,p.z,pd.x,pd.z)>6)return msg(p,'Hãy đứng gần cổng dịch chuyển');if(Z[to].lv>s.lv)return msg(p,`Cần cấp ${Z[to].lv} để vào ${Z[to].n}`);
   const o=pad(to,p.zone);respawn(p,to);p.x=o.x+(Z[to].x-o.x)*.15;p.z=o.z+(Z[to].z-o.z)*.15;send(p,{t:'pos',x:p.x,z:p.z});msg(p,'Đến '+Z[to].n)}
  else if(m.t==='q'){const s=p.u.s,n=npc(p.zone),zn=Z[p.zone];if(dist(p.x,p.z,n.x,n.z)>9)return;
   if(s.q)return msg(p,`Nhiệm vụ đang làm: ${s.q.got}/${s.q.need} ${MOBS[s.q.mob].n}`);if(zn.lv>s.lv)return;
   s.q={zk:p.zone,mob:zn.q.mob,need:zn.q.need,got:0};msg(p,`Nhận nhiệm vụ: hạ ${zn.q.need} ${MOBS[zn.q.mob].n}`);inv(p);dirty=true}
  else if(m.t==='roll'){const s=p.u.s;if(s.xu<ROLL)return msg(p,'Không đủ Xu');s.xu-=ROLL;const tc=rollTech(),d=grantTech(p,tc);inv(p);send(p,{t:'rolled',id:tc.id,dup:d});dirty=true}
  else if(m.t==='eq'){const s=p.u.s;if(m.at&&s.tech[m.at]!==undefined)s.at=m.at;if(m.aw&&s.wp[m.aw])s.aw=m.aw;inv(p);dirty=true}
  else if(m.t==='buy'){const s=p.u.s,w=WPN.find(x=>x.id===m.w);if(!w||s.wp[w.id]||s.xu<w.price)return msg(p,'Không thể mua');s.xu-=w.price;s.wp[w.id]=1;inv(p);dirty=true}
  else if(m.t==='chat'){if(t-p.ct<800)return;p.ct=t;const x=String(m.m||'').slice(0,120);if(!x)return;const o=JSON.stringify({t:'c',n:p.u.name,m:x,a:p.u.role==='admin'?1:0});PL.forEach(q=>q.ws.send(o))}
  else if(m.t==='adm')admin(p,m);
  else if(m.t==='lb'){const a=Object.values(DB.users).filter(u=>u.role!=='admin');send(p,{t:'lb',b:a.sort((x,y)=>y.s.bounty-x.s.bounty).slice(0,10).map(u=>[u.name,u.s.bounty]),l:a.sort((x,y)=>y.s.lv-x.s.lv).slice(0,10).map(u=>[u.name,u.s.lv])})}
 });
 ws.on('close',()=>{if(p)PL.delete(p.id)});
});
setInterval(()=>{ // 20 nhịp mỗi giây
 const dt=.05,t=Date.now();
 for(const m of MB){if(m.dead){if(t>m.rt){m.dead=false;setStats(m);m.x=m.hx;m.z=m.hz;m.st=0;m.tg=0}continue}ai(m,dt)}
 for(const p of PL.values()){if(p.dead&&t>p.dead)respawn(p,'kn');p.en=Math.min(100,p.en+8*dt);if(!p.dead)p.hp=Math.min(p.max,p.hp+p.max*.01*dt)}
 const ev=EV;EV=[];
 for(const p of PL.values()){
  const s=p.u.s,ps=[],ms=[];
  for(const o of PL.values())if(o.zone===p.zone&&ps.length<40)ps.push([o.id,o.u.name,+o.x.toFixed(2),+o.z.toFixed(2),+o.ry.toFixed(2),Math.round(o.hp),o.max,o.u.s.at,o.u.s.lv,o.dead?1:0,o.buff>t?1:0]);
  for(const m of MB)if(!m.dead&&m.zk===p.zone&&dist(m.x,m.z,p.x,p.z)<95&&ms.length<40)ms.push([m.id,m.ty,+m.x.toFixed(2),+m.z.toFixed(2),Math.round(m.hp),m.max,m.lv,m.st,m.boss?1:0,+m.ry.toFixed(2)]);
  send(p,{t:'s',me:{hp:Math.round(p.hp),max:p.max,en:Math.round(p.en),xp:s.xp,nd:need(s.lv),lv:s.lv,xu:s.xu,b:s.bounty,dead:p.dead?1:0},p:ps,m:ms,e:ev.filter(e=>e.zk===p.zone)});
 }
},50);
setInterval(()=>W.clients.forEach(w=>{if(!w.isAlive)return w.terminate();w.isAlive=false;w.ping()}),30000);
srv.listen(process.env.PORT||3000,()=>console.log('Dạ Chú: Vực Đảo chạy tại cổng',process.env.PORT||3000));
