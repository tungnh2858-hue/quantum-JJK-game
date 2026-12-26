const express=require('express'),http=require('http'),path=require('path'),fs=require('fs'),crypto=require('crypto'),{WebSocketServer}=require('ws'),SH=require('./public/shared.js');
const {Z,MOBS,SKT,TECH,WPN,ITEMS,EVT,MAS,PXU,PGEM,TDUR,STY,NPCL,need,base,hpMax,pad,npc,campPos,bossPos,questFor,rollTech,stock}=SH;
const app=express();app.use(express.json({limit:'2kb'}));app.use(express.static(path.join(__dirname,'public')));app.get('/health',(q,r)=>r.send('ok'));
// ===== Dữ liệu =====
const FILE=process.env.DATA_FILE||path.join(__dirname,'data.json');
let DB={users:{},sess:{},market:[],clans:{},topups:[],log:[],cfg:{}};try{DB=Object.assign(DB,JSON.parse(fs.readFileSync(FILE,'utf8')))}catch(e){}
DB.cfg=Object.assign({rate:1000,bonus:0,dests:[],active:null,stockSeed:0,nid:1},DB.cfg);
let dirty=false;const flush=()=>{if(dirty){dirty=false;try{fs.mkdirSync(path.dirname(FILE),{recursive:true})}catch(e){}fs.writeFile(FILE,JSON.stringify(DB),()=>{})}};setInterval(flush,5000);process.on('SIGTERM',()=>{flush();setTimeout(()=>process.exit(0),300)});
const DS=()=>({lv:1,xp:0,xu:1000,gem:0,bounty:0,tech:{},tx:{},perm:{},mast:{},wp:{},at:null,aw:null,style:'vb',styles:{vb:1},tl:{},q:null,items:{hp:0,en:0,xps:0},st:{atk:0,hp:0,def:0,en:0},clan:null,xpb:0});
const norm=u=>{const d=DS();u.s=Object.assign(d,u.s);u.s.items=Object.assign(d.items,u.s.items);u.s.st=Object.assign(d.st,u.s.st);u.s.styles=Object.assign({vb:1},u.s.styles);for(const k in u.s.wp)if(!WPN.some(x=>x.id===k))delete u.s.wp[k];if(!WPN.some(x=>x.id===u.s.aw))u.s.aw=null;if(!STY.some(x=>x.id===u.s.style))u.s.style='vb';return u};
for(const k in DB.users)norm(DB.users[k]);
const hash=(pw,salt)=>crypto.scryptSync(pw,salt,32).toString('hex');
function mkUser(name,pw,role){const salt=crypto.randomBytes(8).toString('hex');DB.users[name.toLowerCase()]=norm({name,salt,h:hash(pw,salt),role,ban:0,mute:0,s:{}});dirty=true}
const logA=(by,t)=>{DB.log.push({ts:Date.now(),by,t});if(DB.log.length>300)DB.log.shift();dirty=true};
const AU=(process.env.ADMIN_USER||'admin').toLowerCase();
if(!DB.users[AU]){const pw=process.env.ADMIN_PASS||crypto.randomBytes(5).toString('hex');mkUser(AU,pw,'admin');console.log(`[ADMIN] tài khoản: ${AU} / mật khẩu: ${pw}`)}
const rl=new Map(),limited=ip=>{const t=Date.now(),r=rl.get(ip)||{n:0,t};if(t-r.t>60000){r.n=0;r.t=t}r.n++;rl.set(ip,r);return r.n>12};
const mkTok=u=>{const t=crypto.randomBytes(16).toString('hex');DB.sess[t]=u;dirty=true;return t};
app.post('/api/register',(q,r)=>{if(limited(q.ip))return r.status(429).json({e:'Thử lại sau ít phút'});const{u,p}=q.body||{};
 if(!/^[A-Za-z0-9_]{3,16}$/.test(u||''))return r.status(400).json({e:'Tên 3-16 ký tự chữ, số hoặc _'});if(typeof p!=='string'||p.length<6||p.length>64)return r.status(400).json({e:'Mật khẩu 6-64 ký tự'});
 if(DB.users[u.toLowerCase()])return r.status(409).json({e:'Tên đã tồn tại'});mkUser(u,p,'player');r.json({tok:mkTok(u.toLowerCase())})});
app.post('/api/login',(q,r)=>{if(limited(q.ip))return r.status(429).json({e:'Thử lại sau ít phút'});const{u,p}=q.body||{},a=DB.users[String(u||'').toLowerCase()];
 if(!a||typeof p!=='string'||hash(p,a.salt)!==a.h)return r.status(401).json({e:'Sai tên hoặc mật khẩu'});if(a.ban)return r.status(403).json({e:'Tài khoản bị khóa: '+(a.ban===1?'vi phạm':a.ban)});r.json({tok:mkTok(u.toLowerCase())})});
// Webhook tự duyệt nạp tiền (bật bằng biến TOPUP_SECRET; dùng với dịch vụ báo biến động số dư ngân hàng)
app.post('/api/topup-webhook',(q,r)=>{const sec=process.env.TOPUP_SECRET;if(!sec||q.get('x-secret')!==sec)return r.status(403).end();
 const{code,amount}=q.body||{},t=DB.topups.find(x=>x.code===String(code||'').toUpperCase()&&x.st==='pending');if(!t||+amount<t.vnd)return r.status(404).json({e:'không khớp'});approveTopup(t,'webhook');r.json({ok:1})});
