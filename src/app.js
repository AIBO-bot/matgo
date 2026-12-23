{
const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)],{CARDS}=E,NET=window.NET;
const store={get(k){try{return JSON.parse(localStorage.getItem('matgo.'+k))}catch{return null}},set(k,v){try{localStorage.setItem('matgo.'+k,JSON.stringify(v))}catch{}}};
// ---- 언어: 저장한 것이 없으면 휴대폰 언어를 따름
let lang=store.get('lang');if(!TXT[lang])lang=/^(id|ms|jv|su|in)\b/i.test(navigator.language||'')?'id':'ko';
const t=(k,...a)=>{const v=TXT[lang][k];return typeof v==='function'?v(...a):v};
const iga=w=>{if(lang!=='ko')return w;const c=w.charCodeAt(w.length-1)-0xac00;return w+(c>=0&&c<11172?(c%28?'이':'가'):' 님이')};
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const FOES=['modo','utan','rima'],BIRDS=[4,12,29];
// ---- 소리
let AC,sound=store.get('sound')??true;
const beep=(...ns)=>{if(!sound)return;try{AC??=new AudioContext();if(AC.state==='suspended')AC.resume();ns.forEach((f,i)=>{const o=AC.createOscillator(),g=AC.createGain(),a=AC.currentTime+i*.085;o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(.14,a);g.gain.exponentialRampToValueAtTime(.001,a+.17);o.connect(g).connect(AC.destination);o.start(a);o.stop(a+.19)})}catch{}};
const slap=()=>{if(!sound)return;try{AC??=new AudioContext();if(AC.state==='suspended')AC.resume();const n=AC.sampleRate*.06|0,b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n)**5;const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();f.type='lowpass';f.frequency.value=1500;g.gain.value=.9;s.buffer=b;s.connect(f).connect(g).connect(AC.destination);s.start()}catch{}};
// ---- 상태. G=실제 판, V=화면에 보이는 장면, me=내 자리(혼자 하기는 0)
let mode='home',G=null,V=null,me=0,lv=0,run=0,busy=false,choose=null,spot=[],msg=()=>'',mood='idle',sheetFn=null,T=null,fast=matchMedia('(prefers-reduced-motion:reduce)').matches;
const stat=()=>store.get('stat')||{};
const wait=async ms=>{const r=run;await new Promise(f=>setTimeout(f,window.FAST?0:ms));if(r!==run)throw 'stop'};
const go=async f=>{const r=++run;busy=true;try{await f()}catch(e){if(e!=='stop')throw e;return}finally{if(r===run)busy=false}if(r===run)drain()};
const foeName=()=>mode==='duo'?T.seats[1-me].n:t(FOES[lv]);
const foeFace=()=>mode==='duo'?['utan','rima'][1-me]:FOES[lv];
// ---- 카드 48장은 한 번만 만들고 자리만 옮김
const els=CARDS.map((c,id)=>{const e=document.createElement('button');e.className='cd';e.tabIndex=-1;e.innerHTML=`<i class="fr">${ART.card(id)}</i><i class="bk">${ART.back}</i>`;e.onclick=()=>tap(id);$('#cards').append(e);return e});
let slots={};const ORDER=[1,3,11,13,2,12,0,4,10,14,5,9,6];
const kind=c=>c.t==='p'?'p':c.t;
const cardName=id=>`${t('month',CARDS[id].m)} ${t(CARDS[id].t)}`;
function dims(){const b=$('#in'),W=b.clientWidth,H=b.clientHeight,hw=Math.min((W-36)/5,H*.135/1.6),hh=hw*1.6,cw=H<700?30:35,sh=cw*1.6+24,hand=H-hh*2-14,mest=hand-32,s0=mest-sh-2,msgY=s0-28,top=52+sh;
 return{W,H,hw,hh,cw,sh,hand,mest,s0,msgY,top,s1:52,fh:msgY-top}}
