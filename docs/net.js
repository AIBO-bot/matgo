// 온라인 연결: 방 코드, 두 휴대폰 잇기. 화면은 app.js가 맡음.
// 판 상태는 방 코드로 암호화해서 공개 MQTT 중계 서버 세 곳에 같이 올림. 한 곳이 멈춰도 이어짐.
(()=>{
const NET=window.NET={};
const BROKERS=[{u:'wss://broker.hivemq.com:8884/mqtt',keeps:true},{u:'wss://public.cloud.shiftr.io',keeps:true,username:'public',password:'public'},{u:'wss://broker.emqx.io:8084/mqtt'}];
const AB='abcdefghjkmnpqrstuvwxyz23456789',LEN=10;
const ls={get(k){try{return localStorage.getItem('matgo.'+k)}catch{return null}},set(k,v){try{v===null?localStorage.removeItem('matgo.'+k):localStorage.setItem('matgo.'+k,v)}catch{}}};
const norm=s=>{const c=String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'');return c.length===LEN&&[...c].every(x=>AB.includes(x))?c:null};
const show=c=>c.slice(0,5)+'-'+c.slice(5);
const fresh=()=>{let o='';while(o.length<LEN){const b=crypto.getRandomValues(new Uint8Array(1))[0];if(b<AB.length*8)o+=AB[b%AB.length]}return o};
const here=location.origin+location.pathname;
let invited=norm(location.hash.slice(1)),room=invited||norm(ls.get('room'));
const keep=c=>{room=c;ls.set('room',c);history.replaceState(null,'',here+'#'+show(c))};
if(room)keep(room);
addEventListener('hashchange',()=>{const c=norm(location.hash.slice(1));if(c&&c!==room)location.reload()});
const sleep=ms=>new Promise(f=>setTimeout(f,ms));

// ---- 연결
let link=null;
async function open(code){
 const te=new TextEncoder(),td=new TextDecoder(),base=await crypto.subtle.importKey('raw',te.encode(code),'PBKDF2',false,['deriveBits']);
 const bits=new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:te.encode('matgo-room-v1'),iterations:200000},base,512));
 const key=await crypto.subtle.importKey('raw',bits.slice(0,32),'AES-GCM',false,['encrypt','decrypt']),topic='matgo/v1/'+Array.from(bits.slice(32,48),x=>x.toString(16).padStart(2,'0')).join('');
 const seal=async o=>{const iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,te.encode(JSON.stringify(o)))),r=new Uint8Array(12+c.length);r.set(iv);r.set(c,12);return r};
 const unseal=async u=>{try{u=new Uint8Array(u);return JSON.parse(td.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:u.slice(0,12)},key,u.slice(12))))}catch{return null}};
 // cur = {w:쓴 사람 표식, d:문서}. seq가 큰 쪽이 이기고, 같으면 표식이 큰 쪽이 이김
 const saveKey='doc.'+topic.slice(-12);let cur=null,mine=null;const subs=new Set(),claims=[];
 try{cur=JSON.parse(ls.get(saveKey))}catch{}
 const sq=x=>x?Number(x.d.seq)||0:-1,wins=(a,b)=>sq(a)>sq(b)||sq(a)===sq(b)&&!!b&&a.w>b.w;
 const snap=()=>({exists:!!cur,data:()=>cur?JSON.parse(JSON.stringify(cur.d)):undefined,metadata:{fromCache:false,hasPendingWrites:false}});
 const tell=()=>subs.forEach(f=>f(snap()));
 let ready;const isReady=new Promise(f=>ready=f);
 const put=(c,m)=>new Promise((ok,no)=>c.publish(topic,m,{qos:1,retain:true},e=>e?no(e):ok()));
 let echo;const send=async x=>{const m=await seal(x);return Promise.any(clients.map(c=>put(c,m)))};
 const clients=BROKERS.map(({u,keeps,...auth})=>{
  const c=mqtt.connect(u,{...auth,clientId:'bk'+fresh()+fresh(),keepalive:20,reconnectPeriod:1500,connectTimeout:8000,clean:true,resubscribe:false,queueQoSZero:false});
  c.on('error',()=>{});
  c.on('connect',()=>c.subscribe([topic,topic+'/lock'],{qos:1},async e=>{if(e)return;c.live=true;badge();seal({q:1}).then(m=>c.publish(topic+'/lock',m,{qos:1}));
   await sleep(900); // 남아 있던 판이 도착할 시간. 내 쪽이 더 새 판이면 다시 올려 둠
   if(cur&&c.live&&(!c.seen||wins(cur,c.seen)))seal(cur).then(m=>put(c,m)).catch(()=>{});if(keeps||cur)ready()}));
  c.on('close',()=>{c.live=false;c.seen=null;badge()});
  c.on('message',async(t,m)=>{const o=await unseal(m);if(!o)return;
   if(t!==topic){if(o.q&&cur){clearTimeout(echo);echo=setTimeout(()=>send(cur),150)} // 막 들어온 휴대폰에 내가 가진 판을 보내 줌
    if(typeof o.h==='string')claims.push({h:o.h,at:Date.now()});return}
   if(!o.d||typeof o.d!=='object'||typeof o.w!=='string')return;
   if(!c.seen||wins(o,c.seen))c.seen=o;
   if(!cur||wins(o,cur)){const clash=mine&&cur&&cur.w===mine&&sq(o)===sq(cur);cur=o;ls.set(saveKey,JSON.stringify(cur));
    if(clash){ls.set('again','1');return location.reload()} // 둘이 정확히 동시에 썼을 때: 진 쪽이 이긴 판을 다시 불러옴
    ready();tell()}});
  return c});
 setTimeout(ready,9000); // 보관해 주는 서버가 모두 막혔을 때
 const badge=()=>{const off=!clients?.some?.(c=>c.live);document.documentElement.toggleAttribute('data-offline',off);NET.onbadge?.(off)};
 let hid=0;document.addEventListener('visibilitychange',()=>{if(document.hidden){hid=Date.now();return}if(Date.now()-hid>5000||!clients.some(c=>c.live))clients.forEach(c=>c.reconnect())});
 addEventListener('online',()=>clients.forEach(c=>c.live||c.reconnect()));
 return{topic,doc:{
  async get(){await isReady;return snap()},
  async set(d){
   mine=fresh();cur={w:mine,d:JSON.parse(JSON.stringify(d))};ls.set(saveKey,JSON.stringify(cur));const sent=send(cur);sent.catch(()=>{});
   if(await Promise.race([sent.then(()=>true,()=>false),sleep(25000)])!==true)throw{code:'unavailable'}},
  async acquire({holder}){
   await isReady;const t0=Date.now(),old=claims.some(x=>x.h!==holder&&t0-x.at<1500);if(old)return{acquired:false};
   const m=await seal({h:holder});clients.forEach(c=>c.live&&c.publish(topic+'/lock',m,{qos:1}));await sleep(750);
   return{acquired:!claims.some(x=>x.h!==holder&&x.at>=t0&&x.h<holder)}},
  onSnapshot(f){subs.add(f);isReady.then(()=>f(snap()));return()=>subs.delete(f)}}}}

let one=null;
Object.assign(NET,{norm,show,fresh,here,ls,invited:()=>invited,room:()=>room,keep,url:()=>here+'#'+show(room),
 leave(){ls.set('room',null);ls.set('again','1');history.replaceState(null,'',here);location.reload()},
 again(){const a=ls.get('again');ls.set('again',null);return a},
 connect:()=>one??=open(room).then(l=>l.doc)});
})();