// ===== Thế giới =====
const PL=new Map(),R=Math.random,dist=(a,b,c,d)=>Math.hypot(a-c,b-d),num=(v,m=1e4)=>Math.max(-m,Math.min(m,+v||0));
let nid=1,EV=[],MB=[],EVN=null,nextEvt=Date.now()+180000;
const send=(p,o)=>p.ws.readyState===1&&p.ws.send(JSON.stringify(o)),all=o=>{const j=JSON.stringify(o);PL.forEach(q=>q.ws.readyState===1&&q.ws.send(j))};
const BOSSD={b:'agg',ag:14,wu:1};
function setStats(m){const zn=Z[m.zk];m.eth=m.boss?0:(MOBS[m.ty].eth||0);
 if(m.boss){m.max=zn.boss.hp;m.atk=zn.boss.atk;m.sp=5;m.s=2.4;m.xp=zn.boss.lv*400;m.xu=zn.boss.lv*300}
 else{const b=MOBS[m.ty];m.max=Math.round(b.hp*(1+m.lv*.22));m.atk=b.atk*(1+m.lv*.12);m.sp=b.sp;m.s=b.s;m.xp=Math.round(b.xp*(1+m.lv*.3));m.xu=Math.round(b.xu*(1+m.lv*.2))}m.hp=m.max}
function mkMob(k,ci,cp,c,boss,tmp){const a=R()*6.283,d=R()*7,zn=Z[k];
 const m={id:nid++,zk:k,ci,boss:!!boss,tmp:!!tmp,ty:boss?'boss':c[0],lv:boss?zn.boss.lv:c[1]+Math.floor(R()*(c[2]-c[1]+1)),cx:cp.x,cz:cp.z,hx:cp.x+Math.cos(a)*d,hz:cp.z+Math.sin(a)*d,leash:tmp?90:boss?40:26,st:0,t:0,tg:0,dead:false,rt:0,kx:0,kz:0,ry:0,wc:R()*3,wx:0,wz:0,lh:0};
 m.x=m.hx;m.z=m.hz;m.wx=m.x;m.wz=m.z;setStats(m);return m}
for(const k in Z){Z[k].camps.forEach((c,i)=>{const cp=campPos(k,i);for(let j=0;j<6;j++)MB.push(mkMob(k,'c'+i,cp,c))});MB.push(mkMob(k,'b',bossPos(k),null,1))}
// ===== Người chơi =====
const pmax=p=>Math.round(hpMax(p.u.s.lv)*(1+.05*p.u.s.st.hp)),emax=p=>100+5*p.u.s.st.en;
function recalc(p){p.max=pmax(p);p.emax=emax(p);p.hp=Math.min(p.hp,p.max)}
function purge(s){const t=Date.now();for(const id in s.tx)if(s.tx[id]<t&&!s.perm[id]){delete s.tx[id];delete s.tech[id];if(s.at===id)s.at=Object.keys(s.tech)[0]||null}}
const pts=s=>(s.lv-1)*3-s.st.atk-s.st.hp-s.st.def-s.st.en;
function inv(p){const s=p.u.s;purge(s);send(p,{t:'inv',s:{tech:s.tech,tx:s.tx,perm:s.perm,mast:s.mast,wp:s.wp,at:s.at,aw:s.aw,style:s.style,styles:s.styles,tl:s.tl,q:s.q,zone:p.zone,lv:s.lv,xu:s.xu,gem:s.gem,b:s.bounty,role:p.u.role,name:p.u.name,items:s.items,st:s.st,pts:pts(s),clan:s.clan,xpb:s.xpb}})}
const msg=(p,m)=>send(p,{t:'msg',m});
const xm=(p)=>(EVN&&EVN.id==='xp2'?2:1)*(p.u.s.xpb>Date.now()?2:1),um=()=>EVN&&EVN.id==='xu2'?2:1;
function gain(p,xp){const s=p.u.s;s.xp+=Math.round(xp*xm(p));let up=0;while(s.xp>=need(s.lv)){s.xp-=need(s.lv);s.lv++;up=1}if(up){recalc(p);p.hp=p.max;msg(p,`Lên cấp ${s.lv}! +3 điểm chỉ số (phím I)`);if(s.lv>=15&&!s.l15){s.l15=1;msg(p,'Cấp 15: đã đủ điều kiện sang Rừng Oán (cổng ở rìa đảo, xem tab Bản đồ)')}inv(p)}dirty=true}
function grantTech(p,t,perm){const s=p.u.s,dup=s.tech[t.id]!==undefined;s.tech[t.id]=1;if(perm){s.perm[t.id]=1;delete s.tx[t.id]}else if(!s.perm[t.id])s.tx[t.id]=(dup?s.tx[t.id]:Date.now())+TDUR;if(!s.at)s.at=t.id;dirty=true;return dup}
function aggro(m,p,t){m.tg=p.id;m.st=4;m.t=0;m.lh=t;if(m.ci!=='x')for(const o of MB)if(o!==m&&!o.dead&&o.ci===m.ci&&o.zk===m.zk&&!o.tg&&o.st===0){o.tg=p.id;o.st=4;o.t=0;o.lh=t}}
function killM(m,p){m.dead=true;m.rt=Date.now()+(m.boss?(EVN&&EVN.id==='blood'?10000:90000):10000);EV.push({y:'die',x:m.x,z:m.z,zk:m.zk});
 const s=p.u.s;gain(p,m.xp);s.xu+=m.xu*um();
 if(s.q&&s.q.zk===m.zk&&s.q.ci===m.ci){s.q.got++;if(s.q.got>=s.q.need){gain(p,s.q.xp);s.xu+=s.q.xu;msg(p,`Hoàn thành nhiệm vụ! +${s.q.xp} KN, +${s.q.xu} Xu`);s.q=null}}
 if(R()<(m.boss?.6:.004)*(EVN&&EVN.id==='drop'?8:1)){const t=rollTech(),d=grantTech(p,t);msg(p,`Nhận thuật thức tạm thời: ${t.n}${d?' (gia hạn)':''}`)}
 if(m.boss){const dr=Z[m.zk].drop;if(dr&&R()<dr.p&&!s.wp[dr.id]){s.wp[dr.id]=1;msg(p,`Boss rơi chú cụ: ${WPN.find(x=>x.id===dr.id).n}!`)}}inv(p);dirty=true}
