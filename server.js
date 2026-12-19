const express=require('express'),http=require('http'),path=require('path'),fs=require('fs');
const {WebSocketServer}=require('ws'),SH=require('./public/shared.js');
const app=express();app.use(express.static(path.join(__dirname,'public')));
app.get('/health',(q,r)=>r.send('ok'));
const srv=http.createServer(app),wss=new WebSocketServer({server:srv,maxPayload:4096});
// Lưu tiến trình vào file JSON. Trên Render gói free file sẽ mất khi redeploy: gắn Disk và đặt DATA_FILE=/data/data.json
const FILE=process.env.DATA_FILE||path.join(__dirname,'data.json');
let DB={};try{DB=JSON.parse(fs.readFileSync(FILE,'utf8'))}catch(e){}
let dirty=false;setInterval(()=>{if(dirty){dirty=false;fs.writeFile(FILE,JSON.stringify(DB),()=>{})}},5000);
const clients=new Set();let nid=1;
const num=(v,m)=>Math.max(-m,Math.min(m,+v||0));
const lb=()=>Object.values(DB).filter(p=>p.best>0).sort((a,b)=>b.best-a.best).slice(0,10).map(p=>[p.name,p.best]);
wss.on('connection',ws=>{
 const me={id:nid++,name:'',tok:null,x:0,z:0,ry:0,ch:'hv',t:Date.now(),ek:0,ct:0};
 clients.add(me);ws.isAlive=true;ws.on('pong',()=>ws.isAlive=true);
 const send=o=>ws.readyState===1&&ws.send(JSON.stringify(o));
 const G=()=>DB[me.tok];
 ws.on('message',raw=>{
  let m;try{m=JSON.parse(raw)}catch(e){return}
  if(m.t==='hi'){
   me.tok=String(m.tok||'').replace(/[^\w-]/g,'').slice(0,40);if(!me.tok)return ws.close();
   const g=DB[me.tok]=Object.assign(SH.base(),DB[me.tok]||{});
   g.name=String(m.name||g.name||'Ấn sư').slice(0,14);me.name=g.name;me.ch=g.act;dirty=true;
   return send({t:'me',id:me.id,save:g});
  }
  const g=G();if(!g)return;
  if(m.t==='name'){g.name=me.name=String(m.n||'Ấn sư').slice(0,14);dirty=true}
  else if(m.t==='st'){me.x=num(m.x,60);me.z=num(m.z,60);me.ry=num(m.ry,7);me.ch=g.act}
  else if(m.t==='earn'){ // giới hạn tốc độ nhận thưởng; chiến đấu tính ở client nên chỉ chống lạm dụng thô
   const now=Date.now();if(now-me.t>60000){me.t=now;me.ek=0}
   const k=Math.max(0,Math.min(25,m.k|0)),b=Math.max(0,Math.min(2,m.b|0));
   if(me.ek+k<=150){me.ek+=k;SH.credit(g,k,b);dirty=true}
   send({t:'save',save:g});
  }
  else if(m.t==='pull'){
   const r=SH.pull(g,m.bn,m.n|0);dirty=true;
   send(r?{t:'pulled',res:r,save:g}:{t:'err',m:'Không đủ Ngọc'});
  }
  else if(m.t==='eq'){
   if(m.ch&&g.ch[m.ch]!==undefined)g.act=m.ch;if(m.wp&&g.wp[m.wp]!==undefined)g.aw=m.wp;dirty=true;send({t:'save',save:g});
  }
  else if(m.t==='chat'){
   if(Date.now()-me.ct<800)return;me.ct=Date.now();
   const msg=String(m.m||'').slice(0,120);if(!msg)return;
   const o=JSON.stringify({t:'chat',n:me.name,m:msg});clients.forEach(c=>c.send(o));
  }
  else if(m.t==='score'){g.best=Math.max(g.best||0,Math.min(m.w|0,999));dirty=true}
  else if(m.t==='lb')send({t:'lb',l:lb()});
 });
 me.send=send;
 ws.on('close',()=>clients.delete(me));
});
setInterval(()=>{ // phát vị trí 10 lần/giây
 const list=[...clients].filter(c=>c.name);
 const p=list.map(c=>[c.id,c.name,+c.x.toFixed(2),+c.z.toFixed(2),+c.ry.toFixed(2),c.ch,(DB[c.tok]||{}).lv||1]);
 const o=JSON.stringify({t:'ps',p,n:list.length});clients.forEach(c=>c.send(o));
},100);
setInterval(()=>wss.clients.forEach(w=>{if(!w.isAlive)return w.terminate();w.isAlive=false;w.ping()}),30000);
srv.listen(process.env.PORT||3000,()=>console.log('Dạ Chú online tại cổng',process.env.PORT||3000));