function groups(q){const cap=V.cap[q],s=E.score(cap),g={g:[],a:[],r:[],p:[]};for(const i of cap)g[CARDS[i].cup&&s.cupPi?'p':CARDS[i].t].push(i);g.p.sort((a,b)=>(CARDS[b].v||2)-(CARDS[a].v||2));return{g,s}}
function strip(q,y,D,put){const{g,s}=groups(q),ks=Object.keys(g).filter(k=>g[k].length),min=lang==='id'?62:46,n=ks.reduce((a,k)=>a+g[k].length-1,0);
 let step=n?Math.min(D.cw*.62,(D.W-16-ks.length*D.cw-(ks.length-1)*9)/n):0;const w=k=>Math.max(min,D.cw+(g[k].length-1)*step);
 for(let i=0;i<12&&ks.reduce((a,k)=>a+w(k)+9,0)>D.W-7;i++)step*=.93;
 let x=8,h='';for(const k of ks){h+=`<span style="left:${x}px">${t(k)} ${k==='p'?s.pi:g[k].length}</span>`;g[k].forEach((id,i)=>put(id,x+i*step,y+20,D.cw,i));x+=w(k)+9}
 const el=$('#s'+(q===me?0:1));el.style.cssText=`top:${y}px;height:${D.sh}px`;el.innerHTML=h||`<span style="left:8px;opacity:.75">${esc(owner(q))}</span>`;return s}
function render(){
 if(mode==='home'||!V)return;const D=dims(),foe=1-me,pos=new Map();
 const put=(id,x,y,w,z,dn)=>pos.set(id,{x,y,w,z,dn});
 const s1=strip(foe,D.s1,D,put),s0=strip(me,D.s0,D,put);
 $('#cloth').style.cssText=`top:${D.top}px;height:${D.fh+28}px`;$('#msg').style.top=D.msgY+1+'px';$('#mest').style.cssText=`top:${D.mest}px;height:30px`;
 // 바닥: 달마다 한 자리
 const sw=(D.W-8)/5,rh=D.fh/3,fw=Math.min(sw-17,(rh-8)/1.6),cell=n=>({x:4+(n%5)*sw+sw/2-fw/2,y:D.top+(n/5|0)*rh+(rh-fw*1.6)/2});
 const byM={};for(const id of V.floor)if(!spot.includes(id))(byM[E.mon(id)]??=[]).push(id);
 const keep={};for(const id of V.floor)keep[E.mon(id)]=1;for(const m in slots)if(!keep[m])delete slots[m];
 for(const m in byM)if(slots[m]===undefined){const u=Object.values(slots);slots[m]=ORDER.find(o=>!u.includes(o))}
 for(const m in byM){const a=byM[m],c=cell(slots[m]),st=Math.min(12,26/Math.max(1,a.length-1));a.forEach((id,i)=>put(id,c.x+(i-(a.length-1)/2)*st,c.y+(i%2)*3,fw,20+i))}
 const dk=cell(7),sh=cell(8);V.deck.forEach((id,i)=>put(id,dk.x,dk.y-Math.min(4,(V.deck.length-1-i)*.3),fw,18-Math.min(i,17),true));
 const dn=$('#dn');dn.style.cssText=`left:${dk.x+fw/2-20}px;top:${dk.y+fw*.8-8}px;width:40px`;dn.textContent=t('deck',V.deck.length);dn.hidden=!V.deck.length;
 V.hand[foe].forEach(id=>put(id,12,8,20,0,true));
 const mine=V.hand[me].slice().sort((a,b)=>a-b),r1=Math.min(5,mine.length),live=ready()&&G.phase==='play'&&!choose;
 mine.forEach((id,i)=>{const row=i<5?0:1,n=row?mine.length-5:r1,col=i%5;put(id,(D.W-(n*D.hw+(n-1)*5))/2+col*(D.hw+5),D.hand+2+row*(D.hh+5),D.hw,30+i)});
 // 크게 보여 줄 카드
 if(spot.length){const one=spot.length===1,w=one?fw*1.12:Math.min(84,(D.W-40)/spot.length-8);spot.forEach((id,i)=>one?put(id,sh.x-2,sh.y-4,w,120):put(id,D.W/2+(i-spot.length/2)*(w+8)+4,D.top+D.fh/2-w*.8,w,120+i))}
 for(const[id,p]of pos){const e=els[id],opts=choose?choose.opts.includes(id):ready()&&G.phase==='pick'&&G.pend.opts.includes(id),mineH=live&&V.hand[me].includes(id),hit=opts||mineH&&E.of(V.floor,E.mon(id)).length>0;
  e.style.transform=`translate(${p.x}px,${p.y}px) scale(${p.w/100})`;e.style.zIndex=p.z;
  const pickable=choose||ready()&&G.phase==='pick',tapable=opts||mineH||choose&&V.hand[me].includes(id);
  e.className='cd'+(p.dn?' dn':'')+(tapable?' tap':'')+(hit?' hit':'')+(pickable&&V.floor.includes(id)&&!opts?' off':'');
  e.style.opacity=p.w===20?0:1;e.tabIndex=tapable?0:-1;if(tapable)e.setAttribute('aria-label',cardName(id));else e.removeAttribute('aria-label')}
 // 글자
 $('#oface').innerHTML=ART.face(foeFace(),mood);
 const extra=q=>[G.go[q]?t('gocnt',G.go[q]):'',mult(q)>1?t('x',mult(q)):''].filter(Boolean).join(' ');
 $('#who').innerHTML=`<b>${esc(foeName())}</b> <span class="big">${t('pts',s1.total)}</span><div>${t('left',V.hand[foe].length)} ${extra(foe)}</div>`;
 $('#mest').innerHTML=`<span class="big">${t('you')} ${t('pts',s0.total)}</span><span>${extra(me)}</span><span style="margin-left:auto">${mode==='duo'?t('wl',T.wins[me],T.wins[foe]):''}</span>`;
 $('#msg').textContent=msg();
 const f=$('#flip');f.hidden=!(live&&G.free[me]&&!sheetFn);f.style.top=D.mest-6+'px'}
