// Dữ liệu và luật gacha dùng chung cho server (quyết định thật) và client (chế độ offline)
(function(g){
const CH=[
{id:'hv',n:'Hắc Vân',r:'N',col:0x5de6ff,coat:0x17122f,el:'Vân',atk:1,hp:1,sp:1},
{id:'lp',n:'Lam Phong',r:'R',col:0x4d8bff,coat:0x10204a,el:'Phong',atk:1.05,hp:1,sp:1.12},
{id:'hs',n:'Huyết Sa',r:'R',col:0xff3a5a,coat:0x3a0a18,el:'Huyết',atk:1.15,hp:.95,sp:1},
{id:'ty',n:'Thanh Yểm',r:'SR',col:0x3fe8a0,coat:0x0c3028,el:'Yểm',atk:1.2,hp:1.15,sp:1},
{id:'tl',n:'Tử Lôi',r:'SR',col:0xb07cff,coat:0x25104a,el:'Lôi',atk:1.35,hp:1,sp:1.1},
{id:'bd',n:'Bạch Dạ',r:'SSR',col:0xffe9a0,coat:0x2a2640,el:'Dạ',atk:1.6,hp:1.3,sp:1.15}];
// Ấn Khí: vũ khí ấn sư, có chỉ số hút máu (ls) và giảm hồi chiêu (cdr)
const WP=[
{id:'w1',n:'Kiếm Hộ Ấn',r:'N',atk:1.05,ls:0,cdr:0,col:0x8ff1ff},
{id:'w2',n:'Quạt Sương',r:'R',atk:1.1,ls:0,cdr:.1,col:0x9fd0ff},
{id:'w3',n:'Móc Huyết',r:'SR',atk:1.15,ls:.1,cdr:0,col:0xff5a7a},
{id:'w4',n:'Xích Thiên Cơ',r:'SR',atk:1.2,ls:0,cdr:.15,col:0xc7a0ff},
{id:'w5',n:'Trượng Nguyệt Hoàng',r:'SSR',atk:1.4,ls:.12,cdr:.2,col:0xffe08a}];
const COST={c:100,w:80};
const base=()=>({gems:300,lv:1,xp:0,ch:{hv:0},wp:{w1:1},act:'hv',aw:'w1',pity:0,best:0});
const need=l=>Math.round(60*Math.pow(l,1.4));
function roll(G,bn){
 const pool=bn==='c'?CH:WP,tb=bn==='c'?G.ch:G.wp;G.pity++;
 const r=Math.random(),rar=(r<.025||G.pity>=50)?'SSR':r<.12?'SR':r<.4?'R':'N';
 if(rar==='SSR')G.pity=0;
 const l=pool.filter(x=>x.r===rar),it=l[Math.floor(Math.random()*l.length)],dup=tb[it.id]!==undefined;
 tb[it.id]=bn==='c'?(dup?Math.min(5,tb[it.id]+1):0):(dup?tb[it.id]+1:1);
 return {k:bn,id:it.id,rar,dup};
}
function pull(G,bn,n){
 if(!COST[bn]||(n!==1&&n!==10))return null;
 const c=Math.round(COST[bn]*n*(n===10?.9:1));if(G.gems<c)return null;
 G.gems-=c;const o=[];for(let i=0;i<n;i++)o.push(roll(G,bn));return o;
}
function credit(G,k,b){G.gems+=k*3+b*60;G.xp+=k*8+b*150;while(G.xp>=need(G.lv)){G.xp-=need(G.lv);G.lv++}}
const api={CH,WP,COST,base,need,pull,credit};
if(typeof module!=='undefined')module.exports=api;else g.SH=api;
})(typeof window!=='undefined'?window:globalThis);