function hitM(m,d,p,dx,dz,kb){d=Math.max(1,Math.round(d*(.9+R()*.2)));m.hp-=d;m.kx+=dx*(kb||8);m.kz+=dz*(kb||8);EV.push({y:'dmg',x:m.x,z:m.z,v:d,c:0,zk:m.zk});
 const t=Date.now();m.lh=t;if(m.hp<=0)return killM(m,p);if(m.tg!==p.id||m.st===0||m.st===5||m.st===4){m.tg=p.id;if(m.st===0||m.st===5||m.st===4)m.st=1;m.t=0;aggro(m,p,t);m.st=1}}
function hurtP(p,amt,k){const t=Date.now();if(p.dead||p.inv>t)return;const s=p.u.s;amt=Math.max(1,Math.round(amt*100/(100+s.lv*4+s.st.def*5)));p.hp-=amt;EV.push({y:'dmg',x:p.x,z:p.z,v:amt,c:1,zk:p.zone});
 if(p.hp<=0){p.hp=0;p.dead=t+3000;s.xu=Math.floor(s.xu*.95);
  if(k&&k.u){const b=100+s.lv*5;k.u.s.bounty+=b;k.u.s.xu+=200+s.lv*10;msg(k,`Bạn hạ ${p.u.name}! Truy nã +${b}`);msg(p,`${k.u.name} đã hạ bạn`);inv(k)}dirty=true}}
// ===== AI quái: đứng canh trại, chỉ nhắm mục tiêu trong bán kính, đuổi có giới hạn, bỏ cuộc rồi quay về =====
function ai(m,dt,t){
 const d=m.boss?BOSSD:MOBS[m.ty];m.t+=dt;m.x+=m.kx*dt;m.z+=m.kz*dt;m.kx*=Math.pow(.01,dt);m.kz*=Math.pow(.01,dt);
 if(m.st===5){const dx=m.hx-m.x,dz=m.hz-m.z,q=Math.hypot(dx,dz);m.hp=Math.min(m.max,m.hp+m.max*.35*dt);if(q<1.2){m.st=0;m.hp=m.max;m.t=0;m.tg=0}else{m.x+=dx/q*m.sp*1.8*dt;m.z+=dz/q*m.sp*1.8*dt}return}
 let tg=PL.get(m.tg);
 if(tg&&(tg.dead||tg.zone!==m.zk||dist(tg.x,tg.z,m.cx,m.cz)>m.leash||(t-m.lh>10000&&dist(tg.x,tg.z,m.x,m.z)>(d.ag||12)*2.5)))tg=null;
 if(m.tg&&!tg){m.tg=0;m.st=5;return}
 if(!tg){
  if(d.b==='agg'){let bd=m.tmp?30:d.ag;for(const p of PL.values()){if(p.zone!==m.zk||p.dead||p.u.s.lv>m.lv+15)continue;const q=dist(p.x,p.z,m.x,m.z);if(q<bd&&dist(p.x,p.z,m.cx,m.cz)<=m.leash){bd=q;tg=p}}if(tg)aggro(m,tg,t)}
  if(!tg){m.st=0;m.wc-=dt;if(m.wc<=0){m.wc=3+R()*4;const a=R()*6.283;m.wx=m.hx+Math.cos(a)*4;m.wz=m.hz+Math.sin(a)*4}
   const dx=m.wx-m.x,dz=m.wz-m.z,q=Math.hypot(dx,dz);if(q>.5){m.x+=dx/q*m.sp*.35*dt;m.z+=dz/q*m.sp*.35*dt;m.ry=Math.atan2(dx,dz)}return}
 }
 const dx=tg.x-m.x,dz=tg.z-m.z,q=Math.hypot(dx,dz)||1,rg=d.rg||m.s*1.4+1.8;m.ry=Math.atan2(dx,dz);
 if(m.st===4){if(m.t>=.5){m.st=1;m.t=0}return}
 if(m.st===2){if(m.t>=(d.wu||.6)){if(dist(tg.x,tg.z,m.x,m.z)<rg+.8)hurtP(tg,m.atk,null);m.st=3;m.t=0}return}
 if(m.st===3){if(m.t>.8){m.st=1;m.t=0}return}
 if(q<rg){m.st=2;m.t=0}else{m.x+=dx/q*m.sp*1.15*dt;m.z+=dz/q*m.sp*1.15*dt;m.st=1}
}
// ===== Kỹ năng =====
const nearK=(p,k)=>NPCL.some(n=>n.zn===p.zone&&n.k===k&&dist(p.x,p.z,n.x,n.z)<9);
function skillOf(p,k,c){const s=p.u.s,i='ZXCVF'.indexOf(k);if(i<0)return null;
 if(c==='v'){const y=STY.find(x=>x.id===s.style)||STY[0];return{k:y.sk[i],col:y.col,id:y.id,ms:y.ms[i],th:y.ms,tm:1}}
 if(c==='t'){const t=TECH.find(x=>x.id===s.at);return t&&{k:t.sk[i],col:t.col,id:t.id,ms:MAS[i],th:MAS,tm:t.mult}}
 if(c==='c'&&i===0){const w=WPN.find(x=>x.id===s.aw);return w&&{k:w.sk,col:w.col,id:w.id,ms:20,th:[20],tm:1}}
 return null}