const mult=q=>G.phase==='end'||!G?1:2**G.shake[q]*G.carry;
const owner=q=>t('mycards',q===me?(lang==='ko'?'내가':t('you')):iga(foeName()));
const ready=()=>G&&!busy&&G.turn===me&&G.phase!=='end'&&(mode==='solo'||mode==='duo');
// ---- 아래에서 올라오는 선택창
function sheet(f){sheetFn=f;const s=$('#sheet');if(!f){s.hidden=true;return}const{h,p,b}=f();s.innerHTML=`<h2>${h}</h2>`+p.map(x=>`<p>${x}</p>`).join('');for(const[label,fn,alt]of b){const e=document.createElement('button');e.className='pill'+(alt?' alt':'');e.textContent=label;e.onclick=()=>{sheet(null);fn()};s.append(e)}s.hidden=false}
async function banner(x){const b=$('#ban'),D=dims();b.style.top=D.top+D.fh/2-38+'px';b.innerHTML=`<span>${x}</span>`;b.classList.add('on');try{await wait(950)}finally{b.classList.remove('on')}}
// ---- 한 장면씩 보여 주기
async function play(steps){
 for(const s of steps){const mineQ=s.q===me;V={deck:s.deck,hand:s.hand,floor:s.floor,cap:s.cap};spot=[];
  if(s.k==='shake'){spot=s.ids;msg=()=>t('b_shake');render();beep(440,550,660);await banner(t('b_shake'));continue}
  if(s.k==='bomb'){render();slap();await banner(t('b_bomb'));continue}
  if(s.k==='play'){render();slap();await wait(430);continue}
  if(s.k==='flip'){spot=[s.id];render();slap();await wait(620);continue}
  if(s.k==='take'){render();beep(520);await wait(380);continue}
  if(s.k==='steal'){msg=()=>t('b_steal',s.ids.length);mood=mineQ?'sad':'happy';render();beep(660,880);await wait(700);continue}
  if(s.k==='none')continue;
  const good={jjok:1,ttadak:1,sweep:1,stack:1}[s.k];mood=s.k==='ppeok'?(mineQ?'happy':'sad'):good?(mineQ?'sad':'happy'):mood;
  render();if(s.k==='ppeok')beep(220,180);else beep(523,659,784);
  await banner(s.k==='stack'&&s.own?t('b_own'):t('b_'+s.k,s.n))}
 spot=[];V=E.snap(G);render()}
async function next(){
 V=E.snap(G);spot=[];choose=null;
 if(G.phase==='end')return finish();
 if(G.turn===me){
  const only=G.phase==='play'&&!G.hand[me].length;
  if(only){await wait(400);return perform({t:'flip'})}
  busy=false;mood='idle';msg=()=>G.phase==='pick'?t('choose'):choose?t('choose'):G.hand[me].some(i=>E.of(G.floor,E.mon(i)).length)?t('mine'):t('mine0');
  render();if(G.phase==='go')askGo();else if(mode==='duo'){beep(660);navigator.vibrate?.(40)}
  return}
 mood='think';msg=()=>t('wait',foeName());render();
 if(mode==='duo')return;
 await wait(G.phase==='play'?650:350);const a=E.think(G,lv);await perform(a)}
