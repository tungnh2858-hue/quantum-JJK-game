// Dữ liệu thế giới dùng chung cho server (luật thật) và client (hiển thị)
(function(g){
const Z={
 kn:{n:'Đảo Khởi Nguyên',x:0,z:0,r:46,lv:1,pvp:0,col:0x1d2a3a,fog:0x0b1330,acc:0x5de6ff,mobs:['wisp'],ml:[1,12],q:{mob:'wisp',need:6,xp:140,xu:150},boss:{n:'Oán Chủ Non',hp:1800,atk:22,lv:12}},
 rg:{n:'Rừng Oán',x:160,z:0,r:46,lv:10,pvp:0,col:0x12301f,fog:0x071a10,acc:0x3fe8a0,mobs:['wisp','swift'],ml:[10,28],q:{mob:'swift',need:8,xp:1100,xu:400},boss:{n:'Mộc Oán',hp:9000,atk:50,lv:30}},
 pt:{n:'Phế Tích Huyết (PvP)',x:160,z:160,r:46,lv:20,pvp:1,col:0x3a1018,fog:0x1a050a,acc:0xff3a5a,mobs:['swift','tank'],ml:[20,40],q:{mob:'tank',need:6,xp:3000,xu:900},boss:{n:'Huyết Vương',hp:30000,atk:90,lv:45}},
 dt:{n:'Đền Trăng Máu',x:0,z:160,r:46,lv:35,pvp:0,col:0x2a1040,fog:0x12041f,acc:0xb07cff,mobs:['tank','wraith'],ml:[35,60],q:{mob:'wraith',need:8,xp:9000,xu:2200},boss:{n:'Đại Oán',hp:90000,atk:170,lv:70}}};
const MOBS={wisp:{n:'Oán Linh Non',hp:40,atk:6,sp:4,col:0x2a0a4a,s:.9,xp:10,xu:6},swift:{n:'Oán Linh Nhanh',hp:55,atk:9,sp:7,col:0x0a2a4a,s:.75,xp:14,xu:9},
 tank:{n:'Oán Giáp',hp:160,atk:16,sp:3.2,col:0x4a0a2a,s:1.5,xp:30,xu:20},wraith:{n:'Oán Ảnh',hp:120,atk:22,sp:5.5,col:0x14143a,s:1.1,xp:35,xu:24}};
const SKT={
 basic:{n:'Đòn thường',sh:'arc',cd:.45,en:0,m:.8,r:4.6,w:2.4},arc:{n:'Trảm Ảnh',sh:'arc',cd:3,en:12,m:1.7,r:5.8,w:2.8},
 bolt:{n:'Ấn Bắn',sh:'line',cd:3,en:14,m:1.9,len:30,wd:1.2},fan:{n:'Tam Ấn',sh:'fan',cd:5,en:20,m:1,len:24,wd:1.2},
 nova:{n:'Phá Vực',sh:'circle',cd:7,en:25,m:2.4,r:9},dash:{n:'Độn Chém',sh:'dash',cd:5,en:15,m:2,len:10,wd:2.2},
 heal:{n:'Hồi Khí',sh:'heal',cd:14,en:30,m:0},buff:{n:'Cuồng Khí',sh:'buff',cd:18,en:25,m:0},ult:{n:'Tuyệt Ấn',sh:'circle',cd:25,en:60,m:7,r:16}};
const RAR={P:['Phàm',55],H:['Hiếm',30],S:['Sử Thi',12],L:['Huyền Thoại',3]};
const T=(id,n,r,col,mult,sk)=>({id,n,r,col,mult,sk});
const TECH=[T('t1','Vân Ảnh','P',0x8fb0ff,1,['bolt','arc','nova','dash','buff']),T('t2','Hàn Sương','P',0x9fe8ff,1,['arc','fan','nova','heal','dash']),
 T('t3','Thạch Giáp','P',0xb8a98a,1.05,['arc','nova','buff','heal','ult']),T('t4','Hỏa Ấn','P',0xff8a3c,1.05,['bolt','fan','nova','dash','ult']),
 T('t5','Phong Nhận','H',0x4d8bff,1.2,['arc','fan','dash','bolt','buff']),T('t6','Huyết Chú','H',0xff3a5a,1.25,['bolt','arc','heal','nova','ult']),
 T('t7','Thanh Yểm','H',0x3fe8a0,1.25,['fan','nova','heal','arc','dash']),T('t8','Mê Vụ','H',0xc79bff,1.2,['bolt','fan','buff','nova','dash']),
 T('t9','Tử Lôi','S',0xb07cff,1.5,['bolt','fan','dash','nova','ult']),T('t10','Hắc Hỏa','S',0xff5030,1.55,['arc','nova','fan','buff','ult']),
 T('t11','Thiên Kính','S',0xfff0c0,1.5,['bolt','nova','heal','dash','ult']),T('t12','Nguyệt Hoàng','L',0xffe08a,1.9,['fan','nova','dash','buff','ult']),
 T('t13','Vô Cực','L',0xffffff,2,['bolt','nova','dash','buff','ult'])];
const WPN=[{id:'w1',n:'Kiếm Hộ Ấn',price:0,mult:1,col:0x8ff1ff,sk:['arc','dash','buff']},{id:'w2',n:'Quạt Sương',price:3000,mult:1.15,col:0x9fd0ff,sk:['fan','nova','heal']},
 {id:'w3',n:'Móc Huyết',price:12000,mult:1.3,col:0xff5a7a,sk:['dash','arc','buff']},{id:'w4',n:'Xích Thiên Cơ',price:40000,mult:1.5,col:0xc7a0ff,sk:['bolt','nova','ult']},
 {id:'w5',n:'Trượng Nguyệt Hoàng',price:120000,mult:1.8,col:0xffe08a,sk:['fan','ult','heal']}];
const ROLL=500,need=l=>Math.round(80*Math.pow(l,1.55)),base=l=>10+l*3.2,hpMax=l=>100+l*14;
const pad=(a,b)=>{const A=Z[a],B=Z[b],d=Math.hypot(B.x-A.x,B.z-A.z);return{x:A.x+(B.x-A.x)/d*(A.r-7),z:A.z+(B.z-A.z)/d*(A.r-7)}};
const npc=k=>({x:Z[k].x+7,z:Z[k].z});
function rollTech(){let r=Math.random()*100,k='P';for(const q in RAR){r-=RAR[q][1];if(r<0){k=q;break}}const l=TECH.filter(t=>t.r===k);return l[Math.floor(Math.random()*l.length)]}
const api={Z,MOBS,SKT,RAR,TECH,WPN,ROLL,need,base,hpMax,pad,npc,rollTech};
if(typeof module!=='undefined')module.exports=api;else g.SH=api;
})(typeof window!=='undefined'?window:globalThis);