function cast(p,k,a,cat){
 const t=Date.now();if(p.dead)return;a=num(a,7);const s=p.u.s,sk=k==='J'?{k:'basic',col:0x8ff1ff,i:-1}:skillOf(p,k,cat);if(!sk||!sk.k)return;
 if(sk.id&&(s.mast[sk.id]||0)<sk.ms)return msg(p,`Cần thông thạo ${sk.ms} để dùng kỹ năng này`);
 const S=SKT[sk.k];const ck=(cat||'')+k;if((p.cd[ck]||0)>t||p.en<S.en)return;p.en-=S.en;p.cd[ck]=t+S.cd*1000*.9;
 let mult=S.m,proc=0;if(S.proc&&R()<S.proc){proc=1;mult=S.pm}const dty=S.dt||(cat==='t'?'chu':'phys');const w=WPN.find(x=>x.id===s.aw),wm=w?w.mult*(1+.1*(s.tl[w.id]||0)):1,D=base(s.lv)*(1+.03*s.st.atk)*(sk.tm||1)*wm*(p.buff>t?1.5:1)*mult,dx=Math.sin(a),dz=Math.cos(a);
 const tg=[...MB.filter(m=>!m.dead&&m.zk===p.zone),...(Z[p.zone].pvp?[...PL.values()].filter(o=>o!==p&&!o.dead&&o.zone===p.zone):[])];let hc=0;
 const hit=(o,kb)=>{hc++;if(o.u)hurtP(o,D,p);else{const dm=(o.eth&&dty==='phys')?D*.1:D;hitM(o,dm,p,dx,dz,kb);if(dm<D)EV.push({y:'dmg',x:o.x,z:o.z+.5,v:'Miễn vật lý',c:3,zk:o.zk})}};
 const line=(ang,len,wd)=>{const ux=Math.sin(ang),uz=Math.cos(ang);for(const o of tg){if(o.dead)continue;const ex=o.x-p.x,ez=o.z-p.z,q=Math.max(0,Math.min(len,ex*ux+ez*uz));if(Math.hypot(ex-ux*q,ez-uz*q)<wd+(o.s||1))hit(o,10)}};
 const sh=S.sh;
 if(sh==='arc'){for(const o of tg){if(o.dead)continue;const ex=o.x-p.x,ez=o.z-p.z,d=Math.hypot(ex,ez)||1;if(d<S.r+(o.s||1)&&(ex*dx+ez*dz)/d>Math.cos(S.w/2))hit(o,12)}}
 else if(sh==='line')line(a,S.len,S.wd);else if(sh==='fan')[-.35,0,.35].forEach(o=>line(a+o,S.len,S.wd));
 else if(sh==='circle'){for(const o of tg)if(!o.dead&&dist(o.x,o.z,p.x,p.z)<S.r+(o.s||1))hit(o,24)}
 else if(sh==='dash'){line(a,S.len,S.wd);const zn=Z[p.zone];let nx=p.x+dx*S.len,nz=p.z+dz*S.len;const d=dist(nx,nz,zn.x,zn.z);if(d>zn.r){nx=zn.x+(nx-zn.x)*zn.r/d;nz=zn.z+(nz-zn.z)*zn.r/d}p.x=nx;p.z=nz;p.inv=t+400;send(p,{t:'pos',x:nx,z:nz})}
 else if(sh==='heal'){p.hp=Math.min(p.max,p.hp+p.max*.25);EV.push({y:'dmg',x:p.x,z:p.z,v:'+'+Math.round(p.max*.25),c:2,zk:p.zone})}
 else if(sh==='buff')p.buff=t+7000;
 if(sk.id&&hc){const o=s.mast[sk.id]||0,nw=Math.min(999,o+hc);s.mast[sk.id]=nw;if(sk.th.some(x=>o<x&&nw>=x)){msg(p,'Mở khóa kỹ năng mới!');inv(p)}dirty=true}
 EV.push({y:sh==='circle'?'nova':sh,x:p.x,z:p.z,a,r:S.r||S.len||5,c:sk.col,zk:p.zone,id:p.id});if(proc){EV.push({y:'flash',x:p.x+dx*4,z:p.z+dz*4,a,r:10,c:0xffffff,zk:p.zone});msg(p,'Nguyệt Bạo!')}
}
function respawn(p,zk){p.zone=zk;const z=Z[zk];p.x=z.x;p.z=z.z;p.dead=0;p.hp=p.max;p.en=p.emax;p.inv=Date.now()+2500;send(p,{t:'pos',x:p.x,z:p.z});inv(p)}
const find=n=>[...PL.values()].find(p=>p.u.name.toLowerCase()===String(n||'').toLowerCase()),recOf=n=>DB.users[String(n||'').toLowerCase()];
// ===== Sự kiện =====
function startEvt(id,min,by){if(!EVT[id])return;stopEvt(1);EVN={id,end:Date.now()+min*60000};all({t:'evt',e:{id,n:EVT[id].n,end:EVN.end}});all({t:'ann',m:'Sự kiện: '+EVT[id].n});
 if(id==='blood')MB.filter(m=>m.boss).forEach(b=>{b.dead=false;setStats(b);b.x=b.hx;b.z=b.hz});
 if(id==='inv')for(let i=0;i<16;i++)MB.push(mkMob('kn','x',{x:(R()-.5)*50,z:(R()-.5)*50},['wisp',8,14],0,1));
 logA(by||'hệ thống','Bắt đầu sự kiện '+id)}
function stopEvt(q){if(EVN&&EVN.id==='inv')MB=MB.filter(m=>!m.tmp);EVN=null;all({t:'evt',e:null})}
// ===== Nạp tiền (duyệt thủ công hoặc webhook) =====
function approveTopup(t,by){if(t.st!=='pending')return;const u=DB.users[t.u.toLowerCase()];if(!u)return;const gem=Math.floor(t.vnd/DB.cfg.rate*(1+DB.cfg.bonus/100));u.s.gem+=gem;t.st='ok';t.gem=gem;t.by=by;
 logA(by,`Duyệt nạp ${t.vnd}đ cho ${t.u} (+${gem} Ngọc) mã ${t.code}`);const p=find(t.u);if(p){inv(p);msg(p,`Nạp thành công: +${gem} Ngọc`)}dirty=true}