async function perform(a){
 busy=true;choose=null;sheet(null);const steps=[],mineQ=G.turn===me;E.act(G,a,steps);
 if(mode==='duo'&&mineQ)push(a);else save();
 await play(steps);return next()}
const mineDo=a=>{if(ready())go(()=>perform(a))};
function askGo(){const r=E.result(G,me);sheet(()=>({h:t('goq',r.s.total),p:[t('god'),t('godx')],b:[[t('stopb',r.total),()=>mineDo({t:'stop'})],[t('gob',G.go[me]+1),()=>mineDo({t:'go'}),1]]}))}
function tap(id){
 if(!ready()||sheetFn)return;
 if(G.phase==='pick')return G.pend.opts.includes(id)&&mineDo({t:'pick',id});
 if(choose){if(choose.opts.includes(id))return mineDo({t:'card',id:choose.id,pick:id});if(!G.hand[me].includes(id))return;const same=choose.id===id;choose=null;if(same)return render()}
 if(!G.hand[me].includes(id))return;
 const m=E.mon(id),L=E.legal(G),mineL=L.filter(a=>a.id===id&&a.t==='card'),bomb=L.find(a=>a.t==='bomb'&&a.m===m),shake=mineL.find(a=>a.shake),plain=mineL.filter(a=>!a.shake);

 if(bomb)return sheet(()=>({h:t('bombq'),p:[t('bombd')],b:[[t('bomby'),()=>mineDo(bomb)],[t('bombn'),()=>mineDo(plain[0]),1],[t('cancel'),()=>render(),1]]})),render();
 if(shake)return sheet(()=>({h:t('shakeq'),p:[t('shaked')],b:[[t('shakey'),()=>mineDo(shake)],[t('shaken'),()=>mineDo(plain[0]),1],[t('cancel'),()=>render(),1]]})),render();
 if(plain.length===2){const[a,b]=plain.map(x=>CARDS[x.pick]);if(!(a.t==='p'&&b.t==='p'&&a.v===b.v)){choose={id,opts:plain.map(x=>x.pick)};beep(440);return render()}}
 mineDo(plain[0])}
$('#flip').onclick=()=>mineDo({t:'flip'});
// ---- 끝
let counted=false;
async function finish(){
 const w=G.win,won=w===me;msg=()=>w===2?t('draw'):won?t('win'):t('lose');mood=w===2?'idle':won?'sad':'happy';render();
 if(mode==='solo'&&!counted){counted=true;const s=stat(),k=FOES[lv],x=s[k]||{w:0,l:0,p:0};if(w!==2){won?x.w++:x.l++;x.p+=won?G.pts:-G.pts}s[k]=x;store.set('stat',s);save()}
 w===2?beep(330,330):won?beep(523,659,784,1047):beep(392,330,262);await wait(900);over()}
function over(){
 const w=G.win,won=w===me,d=$('#over');let h=`<div class="f">${ART.face(foeFace(),w===2?'idle':won?'sad':'happy')}</div><h2>${w===2?t('draw'):won?t('win'):t('lose')}</h2>`;
 if(w===2)h+=`<p>${t('drawd')}</p>`;else{h+='<table>';const row=(a,b)=>h+=`<tr><td>${a}</td><td>${b}</td></tr>`;
  if(G.why==='stop'){const r=E.result(G,w);r.s.it.forEach(i=>row(t(i.k),t('pts',i.n)));if(r.go)row(t('goadd',r.go),'+'+r.go);r.x.forEach(([k,n])=>row(t(k==='carry'?'carryx':k),t('x',n)))}
  else{h=h.replace('<table>',`<p>${t(G.why)}</p><table>`);row(t('fixed'),t('pts',10));if(G.carry>1)row(t('carryx'),t('x',G.carry))}
  h+=`<tr class="tot"><td>${t('total')}</td><td>${t('pts',G.pts)}</td></tr></table>`}
 const x=mode==='duo'?{w:T.wins[me],l:T.wins[1-me],p:T.pts[me]-T.pts[1-me]}:stat()[FOES[lv]]||{w:0,l:0,p:0};
 h+=`<p>${t('wl',x.w,x.l)}, ${t('sum',x.p)}</p><button class="pill" id="again">${t('again')}</button><button class="pill alt" id="ohome">${t('home')}</button>`;
 d.innerHTML=h;$('#again').onclick=()=>{d.close();mode==='duo'?rematch():begin(lv,E.deal(w===2?G.first:w,w===2?Math.min(G.carry*2,64):1))};$('#ohome').onclick=()=>{d.close();home()};if(!d.open)d.showModal()}
