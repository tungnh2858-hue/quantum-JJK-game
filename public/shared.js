// Dữ liệu thế giới dùng chung cho server (luật thật) và client (hiển thị)
(function(g){
const Z={
 kn:{n:'Đảo Khởi Nguyên',x:0,z:0,r:80,lv:1,pvp:0,col:0x1d2a3a,fog:0x0b1330,acc:0x5de6ff,camps:[['wisp',1,4],['wisp',5,9],['swift',10,14]],boss:{n:'Oán Chủ Non',hp:1800,atk:22,lv:14},drop:{id:'c2',p:.4},
  info:'Nơi bắt đầu. Bạn chỉ có Võ Cơ Bản. Ông Lão Chú Cụ đổi võ, bán hai chú cụ nhập môn giá rẻ và nâng cấp chú cụ.',farm:'Cấp 1-4: trại 1. Cấp 5-9: trại 2. Cấp 10-14: trại 3 rồi đánh boss. Đủ cấp 15 hãy sang Rừng Oán.'},
 rg:{n:'Rừng Oán',x:260,z:0,r:80,lv:15,pvp:0,col:0x12301f,fog:0x071a10,acc:0x3fe8a0,camps:[['wisp',15,19],['swift',20,24],['swift',25,29]],boss:{n:'Mộc Oán',hp:9000,atk:50,lv:30},drop:{id:'c3',p:.3},
  info:'Khu săn chính. Thợ Rèn Ấn bán chú cụ tầm trung và nâng cấp. Võ sư Phong dạy Võ Phong.',farm:'Cấp 15-19: trại 1. Cấp 20-24: trại 2. Cấp 25-29: trại 3. Đủ cấp 30 hãy sang Phế Tích Huyết.'},
 pt:{n:'Phế Tích Huyết (PvP)',x:260,z:260,r:80,lv:30,pvp:1,col:0x3a1018,fog:0x1a050a,acc:0xff3a5a,camps:[['swift',30,34],['tank',35,39],['tank',40,44]],boss:{n:'Huyết Vương',hp:30000,atk:90,lv:45},drop:{id:'c4',p:.25},
  info:'Khu PvP: người chơi có thể tấn công nhau, hạ người khác để tăng truy nã. Võ sư Huyết dạy Huyết Quyền.',farm:'Cấp 30-44, nên đi cùng tộc. Đủ cấp 45 hãy sang Đền Trăng Máu.'},
 dt:{n:'Đền Trăng Máu',x:0,z:260,r:80,lv:45,pvp:0,col:0x2a1040,fog:0x12041f,acc:0xb07cff,camps:[['tank',45,49],['wraith',50,55],['wraith',56,62]],boss:{n:'Đại Oán',hp:90000,atk:170,lv:70},drop:{id:'c5',p:.2},
  info:'Đảo cuối với quái mạnh nhất và boss Đại Oán. Nơi săn thuật thức hiếm.',farm:'Cấp 45 trở lên: trại 1 (45-49), trại 2 (50-55), trại 3 (56-62).'}};
const MOBS={wisp:{n:'Oán Linh Non',b:'agg',ag:9,wu:.6,hp:40,atk:6,sp:4,col:0x2a0a4a,s:.9,xp:10,xu:6},swift:{n:'Oán Linh Nhanh',b:'agg',ag:11,wu:.5,hp:55,atk:9,sp:7,col:0x0a2a4a,s:.75,xp:14,xu:9},
 tank:{n:'Oán Giáp',b:'neu',ag:0,wu:1,hp:160,atk:16,sp:3.2,col:0x4a0a2a,s:1.5,xp:30,xu:20},wraith:{n:'Oán Ảnh',b:'agg',ag:14,wu:.7,rg:11,eth:1,hp:120,atk:22,sp:5.5,col:0x14143a,s:1.1,xp:35,xu:24}};
const SKT={
 basic:{n:'Đòn thường',sh:'arc',cd:.45,en:0,m:.8,r:4.6,w:2.4},arc:{n:'Trảm Ảnh',sh:'arc',cd:3,en:12,m:1.7,r:5.8,w:2.8},
 bolt:{n:'Ấn Bắn',sh:'line',cd:3,en:14,m:1.9,len:30,wd:1.2},fan:{n:'Tam Ấn',sh:'fan',cd:5,en:20,m:1,len:24,wd:1.2},
 nova:{n:'Phá Vực',sh:'circle',cd:7,en:25,m:2.4,r:9},dash:{n:'Độn Chém',sh:'dash',cd:5,en:15,m:2,len:10,wd:2.2},
 heal:{n:'Hồi Khí',sh:'heal',cd:14,en:30,m:0},buff:{n:'Cuồng Khí',sh:'buff',cd:18,en:25,m:0},ult:{n:'Tuyệt Ấn',sh:'circle',cd:25,en:60,m:7,r:16},
 thrust:{n:'Thích Chú Lực',sh:'line',cd:2.5,en:10,m:1.5,len:9,wd:1.4},blink:{n:'Độn Thích',sh:'dash',cd:6,en:18,m:2.2,len:14,wd:1.6},nguyet:{n:'Nguyệt Thích',sh:'line',cd:9,en:30,m:4.5,len:10,wd:1.6},
 lunge:{n:'Lao Thân',sh:'dash',cd:3,en:8,m:1.2,len:8,wd:1.8,dt:'phys'},soul:{n:'Thích Hồn',sh:'line',cd:6,en:20,m:3,len:9,wd:1.3,dt:'soul'},
 cstab:{n:'Chú Lực Thích',sh:'line',cd:5,en:25,m:1.2,len:9,wd:1.5,dt:'chu',proc:.02,pm:6}};
const RAR={P:['Phàm',55],H:['Hiếm',30],S:['Sử Thi',12],L:['Huyền Thoại',3]};
const T=(id,n,r,col,mult,sk)=>({id,n,r,col,mult,sk});
const TECH=[T('t1','Vân Ảnh','P',0x8fb0ff,1,['bolt','arc','nova','dash','buff']),T('t2','Hàn Sương','P',0x9fe8ff,1,['arc','fan','nova','heal','dash']),
 T('t3','Thạch Giáp','P',0xb8a98a,1.05,['arc','nova','buff','heal','ult']),T('t4','Hỏa Ấn','P',0xff8a3c,1.05,['bolt','fan','nova','dash','ult']),
 T('t5','Phong Nhận','H',0x4d8bff,1.2,['arc','fan','dash','bolt','buff']),T('t6','Huyết Chú','H',0xff3a5a,1.25,['bolt','arc','heal','nova','ult']),
 T('t7','Thanh Yểm','H',0x3fe8a0,1.25,['fan','nova','heal','arc','dash']),T('t8','Mê Vụ','H',0xc79bff,1.2,['bolt','fan','buff','nova','dash']),
 T('t9','Tử Lôi','S',0xb07cff,1.5,['bolt','fan','dash','nova','ult']),T('t10','Hắc Hỏa','S',0xff5030,1.55,['arc','nova','fan','buff','ult']),
 T('t11','Thiên Kính','S',0xfff0c0,1.5,['bolt','nova','heal','dash','ult']),T('t12','Nguyệt Hoàng','L',0xffe08a,1.9,['fan','nova','dash','buff','ult']),
 T('t13','Vô Cực','L',0xffffff,2,['bolt','nova','dash','buff','ult'])];
const WPN=[{id:'c1',n:'Dao Cùn Nhiễm Chú',price:800,mult:1.03,col:0xb8a0ff,sk:'arc',at:'old'},{id:'c2',n:'Gậy Khắc Ấn',price:1500,mult:1.05,col:0x9fd0ff,sk:'fan',at:'old'},
 {id:'c3',n:'Kiếm Mộc Oán',price:20000,mult:1.3,col:0x3fe8a0,sk:'dash',at:'smith'},{id:'c4',n:'Lưỡi Huyết Vương',price:90000,mult:1.55,col:0xff3a5a,sk:'thrust',at:null},{id:'c5',n:'Xích Đại Oán',price:200000,mult:1.9,col:0xc7a0ff,sk:'ult',at:null}];
const STY=[{id:'vb',n:'Võ Cơ Bản',col:0x3aa0ff,price:0,ms:[0,10,20],sk:['lunge','soul','cstab']},{id:'vp',n:'Võ Phong',col:0x4d8bff,price:20000,ms:[0,15,70,200],sk:['bolt','fan','dash','nova']},{id:'vh',n:'Huyết Quyền',col:0xff3a5a,price:80000,ms:[0,20,80,220],sk:['arc','heal','dash','ult']}];
const NPCL=[];const addN=(zn,k,dx,dz,n)=>NPCL.push({k,zn,x:Z[zn].x+dx,z:Z[zn].z+dz,n});
for(const k in Z)addN(k,'quest',7,0,'Nhận nhiệm vụ');addN('kn','old',-7,4,'Ông Lão Chú Cụ');addN('rg','smith',-7,4,'Thợ Rèn Ấn');addN('rg','dojo:vp',0,-8,'Võ sư Phong');addN('pt','dojo:vh',-7,4,'Võ sư Huyết');

const ROLL=500,need=l=>Math.round(80*Math.pow(l,1.55)),base=l=>10+l*3.2,hpMax=l=>100+l*14;
const pad=(a,b)=>{const A=Z[a],B=Z[b],d=Math.hypot(B.x-A.x,B.z-A.z);return{x:A.x+(B.x-A.x)/d*(A.r-7),z:A.z+(B.z-A.z)/d*(A.r-7)}};
const npc=k=>({x:Z[k].x+7,z:Z[k].z});
function rollTech(){let r=Math.random()*100,k='P';for(const q in RAR){r-=RAR[q][1];if(r<0){k=q;break}}const l=TECH.filter(t=>t.r===k);return l[Math.floor(Math.random()*l.length)]}

const ITEMS={hp:{n:'Bình Hồi Huyết',price:200,d:'Hồi 40% máu'},en:{n:'Bình Linh Khí',price:150,d:'Hồi 60 linh khí'},xps:{n:'Bùa Kinh Nghiệm',price:2500,d:'x2 KN trong 20 phút'}};
const EVT={xp2:{n:'Cuồng Phong Kinh Nghiệm (x2 KN)'},xu2:{n:'Lễ Hội Xu (x2 Xu)'},drop:{n:'Mưa Thuật Thức (tỉ lệ rơi x8)'},blood:{n:'Huyết Nguyệt (boss hồi sinh nhanh)'},inv:{n:'Xâm Lăng Oán Linh tại Đảo Khởi Nguyên'}};
const MAS=[0,20,50,100,170],PXU={P:2000,H:8000,S:30000,L:120000},PGEM={P:30,H:90,S:250,L:800},TDUR=3*864e5;
const campPos=(k,i)=>{const a=i*2.094+.5;return{x:Z[k].x+Math.cos(a)*48,z:Z[k].z+Math.sin(a)*48}};
const bossPos=k=>({x:Z[k].x-34,z:Z[k].z-40});
const questFor=(k,lv)=>{let c=0;Z[k].camps.forEach((q,i)=>{if(q[1]<=lv)c=i});const q=Z[k].camps[c];return{ci:'c'+c,mob:q[0],need:6,xp:Math.round(60*Math.pow(q[1],1.45)),xu:q[1]*25+100}};
function stock(slot){let a=slot*2654435761>>>0;const r=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 const l=TECH.map(t=>t.id);for(let i=l.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[l[i],l[j]]=[l[j],l[i]]}return l.slice(0,5)}

const api={STY,NPCL,ITEMS,EVT,MAS,PXU,PGEM,TDUR,campPos,bossPos,questFor,stock,Z,MOBS,SKT,RAR,TECH,WPN,ROLL,need,base,hpMax,pad,npc,rollTech};
if(typeof module!=='undefined')module.exports=api;else g.SH=api;
})(typeof window!=='undefined'?window:globalThis);