// ===== Dữ liệu cho giao diện =====
function getData(p,w){const s=p.u.s,t=Date.now(),adm=p.u.role==='admin'||p.u.role==='mod';
 if(w==='shop'){const sl=Math.floor(t/1800000);send(p,{t:'shop',stock:stock(sl+DB.cfg.stockSeed),until:(sl+1)*1800000})}
 else if(w==='mk')send(p,{t:'mk',l:DB.market.slice(-60).reverse().map(x=>[x.id,x.sel,x.k,x.i,x.price,x.exp])});
 else if(w==='cl'){const c=s.clan&&DB.clans[s.clan];send(p,{t:'cl',c:c?{n:s.clan,owner:c.owner,m:c.members.map(n=>[n,find(n)?1:0])}:null,list:Object.entries(DB.clans).sort((a,b)=>b[1].members.length-a[1].members.length).slice(0,10).map(([n,c])=>[n,c.members.length])})}
 else if(w==='tu'){const d=DB.cfg.dests.find(x=>x.id===DB.cfg.active);send(p,{t:'tu',d:d||null,rate:DB.cfg.rate,bonus:DB.cfg.bonus,mine:DB.topups.filter(x=>x.u===p.u.name).slice(-6).map(x=>[x.id,x.vnd,x.code,x.st,x.gem||0])})}
 else if(w==='ad'&&adm)send(p,{t:'ad',online:[...PL.values()].map(q=>[q.u.name,q.u.s.lv,q.zone,q.u.role,q.u.s.xu,q.u.s.gem]),tops:DB.topups.filter(x=>x.st==='pending').slice(-30).map(x=>[x.id,x.u,x.vnd,x.code,x.dest]),cfg:DB.cfg,log:DB.log.slice(-25).reverse().map(x=>[x.ts,x.by,x.t]),evt:EVN,stats:{acc:Object.keys(DB.users).length,on:PL.size,ok:DB.topups.filter(x=>x.st==='ok').reduce((a,x)=>a+x.vnd,0),evts:Object.keys(EVT)}})}
// ===== Lệnh admin / mod =====
function admin(p,m){
 const role=p.u.role;if(role!=='admin'&&role!=='mod')return;const c=m.c,v=m.v,A=role==='admin',tp=find(m.u),rec=recOf(m.u),res=x=>send(p,{t:'adres',m:x});dirty=true;
 const MOD=['ann','kick','mute','unmute','info'];if(!A&&!MOD.includes(c))return res('Mod không có quyền lệnh này');
 if(c==='ann'){all({t:'ann',m:String(v||'').slice(0,160)});logA(p.u.name,'Thông báo: '+v);return res('Đã gửi')}
 if(c==='boss'){const z=Z[v]?v:p.zone;MB.filter(b=>b.boss&&b.zk===z).forEach(b=>{b.dead=false;setStats(b);b.x=b.hx;b.z=b.hz});return res('Boss '+z+' đã hồi sinh')}
 if(c==='tp'&&Z[v]){respawn(p,v);return res('Đã dịch chuyển')}
 if(c==='evt'){startEvt(v,Math.max(1,Math.min(180,+m.n||15)),p.u.name);return res('Đã bật sự kiện')}
 if(c==='evtstop'){stopEvt();logA(p.u.name,'Tắt sự kiện');return res('Đã tắt')}
 if(c==='restock'){DB.cfg.stockSeed++;logA(p.u.name,'Làm mới cửa hàng thuật thức');return res('Đã làm mới kho thương nhân')}
 if(c==='rate'){DB.cfg.rate=Math.max(100,+v||1000);logA(p.u.name,'Tỉ giá: '+DB.cfg.rate+'đ/Ngọc');return res('Tỉ giá '+DB.cfg.rate)}
 if(c==='bonus'){DB.cfg.bonus=Math.max(0,Math.min(300,+v||0));logA(p.u.name,'Thưởng nạp: '+DB.cfg.bonus+'%');return res('Thưởng '+DB.cfg.bonus+'%')}
 if(c==='dadd'){const[l,b,a,h]=String(v||'').split('|').map(x=>x.trim().slice(0,60));if(!l||!a)return res('Định dạng: Nhãn|Ngân hàng/Ví|Số tài khoản|Chủ tài khoản');const id=DB.cfg.nid++;DB.cfg.dests.push({id,l,b,a,h});if(!DB.cfg.active)DB.cfg.active=id;logA(p.u.name,'Thêm tài khoản nhận #'+id+' '+l);return res('Đã thêm #'+id)}
 if(c==='dact'){if(DB.cfg.dests.some(x=>x.id==v)){DB.cfg.active=+v;logA(p.u.name,'Đặt tài khoản nhận tiền đang dùng: #'+v);return res('Đang nhận vào #'+v)}return res('Không có #'+v)}
 if(c==='ddel'){DB.cfg.dests=DB.cfg.dests.filter(x=>x.id!=v);if(DB.cfg.active==v)DB.cfg.active=DB.cfg.dests[0]?DB.cfg.dests[0].id:null;logA(p.u.name,'Xóa tài khoản nhận #'+v);return res('Đã xóa')}
 if(c==='tapp'||c==='trej'){const t=DB.topups.find(x=>x.id==v);if(!t||t.st!=='pending')return res('Không tìm thấy giao dịch chờ');if(c==='tapp')approveTopup(t,p.u.name);else{t.st='no';logA(p.u.name,'Từ chối nạp #'+t.id)}return res('Xong')}
 if(!rec)return res('Không tìm thấy người chơi');const s=rec.s;
 if(c==='info')return res(`${rec.name} [${rec.role}] cấp ${s.lv}, Xu ${s.xu}, Ngọc ${s.gem}, truy nã ${s.bounty}, thuật thức ${Object.keys(s.tech).join(',')||'-'}, tộc ${s.clan||'-'}, ${rec.ban?'BỊ KHÓA':'bình thường'}${rec.mute?', bị cấm chat':''}`);
 if(c==='kick'){if(tp)tp.ws.close();logA(p.u.name,'Kick '+rec.name);return res('Đã đuổi')}
 if(c==='mute'||c==='unmute'){rec.mute=c==='mute'?1:0;logA(p.u.name,c+' '+rec.name);return res('Xong')}
 if(c==='xu'){s.xu+=Math.round(num(v,1e9));logA(p.u.name,`Xu ${v} cho ${rec.name}`)}else if(c==='gem'){s.gem+=Math.round(num(v,1e6));logA(p.u.name,`Ngọc ${v} cho ${rec.name}`)}
 else if(c==='lv'){s.lv=Math.max(1,Math.min(999,v|0));s.xp=0;logA(p.u.name,`Đặt cấp ${s.lv} cho ${rec.name}`);if(tp){recalc(tp);tp.hp=tp.max}}
 else if(c==='tech'||c==='techp'){const t=TECH.find(x=>x.id===v);if(!t)return res('Mã thuật thức t1..t13');if(tp)grantTech(tp,t,c==='techp');else{s.tech[t.id]=1;if(c==='techp'){s.perm[t.id]=1;delete s.tx[t.id]}else if(!s.perm[t.id])s.tx[t.id]=Date.now()+TDUR;s.at=s.at||t.id}logA(p.u.name,`${c} ${v} cho ${rec.name}`)}
 else if(c==='item'){const[k,n]=String(v).split(':');if(!ITEMS[k])return res('Mã: hp, en, xps');s.items[k]=(s.items[k]||0)+(n|0||1);logA(p.u.name,`Vật phẩm ${v} cho ${rec.name}`)}
 else if(c==='style'&&STY.some(x=>x.id===v)){s.styles[v]=1;s.style=v;logA(p.u.name,`Tặng võ ${v} cho ${rec.name}`)}
 else if(c==='tool'&&WPN.some(x=>x.id===v)){s.wp[v]=1;logA(p.u.name,`Tặng chú cụ ${v} cho ${rec.name}`)}
 else if(c==='mast'){const[id,n]=String(v).split(':');s.mast[id]=Math.max(0,n|0);logA(p.u.name,`Đặt thông thạo ${v} cho ${rec.name}`)}
 else if(c==='role'&&['player','mod','admin'].includes(v)&&rec!==p.u){rec.role=v;logA(p.u.name,`Đặt quyền ${v} cho ${rec.name}`)}
 else if(c==='ban'&&rec.role!=='admin'){rec.ban=String(v||1).slice(0,60);if(tp)tp.ws.close();logA(p.u.name,`Khóa ${rec.name}: ${v}`)}else if(c==='unban'){rec.ban=0;logA(p.u.name,'Mở khóa '+rec.name)}
 else return res('Lệnh không hợp lệ');
 if(tp)inv(tp);res('Đã thực hiện: '+c)}