$('#over').addEventListener('cancel',e=>e.preventDefault());
// ---- 화면 바꾸기
const save=()=>{if(mode==='solo')store.set('game',G&&G.phase!=='end'?{G,lv}:null)};
const saved=()=>{const s=store.get('game');if(!s)return null;const g=E.clean(s.G);return g&&[0,1,2].includes(s.lv)&&g.phase!=='end'?{G:g,lv:s.lv}:null};
const only=q=>{for(const x of['#home','#lobby','#play'])$(x).hidden=x!==q};
const closeAll=()=>$$('dialog[open]').forEach(d=>d.close());
function home(){run++;busy=false;mode='home';sheet(null);only('#home');const s=stat();
 $('#foes').innerHTML=FOES.map((k,i)=>`<button data-i="${i}">${ART.face(k)}<b>${t(k)}</b><i>${t(k+'l')}</i><small>${s[k]?t('rec',s[k].w,s[k].l,s[k].p):t(k+'d')}</small></button>`).join('');$('#resume').hidden=!saved()}
async function intro(){slots={};choose=null;spot=[];sheet(null);mood='happy';
 // 더미에 모였다가 나눠 주는 모습
 V={deck:[...G.deck,...G.hand[0],...G.hand[1],...G.floor],hand:[[],[]],floor:[],cap:[[],[]]};msg=()=>G.first===me?t('firstme'):t('first',iga(foeName()));render();await wait(350);
 V=E.snap(G);slap();render();if(G.carry>1){const m=msg;msg=()=>t('carry',G.carry);render();await wait(1500);msg=m;render()}await wait(1300)}