// ===== Kết nối =====
const srv=http.createServer(app),W=new WebSocketServer({server:srv,maxPayload:2048});
W.on('connection',ws=>{
 let p=null;ws.isAlive=true;ws.on('pong',()=>ws.isAlive=true);
 ws.on('message',raw=>{
  let m;try{m=JSON.parse(raw)}catch(e){return}const t=Date.now();
  if(!p){if(m.t!=='auth')return;const un=DB.sess[m.tok],u=DB.users[un];if(!u||u.ban){ws.send('{"t":"authfail"}');return ws.close()}
   const old=find(u.name);if(old)old.ws.close();p={id:nid++,ws,u,zone:'kn',x:Z.kn.x,z:Z.kn.z,ry:0,hp:1,max:1,en:100,emax:100,cd:{},buff:0,inv:t+2500,dead:0,lt:t,ct:0};recalc(p);p.hp=p.max;
   PL.set(p.id,p);send(p,{t:'init',id:p.id});inv(p);if(EVN)send(p,{t:'evt',e:{id:EVN.id,n:EVT[EVN.id].n,end:EVN.end}});return}
  const s=p.u.s;
  if(m.t==='mv'){const dt=Math.min(1,(t-p.lt)/1000);p.lt=t;if(p.dead)return;const lim=12*1.6*dt+(p.inv>t?50*dt+3:0)+1.5;let nx=num(m.x),nz=num(m.z);
   if(dist(nx,nz,p.x,p.z)>lim&&!(m.d&&dist(nx,nz,p.x,p.z)<40*dt+6)){send(p,{t:'pos',x:p.x,z:p.z});return}
   const zn=Z[p.zone],d=dist(nx,nz,zn.x,zn.z);if(d>zn.r){nx=zn.x+(nx-zn.x)*zn.r/d;nz=zn.z+(nz-zn.z)*zn.r/d}p.x=nx;p.z=nz;p.ry=num(m.ry,7);if(m.d)p.inv=Math.max(p.inv,t+300)}
  else if(m.t==='sk')cast(p,String(m.k),m.a,String(m.c||''));
  else if(m.t==='tp'){const to=m.z;if(!Z[to]||to===p.zone||p.dead)return;const pd=pad(p.zone,to);if(dist(p.x,p.z,pd.x,pd.z)>6)return msg(p,'Hãy đứng gần cổng dịch chuyển');if(Z[to].lv>s.lv)return msg(p,`Cần cấp ${Z[to].lv} để vào ${Z[to].n}`);
   const o=pad(to,p.zone);respawn(p,to);p.x=o.x+(Z[to].x-o.x)*.15;p.z=o.z+(Z[to].z-o.z)*.15;send(p,{t:'pos',x:p.x,z:p.z});msg(p,'Đến '+Z[to].n)}
  else if(m.t==='q'){const n=npc(p.zone);if(dist(p.x,p.z,n.x,n.z)>9)return;if(s.q)return msg(p,`Nhiệm vụ đang làm: ${s.q.got}/${s.q.need} ${MOBS[s.q.mob].n}`);if(Z[p.zone].lv>s.lv)return;
   const q=questFor(p.zone,s.lv);s.q=Object.assign({zk:p.zone,got:0},q);msg(p,`Nhận nhiệm vụ: hạ ${q.need} ${MOBS[q.mob].n} (trại quái trên đảo)`);inv(p);dirty=true}
  else if(m.t==='roll'){if(s.xu<500)return msg(p,'Không đủ Xu');s.xu-=500;const tc=rollTech(),d=grantTech(p,tc);inv(p);send(p,{t:'rolled',id:tc.id,dup:d})}
  else if(m.t==='eq'){if(m.at&&s.tech[m.at]!==undefined)s.at=m.at;if(m.aw==='none')s.aw=null;else if(m.aw&&s.wp[m.aw])s.aw=m.aw;inv(p);dirty=true}
  else if(m.t==='buy'){const w=WPN.find(x=>x.id===m.w);if(!w||s.wp[w.id]||!w.at||!nearK(p,w.at)||s.xu<w.price)return msg(p,'Không thể mua (đứng gần người bán và đủ Xu)');s.xu-=w.price;s.wp[w.id]=1;inv(p);dirty=true}
  else if(m.t==='tup'){const w=WPN.find(x=>x.id===m.w);if(!w||!s.wp[w.id]||(!nearK(p,'old')&&!nearK(p,'smith')))return msg(p,'Hãy đứng gần Ông Lão hoặc Thợ Rèn');const lv=s.tl[w.id]||0,c=Math.round(Math.max(500,w.price*.5)*(lv+1));if(lv>=5)return msg(p,'Đã nâng tối đa');if(s.xu<c)return msg(p,'Cần '+c+' Xu');s.xu-=c;s.tl[w.id]=lv+1;inv(p);dirty=true}
  else if(m.t==='sty'){const y=STY.find(x=>x.id===m.id);if(!y||!s.styles[y.id])return;if(!nearK(p,'old'))return msg(p,'Hãy gặp Ông Lão Chú Cụ ở Đảo Khởi Nguyên để đổi võ');s.style=y.id;inv(p);dirty=true;msg(p,'Đã đổi sang '+y.n)}
  else if(m.t==='bsty'){const y=STY.find(x=>x.id===m.id);if(!y||s.styles[y.id]||!nearK(p,'dojo:'+y.id)||s.xu<y.price)return msg(p,'Không thể học (đứng gần võ sư và đủ Xu)');s.xu-=y.price;s.styles[y.id]=1;s.style=y.id;inv(p);dirty=true}
  else if(m.t==='buyi'){const it=ITEMS[m.i];if(!it||s.xu<it.price)return msg(p,'Không đủ Xu');s.xu-=it.price;s.items[m.i]=(s.items[m.i]||0)+1;inv(p);dirty=true}
  else if(m.t==='buys'){const sl=Math.floor(t/1800000)+DB.cfg.stockSeed,tc=TECH.find(x=>x.id===m.id);if(!tc||!stock(sl).includes(tc.id))return msg(p,'Thương nhân không còn bán');if(s.xu<PXU[tc.r])return msg(p,'Không đủ Xu');s.xu-=PXU[tc.r];grantTech(p,tc);inv(p);msg(p,`Mua ${tc.n} (tạm thời 3 ngày)`)}
  else if(m.t==='buyp'){const tc=TECH.find(x=>x.id===m.id);if(!tc||s.perm[tc.id])return;if(s.gem<PGEM[tc.r])return msg(p,'Không đủ Ngọc');s.gem-=PGEM[tc.r];grantTech(p,tc,1);inv(p);msg(p,`Đã sở hữu vĩnh viễn ${tc.n}`)}
  else if(m.t==='use'){const it=ITEMS[m.i];if(!it||!(s.items[m.i]>0)||p.dead)return;s.items[m.i]--;
   if(m.i==='hp')p.hp=Math.min(p.max,p.hp+p.max*.4);else if(m.i==='en')p.en=Math.min(p.emax,p.en+60);else if(m.i==='xps')s.xpb=Math.max(t,s.xpb)+20*60000;inv(p);dirty=true}
  else if(m.t==='stat'){const k=m.k,n=Math.max(1,Math.min(10,m.n|0));if(!(k in s.st)||pts(s)<n)return;s.st[k]+=n;recalc(p);inv(p);dirty=true}
  else if(m.t==='rs'){if(s.gem<20)return msg(p,'Cần 20 Ngọc');s.gem-=20;for(const k in s.st)s.st[k]=0;recalc(p);inv(p);dirty=true}
  else if(m.t==='ml'){const k=m.k,id=m.i,pr=Math.round(num(m.price,1e9));if(pr<100||DB.market.filter(x=>x.sel===p.u.name).length>=8)return msg(p,'Giá tối thiểu 100, tối đa 8 tin');let exp=0;
   if(k==='t'){if(!s.tech[id]||s.perm[id])return msg(p,'Không thể bán thuật thức này');exp=s.tx[id]||0;delete s.tech[id];delete s.tx[id];if(s.at===id)s.at=Object.keys(s.tech)[0]||null}
   else if(k==='w'){if(id==='w1'||!s.wp[id])return msg(p,'Không thể bán');delete s.wp[id];if(s.aw===id)s.aw='w1'}else return;
   DB.market.push({id:DB.cfg.nid++,sel:p.u.name,k,i:id,price:pr,exp});inv(p);getData(p,'mk');dirty=true}
  else if(m.t==='mbuy'){const x=DB.market.find(q=>q.id===m.id);if(!x||x.sel===p.u.name||s.xu<x.price)return msg(p,'Không thể mua');s.xu-=x.price;const sr=recOf(x.sel);if(sr){sr.s.xu+=Math.floor(x.price*.95);const sp=find(x.sel);if(sp){inv(sp);msg(sp,`Đã bán ${x.i} được ${Math.floor(x.price*.95)} Xu`)}}
   DB.market=DB.market.filter(q=>q!==x);if(x.k==='t'){s.tech[x.i]=1;if(!s.perm[x.i])s.tx[x.i]=Math.max(x.exp,t+36e5);s.at=s.at||x.i}else s.wp[x.i]=1;inv(p);getData(p,'mk');dirty=true}
  else if(m.t==='mcan'){const x=DB.market.find(q=>q.id===m.id);if(!x||x.sel!==p.u.name)return;DB.market=DB.market.filter(q=>q!==x);if(x.k==='t'){s.tech[x.i]=1;if(x.exp)s.tx[x.i]=x.exp;s.at=s.at||x.i}else s.wp[x.i]=1;inv(p);getData(p,'mk');dirty=true}
  else if(m.t==='cc'){const n=String(m.n||'').trim();if(s.clan)return msg(p,'Bạn đã ở trong tộc');if(!/^[A-Za-z0-9_À-ỹ ]{3,12}$/.test(n)||DB.clans[n])return msg(p,'Tên tộc 3-12 ký tự hoặc đã tồn tại');if(s.xu<5000)return msg(p,'Lập tộc tốn 5000 Xu');
   s.xu-=5000;DB.clans[n]={owner:p.u.name,members:[p.u.name]};s.clan=n;inv(p);getData(p,'cl');dirty=true}
  else if(m.t==='cj'){const c=DB.clans[m.n];if(s.clan||!c||c.members.length>=30)return msg(p,'Không thể gia nhập');c.members.push(p.u.name);s.clan=m.n;inv(p);getData(p,'cl');dirty=true}
  else if(m.t==='clv'){const c=DB.clans[s.clan];if(!c)return;c.members=c.members.filter(x=>x!==p.u.name);if(!c.members.length)delete DB.clans[s.clan];else if(c.owner===p.u.name)c.owner=c.members[0];s.clan=null;inv(p);getData(p,'cl');dirty=true}
  else if(m.t==='tu'){const vnd=Math.round(+m.vnd||0);if(vnd<10000||vnd>5e6)return msg(p,'Số tiền 10.000 đến 5.000.000');const d=DB.cfg.dests.find(x=>x.id===DB.cfg.active);if(!d)return msg(p,'Admin chưa mở nạp tiền');
   if(DB.topups.filter(x=>x.u===p.u.name&&x.st==='pending').length>=3)return msg(p,'Bạn có quá nhiều giao dịch chờ');
   DB.topups.push({id:DB.cfg.nid++,u:p.u.name,vnd,code:'DC'+crypto.randomBytes(3).toString('hex').toUpperCase(),st:'pending',ts:t,dest:d.l});dirty=true;getData(p,'tu')}
  else if(m.t==='get')getData(p,String(m.w));
  else if(m.t==='chat'){if(p.u.mute||t-p.ct<800)return;p.ct=t;const x=String(m.m||'').slice(0,120);if(!x)return;
   if(m.ch==='c'&&s.clan){const j=JSON.stringify({t:'c',n:p.u.name,m:x,cl:1});PL.forEach(q=>q.u.s.clan===s.clan&&q.ws.send(j))}else all({t:'c',n:p.u.name,m:x,a:p.u.role==='admin'?1:0})}
  else if(m.t==='adm')admin(p,m);
  else if(m.t==='lb'){const a=Object.values(DB.users).filter(u=>u.role!=='admin');send(p,{t:'lb',b:[...a].sort((x,y)=>y.s.bounty-x.s.bounty).slice(0,10).map(u=>[u.name,u.s.bounty]),l:[...a].sort((x,y)=>y.s.lv-x.s.lv).slice(0,10).map(u=>[u.name,u.s.lv])})}
 });
 ws.on('close',()=>{if(p)PL.delete(p.id)});
});
setInterval(()=>{
 const dt=.05,t=Date.now();
 for(const m of MB){if(m.dead){if(!m.tmp&&t>m.rt){m.dead=false;setStats(m);m.x=m.hx;m.z=m.hz;m.st=0;m.tg=0}continue}ai(m,dt,t)}
 MB=MB.filter(m=>!(m.tmp&&m.dead));
 for(const p of PL.values()){if(p.dead&&t>p.dead)respawn(p,'kn');p.en=Math.min(p.emax,p.en+8*dt);if(!p.dead)p.hp=Math.min(p.max,p.hp+p.max*.01*dt)}
 const ev=EV;EV=[];
 for(const p of PL.values()){const s=p.u.s,ps=[],ms=[];
  for(const o of PL.values())if(o.zone===p.zone&&ps.length<40)ps.push([o.id,o.u.name,+o.x.toFixed(2),+o.z.toFixed(2),+o.ry.toFixed(2),Math.round(o.hp),o.max,o.u.s.at,o.u.s.lv,o.dead?1:0,o.buff>t?1:0,o.u.s.clan||'']);
  for(const m of MB)if(!m.dead&&m.zk===p.zone&&dist(m.x,m.z,p.x,p.z)<95&&ms.length<45)ms.push([m.id,m.ty,+m.x.toFixed(2),+m.z.toFixed(2),Math.round(m.hp),m.max,m.lv,m.st,m.boss?1:0,+m.ry.toFixed(2)]);
  send(p,{t:'s',me:{hp:Math.round(p.hp),max:p.max,en:Math.round(p.en),emax:p.emax,xp:s.xp,nd:need(s.lv),lv:s.lv,xu:s.xu,gem:s.gem,b:s.bounty,dead:p.dead?1:0},p:ps,m:ms,e:ev.filter(e=>e.zk===p.zone)})}
},50);
setInterval(()=>{const t=Date.now();if(EVN&&t>EVN.end)stopEvt();else if(!EVN&&t>nextEvt){const ids=Object.keys(EVT);startEvt(ids[Math.floor(R()*ids.length)],15);nextEvt=t+(25+R()*20)*60000}},5000);
setInterval(()=>W.clients.forEach(w=>{if(!w.isAlive)return w.terminate();w.isAlive=false;w.ping()}),30000);
srv.listen(process.env.PORT||3000,()=>console.log('Dạ Chú: Vực Đảo chạy tại cổng',process.env.PORT||3000));