function begin(l,g){closeAll();mode='solo';lv=l;me=0;G=g;counted=false;only('#play');save();go(async()=>{await intro();await next()})}
$('#foes').onclick=e=>{const b=e.target.closest('button');if(b)begin(+b.dataset.i,E.deal(Math.random()*2|0))};
$('#resume').onclick=()=>{const s=saved();if(!s)return home();mode='solo';lv=s.lv;me=0;G=s.G;counted=false;slots={};only('#play');go(next)};
// ---- 온라인: 문서 하나에 자리 둘과 판을 둠. 차례인 사람만 쓰므로 겹치지 않음. 받은 쪽은 같은 수를 직접 두어 보고 결과가 같은지 확인
const BLANK={seq:0,seats:[null,null],wins:[0,0],pts:[0,0],G:null,ev:null};
let ref=null,seq=-1,inbox=[],sending=Promise.resolve(),slow,note=null;
const dev=store.get('dev')||Array.from(crypto.getRandomValues(new Uint8Array(9)),x=>x.toString(36)).join('');store.set('dev',dev);
const tidy=x=>String(x??'').replace(/[<>&"'`]/g,'').trim().slice(0,8),num=x=>Math.max(0,Math.min(1e9,Math.floor(Number(x))||0)),J=x=>JSON.parse(JSON.stringify(x));
const read=d=>{d=d||{};const st=i=>{const x=d.seats?.[i];return x?.d?{d:String(x.d),n:tidy(x.n)||t('foe')}:null},r={seq:num(d.seq),seats:[st(0),st(1)],wins:[num(d.wins?.[0]),num(d.wins?.[1])],pts:[num(d.pts?.[0]),num(d.pts?.[1])],G:d.G?E.clean(d.G):null,ev:d.ev&&typeof d.ev==='object'?d.ev:null};if(!r.seats[0]||!r.seats[1])r.G=null;return r};
const seatOf=x=>x.seats.findIndex(s=>s?.d===dev);
const lost=()=>{note='lost';if(mode==='duo'){msg=()=>t('lost');render()}else if(mode==='lobby')lobby()};
function write(x){T=x;seq=x.seq;const body=J(x);sending=sending.then(async()=>{for(let i=0;;i++){try{return await ref.set(body)}catch(e){if(i>5){lost();throw e}await new Promise(f=>setTimeout(f,700*(i+1)))}}});sending.catch(()=>{});return sending}
function push(a){const wins=T.wins.slice(),pts=T.pts.slice();if(G.phase==='end'&&G.win<2){wins[G.win]++;pts[G.win]+=G.pts}write({...T,seq:T.seq+1,wins,pts,G:J(G),ev:{by:me,a}})}
async function locked(f){for(let i=0;i<8;i++){const l=await ref.acquire({holder:dev});if(l.acquired){const s=await ref.get(),x=f(read(s.data()));if(x)await write(x);else{T=read(s.data());seq=T.seq}return x}await new Promise(r=>setTimeout(r,600))}throw Error('lock')}
const dealt=(x,g)=>({...x,seq:x.seq+1,G:g,ev:{start:1,by:seatOf(x)},...(g.phase==='end'?(()=>{const w=x.wins.slice(),p=x.pts.slice();w[g.win]++;p[g.win]+=g.pts;return{wins:w,pts:p}})():{})});
function openDuo(){run++;busy=false;mode='lobby';note=null;only('#lobby');$('#lerr').textContent='';
 if(!NET.room())return lobby();if(T)return arrive();lobby();if(ref)return;
 clearTimeout(slow);slow=setTimeout(()=>{if(!T){note='l_slow';if(mode==='lobby')lobby()}},10000);
 NET.connect().then(d=>{ref=d;d.onSnapshot(s=>{clearTimeout(slow);note=null;const x=read(s.data());if(T&&x.seq<=T.seq)return;inbox.push(x);drain()})}).catch(lost)}
function drain(){
 if(busy||!inbox.length)return;inbox.sort((a,b)=>a.seq-b.seq);
 while(inbox.length&&T&&inbox[0].seq<=T.seq)inbox.shift();if(!inbox.length)return;
 if(mode!=='duo'){T=inbox.pop();inbox=[];seq=T.seq;if(mode==='lobby')arrive();return}
 const i=inbox.findIndex(x=>x.seq===T.seq+1),x=i>=0?inbox.splice(i,1)[0]:inbox.pop();if(i<0)inbox=[];
 const step=x.seq===T.seq+1&&seatOf(x)===me&&x.G&&x.ev,old=T;T=x;seq=x.seq;
 if(step&&x.ev.start)return start();
 if(step&&x.ev.a&&old.G&&x.ev.by===1-me&&old.G.turn===1-me){const g=E.copy(old.G),steps=[];let ok=false;try{E.act(g,x.ev.a,steps);ok=JSON.stringify(E.clean(J(g)))===JSON.stringify(x.G)}catch{}
  if(ok){G=E.copy(x.G);return void go(async()=>{await play(steps);await next()})}}
 arrive()}
function start(){closeAll();mode='duo';me=seatOf(T);G=E.copy(T.G);only('#play');go(async()=>{beep(523,659);await intro();await next()})}
function arrive(){me=seatOf(T);if(me<0||!T.G){mode='lobby';run++;busy=false;sheet(null);if($('#over').open)$('#over').close();only('#lobby');return lobby()}
 if(T.ev?.start)return start();closeAll();mode='duo';G=E.copy(T.G);slots={};sheet(null);only('#play');go(next)}
function lobby(){const room=NET.room(),on=(q,v)=>$(q).hidden=!v,seat=T?seatOf(T):-1,ok=room&&T,free=ok&&T.seats.some(x=>!x),l2=ok&&seat<0&&free,l3=ok&&seat>=0,l4=ok&&seat<0&&!free;
 on('#l1',!room);on('#l2',l2);on('#l3',l3);on('#l4',l4);on('#clear',l3||l4);on('#other',room);
 const other=T?.seats.find(x=>x);
 $('#lmsg').textContent=!room?t('l_room'):note?t(note):!T?t('l_look'):l2?(other?t('l_wait1',iga(other.n)):t('l_sitd')):l3?t('l_wait2'):t('l_full');
 if(l2&&!$('#nm').value)$('#nm').value=store.get('name')||'';
 if(l3){$('#seats').innerHTML=T.seats.map(x=>`<div class="${x?'':'no'}">${x?esc(x.n):t('l_empty')}</div>`).join('');$('#code').textContent=t('l_mycode',NET.show(room))}
 if(l4)$('#l4').innerHTML=T.seats.map((x,i)=>`<button class="pill" data-i="${i}">${esc(t('l_as',x.n))}</button>`).join('')}
const guard=async(b,f)=>{b.disabled=true;$('#lerr').textContent='';try{await f()}catch{$('#lerr').textContent=t('l_err')}finally{b.disabled=false}};
$('#duo').onclick=()=>{beep(520);openDuo()};
$('#rnew').onclick=()=>{NET.keep(NET.fresh());openDuo()};
$('#rjoin').onclick=()=>{const v=$('#rcode').value,c=NET.norm(v.includes('#')?v.split('#').pop():v);if(!c)return $('#lerr').textContent=t('l_bad');NET.keep(c);openDuo()};
$('#sit').onclick=e=>{const n=tidy($('#nm').value);if(!n){$('#lerr').textContent=t('l_needname');return $('#nm').focus()}store.set('name',n);
 guard(e.currentTarget,async()=>{await locked(x=>{if(seatOf(x)>=0)return null;const i=x.seats.findIndex(s=>!s);if(i<0)return null;const seats=x.seats.slice();seats[i]={d:dev,n};x={...x,seats,G:null,ev:null};
  return seats[0]&&seats[1]?dealt({...x,wins:[0,0],pts:[0,0]},E.deal(Math.random()*2|0)):{...x,seq:x.seq+1}});arrive()})};
$('#l4').onclick=e=>{const b=e.target.closest('button');if(b)guard(b,async()=>{const i=+b.dataset.i;await locked(x=>{if(!x.seats[i])return null;const seats=x.seats.slice();seats[i]={...seats[i],d:dev};return{...x,seats,seq:x.seq+1,ev:{seat:1,by:i}}});arrive()})};
$('#clear').onclick=e=>guard(e.currentTarget,async()=>{await locked(x=>({...BLANK,seq:x.seq+1}));arrive()});
$('#other').onclick=()=>NET.leave();$('#lback').onclick=()=>home();
$('#invite').onclick=async e=>{const b=e.currentTarget,url=NET.url(),text=t('l_text');if(navigator.share)try{return await navigator.share({title:t('title'),text,url})}catch(x){if(x.name==='AbortError')return}
 try{await navigator.clipboard.writeText(text+' '+url);b.textContent=t('l_copied')}catch{b.textContent=url;b.style.fontSize='14px'}};
function rematch(){msg=()=>t('preparing');render();go(async()=>{let x;try{x=await locked(x=>!x.G||x.G.phase!=='end'?null:dealt(x,E.deal(x.G.win===2?x.G.first:x.G.win,x.G.win===2?Math.min(x.G.carry*2,64):1)))}catch{msg=()=>t('l_err');render();return over()}
  setTimeout(()=>x||T.ev?.start?(T.G?start():arrive()):arrive())})}
if(NET)NET.onbadge=off=>{clearTimeout(NET.tm);$('#net').hidden=true;if(off)NET.tm=setTimeout(()=>$('#net').hidden=false,2500)};
// ---- 규칙
const mini=a=>`<div class="mini" aria-hidden="true">${a.map(i=>`<span>${ART.card(i)}</span>`).join('')}</div>`,ID=(m,k)=>(m-1)*4+k;
const KEX={g:[0,8,28,40,44],a:[4,12,16,20,24,29,32,36,45],r:[1,5,9,13,17,25,21,33,37,46],p:[2,14,41,47]};
const SEX={g5:[0,8,28,40,44],g4:[0,8,28,40],g3:[0,8,28],bird:BIRDS,hong:[1,5,9],cheong:[21,33,37],cho:[13,17,25],an:[4,12,16,20,24],rb:[1,5,13,21,46],pi:[]};
const rules=()=>{$('#rules').innerHTML=`<h2>${t('rulesl')}</h2>`+t('rh').map(([h,b])=>`<h3>${h}</h3>`+(b==='KINDS'?Object.keys(KEX).map(k=>`<div class="ln"><b>${t('kd')[k]}</b>${mini(KEX[k])}</div>`).join(''):b==='SCORE'?Object.keys(SEX).map(k=>`<div class="ln"><b>${t('sc')[k]}</b>${mini(SEX[k])}</div>`).join(''):b==='MONTHS'?t('plants').map((p,i)=>`<div class="ln mo"><span><b>${t('month',i+1)}: ${p}</b><br>${t('specials')[i]}</span>${mini([0,1,2,3].map(k=>i*4+k))}</div>`).join(''):b)).join('')+`<button class="pill" data-close>${t('close')}</button>`};
const info=q=>{if(!V)return;const{g,s}=groups(q);$('#info').innerHTML=`<h2>${esc(owner(q))}</h2>`+(Object.keys(g).filter(k=>g[k].length).map(k=>`<div class="ln"><b>${t(k)} ${k==='p'?s.pi:g[k].length}</b>${mini(g[k])}</div>`).join('')||`<p>${t('none')}</p>`)+(s.it.length?`<table>${s.it.map(i=>`<tr><td>${t(i.k)}</td><td>${t('pts',i.n)}</td></tr>`).join('')}<tr class="tot"><td>${t('total')}</td><td>${t('pts',s.total)}</td></tr></table>`:'')+`<button class="pill" data-close>${t('close')}</button>`;$('#info').showModal()};
$('#s0').onclick=()=>info(me);$('#s1').onclick=()=>info(1-me);
// ---- 설치
const ua=navigator.userAgent,ios=/iPhone|iPad|iPod/.test(ua)||/Mac/.test(ua)&&navigator.maxTouchPoints>1,kakao=/KAKAOTALK/i.test(ua),inapp=kakao||/Instagram|FBAN|FBAV|Line\/|WhatsApp/i.test(ua);
const installed=matchMedia('(display-mode:standalone)').matches||navigator.standalone===true;let later=null;
// 아이폰은 설치한 앱과 사파리의 저장 공간이 달라서, 방 코드가 든 지금 주소를 그대로 홈 화면에 담게 함
if(!ios){const l=document.createElement('link');l.rel='manifest';l.href='manifest.webmanifest';document.head.append(l)}
$('#install').hidden=installed;addEventListener('beforeinstallprompt',e=>{e.preventDefault();later=e});addEventListener('appinstalled',()=>$('#install').hidden=true);
const how=()=>{const room=NET?.room();$('#info').innerHTML=`<h2>${t('install')}</h2>`+(inapp?`<p>${t('i_in')}</p>${kakao||!ios?`<button class="pill" id="out">${t('i_out')}</button>`:''}<p>${t('i_out2')}</p>`:`<ol>${t(ios?'i_ios':'i_and').map(x=>`<li>${x}</li>`).join('')}</ol>`)+`<button class="pill alt" data-close>${t('close')}</button>`;
 const o=$('#out');if(o)o.onclick=()=>{location.href=kakao?'kakaotalk://web/openExternal?url='+encodeURIComponent(room?NET.url():NET.here):`intent://${location.host}${location.pathname}${room?'%23'+NET.show(room):''}#Intent;scheme=https;package=com.android.chrome;end`};$('#info').showModal()};
$('#install').onclick=async()=>{if(!later||inapp)return how();later.prompt();const r=await later.userChoice.catch(()=>null);later=null;if(r?.outcome==='accepted')$('#install').hidden=true};
// ---- 공통
function words(){document.documentElement.lang=lang;$$('[data-t]').forEach(e=>e.textContent=t(e.dataset.t));$('#nm').placeholder=t('l_nameph');$$('#langs button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.l===lang));$('#snd').textContent=`${t('sound')}: ${t(sound?'on':'off')}`;rules();
 if(mode==='home')home();else if(mode==='lobby')lobby();else{render();if(sheetFn)sheet(sheetFn)}}
const setLang=l=>{lang=l;store.set('lang',l);words()};
$('#langs').onclick=e=>{const b=e.target.closest('button');if(b)setLang(b.dataset.l)};$('#mlang').onclick=()=>setLang(lang==='ko'?'id':'ko');
$('#snd').onclick=()=>{sound=!sound;store.set('sound',sound);$('#snd').textContent=`${t('sound')}: ${t(sound?'on':'off')}`;beep(600)};
$('#quit').onclick=()=>{closeAll();home()};
document.addEventListener('click',e=>{const o=e.target.closest('[data-open]'),c=e.target.closest('[data-close]');if(o){const d=$('#'+o.dataset.open);d.showModal();d.scrollTop=0}if(c)c.closest('dialog').close()});
addEventListener('resize',()=>render());
$('#fan').innerHTML=[0,28,8,40,44].map((id,i)=>`<span style="transform:translateX(-50%) rotate(${(i-2)*17}deg)">${ART.card(id)}</span>`).join('');
words();
if(NET){if(NET.again()||NET.invited()&&!inapp)openDuo();else if(NET.invited()&&inapp)how()}
if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
window.DBG=()=>({G,V,me,mode,busy,T,sheet:!!sheetFn,choose});
}
