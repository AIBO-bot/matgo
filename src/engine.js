// 맞고 규칙과 컴퓨터 상대. 화면과 무관하고, 같은 판에 같은 수를 두면 항상 같은 결과가 나옴(온라인에서 두 휴대폰이 이걸로 맞춤).
const E=(()=>{
 // t: g=광 a=열끗 r=띠 p=피.  v: 피 값(쌍피 2).  s: 단/고도리 묶음
 const g={t:'g'},p={t:'p',v:1},pp={t:'p',v:2},A=(s,cup)=>({t:'a',s,cup}),B=s=>({t:'r',s});
 const D=[[g,B('hong'),p,p],[A('bird'),B('hong'),p,p],[g,B('hong'),p,p],[A('bird'),B('cho'),p,p],[A(),B('cho'),p,p],[A(),B('cheong'),p,p],[A(),B('cho'),p,p],[g,A('bird'),p,p],[A('',true),B('cheong'),p,p],[A(),B('cheong'),p,p],[g,pp,p,p],[g,A(),B(),pp]];
 const CARDS=D.flatMap((r,i)=>r.map((c,k)=>({...c,m:i+1,k}))),CUP=32,RAIN=44;
 // 사람 수마다 다른 것: 손패, 바닥, 나는 점수, 총통·3뻑 점수, 피박 기준. 비기면 win에 사람 수를 넣음(0,1,(2)는 자리 번호)
 const RULE={2:{hand:10,floor:8,win:7,big:10,pibak:7},3:{hand:7,floor:6,win:3,big:3,pibak:5}};
 const N=G=>G.hand.length,rule=G=>RULE[N(G)],draw=G=>G.win===N(G),others=(G,q)=>[...G.hand.keys()].filter(i=>i!==q);
 const mon=id=>(id>>2)+1,of=(a,m)=>a.filter(i=>mon(i)===m);
 const rnd=n=>Math.floor(Math.random()*n),shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
 const months=a=>{const c=Array(13).fill(0);for(const i of a)c[mon(i)]++;return c};
 const four=a=>months(a).indexOf(4);
 function deal(first,carry=1,n=2){
  const R=RULE[n],each=f=>Array.from({length:n},f);
  for(;;){const d=shuffle(CARDS.map((_,i)=>i)),hand=each(()=>d.splice(0,R.hand)),floor=d.splice(0,R.floor),ch=hand.map(h=>four(h)>0);
   if(four(floor)>0||ch.filter(x=>x).length>1)continue;
   const z=()=>each(()=>0),G={deck:d,hand,floor,cap:each(()=>[]),turn:first,first,phase:'play',pend:null,go:z(),at:z(),shake:z(),shown:each(()=>[]),ppk:z(),own:{},free:z(),carry,win:null,why:'',pts:0,gob:null};
   if(ch.includes(true))end(G,ch.indexOf(true),'chong');
   return G}}
 // ---- 점수
 function tally(cap,cupPi){
  let gw=0,rain=0,an=0,rb=0,pi=0;const s={bird:0,hong:0,cho:0,cheong:0};
  for(const id of cap){const c=CARDS[id];
   if(c.t==='g'){gw++;if(id===RAIN)rain=1}
   else if(c.t==='a'){if(c.cup&&cupPi){pi+=2;continue}an++;if(c.s)s[c.s]++}
   else if(c.t==='r'){rb++;if(c.s)s[c.s]++}else pi+=c.v}
  const it=[],add=(k,n)=>it.push({k,n});
  if(gw===5)add('g5',15);else if(gw===4)add('g4',4);else if(gw===3)rain?add('g3r',2):add('g3',3);
  if(s.bird===3)add('bird',5);if(an>4)add('an',an-4);
  for(const k of['hong','cheong','cho'])if(s[k]===3)add(k,3);
  if(rb>4)add('rb',rb-4);if(pi>9)add('pi',pi-9);
  return{gw,an,rb,pi,s,it,cupPi:!!cupPi,total:it.reduce((a,b)=>a+b.n,0)}}
 function score(cap){const a=tally(cap,false);if(!cap.includes(CUP))return a;const b=tally(cap,true);return a.total>b.total?a:b}
 // 지금 w가 이기면 몇 점인지. 국진(9월 열끗)은 이긴 사람에게 유리한 쪽으로 셈.
 // x=모두에게 곱하는 것, per=진 사람마다 따로 곱하는 것과 낼 점수. 셋이 칠 때 고를 한 사람이 지면 남의 몫까지 냄(고박)
 function result(G,w){
  const two=N(G)===2,L=others(G,w),lose=L.map(q=>tally(G.cap[q],true)),one=c=>{const s=tally(G.cap[w],c),x=[],base=s.total+G.go[w];
   if(G.go[w]>2)x.push(['go',2**(G.go[w]-2)]);
   if(s.an>6)x.push(['meong',2]);
   if(G.shake[w])x.push(['shake',2**G.shake[w]]);
   if(G.carry>1)x.push(['carry',G.carry]);
   const all=x.reduce((a,b)=>a*b[1],base),per=L.map((q,i)=>{const y=[],l=lose[i];
    if(s.pi>9&&l.pi>0&&l.pi<=rule(G).pibak)y.push(['pibak',2]);
    if(s.gw>2&&!l.gw)y.push(['gwangbak',2]);
    if(two&&G.go[q])y.push(['gobak',2]);
    const n=y.reduce((a,b)=>a*b[1],all);return{q,x:y,n,pay:n}}),total=per.reduce((a,p)=>a+p.n,0);
   if(!two&&G.gob!==null&&G.gob!==w)per.forEach(p=>p.pay=p.q===G.gob?total:0);
   return{s,go:G.go[w],x,per,total}};
  const a=one(false);if(!G.cap[w].includes(CUP))return a;const b=one(true);return a.total>b.total?a:b}
 // 끝난 판에서 자리마다 얻거나 잃은 점수
 function pays(G){const o=G.hand.map(()=>0);if(G.phase!=='end'||draw(G))return o;const w=G.win;
  if(G.why==='stop')for(const p of result(G,w).per)o[p.q]-=p.pay;else for(const q of others(G,w))o[q]-=rule(G).big*G.carry;
  o[w]=-o.reduce((a,b)=>a+b,0);return o}
 function end(G,w,why){G.phase='end';G.win=w;G.why=why;G.pend=null;G.pts=w===N(G)?0:pays(G)[w]}
 // ---- 한 수
 const snap=G=>({deck:G.deck.slice(),hand:G.hand.map(h=>h.slice()),floor:G.floor.slice(),cap:G.cap.map(h=>h.slice())});
 const rm=(a,id)=>{const i=a.indexOf(id);if(i<0)throw Error('no card '+id);a.splice(i,1)};
 const take=(G,q,ids)=>{for(const i of ids){rm(G.floor,i);G.cap[q].push(i)}};
 const isLast=(G,q)=>!G.hand[q].length&&!G.free[q];
 function legal(G){
  const q=G.turn,h=G.hand[q],o=[];
  if(G.phase==='end')return o;
  if(G.phase==='go')return[{t:'go'},{t:'stop'}];
  if(G.phase==='pick')return G.pend.opts.map(id=>({t:'pick',id}));
  const cnt=months(h),seen=new Set();
  for(const id of h){const m=mon(id),f=of(G.floor,m);
   if(cnt[m]===3&&f.length===1&&!seen.has(m)){seen.add(m);o.push({t:'bomb',m})}
   if(f.length===2)for(const x of f)o.push({t:'card',id,pick:x});
   else{o.push({t:'card',id});if(cnt[m]===3&&!f.length&&!G.shown[q].includes(m))o.push({t:'card',id,shake:1})}}
  if(G.free[q])o.push({t:'flip'});
  return o}
 // steps에 배열을 주면 화면에 보여 줄 장면을 차례로 담음
 function act(G,a,steps){
  const q=G.turn,say=(k,x)=>steps&&steps.push({k,q,...x,...snap(G)});
  if(G.phase==='go'){
   if(a.t==='go'){G.go[q]++;G.at[q]=score(G.cap[q]).total;G.gob=q;G.phase='play';G.turn=(q+1)%N(G);say('go',{n:G.go[q]})}
   else if(a.t==='stop'){end(G,q,'stop');say('stop')}else throw Error('bad');
   return G}
  if(G.phase==='pick'){
   if(!G.pend.opts.includes(a.id))throw Error('bad');
   const{id,steal}=G.pend;take(G,q,[id,a.id]);G.pend=null;G.phase='play';say('take');return close(G,q,steal,say)}
  if(G.phase!=='play')throw Error('bad');
  let steal=0,m=0,c=null,f=[];
  if(a.t==='bomb'){
   m=a.m;const ids=of(G.hand[q],m);f=of(G.floor,m);if(ids.length!==3||f.length!==1)throw Error('bad');
   for(const i of ids){rm(G.hand[q],i);G.floor.push(i)}G.free[q]+=2;G.shake[q]++;steal++;say('bomb',{ids});
  }else if(a.t==='card'){
   c=a.id;if(!G.hand[q].includes(c))throw Error('bad');m=mon(c);f=of(G.floor,m);
   if(f.length===2&&!f.includes(a.pick))throw Error('bad');
   if(a.shake){const ids=of(G.hand[q],m);if(ids.length!==3||f.length||G.shown[q].includes(m))throw Error('bad');G.shown[q].push(m);G.shake[q]++;say('shake',{ids})}
   rm(G.hand[q],c);G.floor.push(c);say('play',{id:c});
  }else if(a.t==='flip'){if(!G.free[q])throw Error('bad');G.free[q]--}
  else throw Error('bad');
  const last=isLast(G,q),x=G.deck.shift(),xm=mon(x);
  const stack=mm=>{const s=G.own[mm]===q?2:1;delete G.own[mm];steal+=s;return s};
  const fx=of(G.floor,xm);G.floor.push(x);say('flip',{id:x});
  if(c!==null&&xm===m){
   if(!f.length){take(G,q,[c,x]);if(!last)steal++;say('jjok')}
   else if(f.length===1){G.own[m]=q;G.ppk[q]++;say('ppeok');if(G.ppk[q]===3){end(G,q,'three');say('three');return G}}
   else{take(G,q,[c,x,...f]);if(!last)steal++;say('ttadak')}
   return close(G,q,steal,say)}
  if(a.t==='bomb'){take(G,q,of(G.floor,m));say('take')}
  else if(c!==null){
   if(f.length===1){take(G,q,[c,f[0]]);say('take')}
   else if(f.length===2){take(G,q,[c,a.pick]);say('take')}
   else if(f.length===3){const s=stack(m);take(G,q,[c,...f]);say('stack',{own:s===2})}}
  if(fx.length===1){take(G,q,[x,fx[0]]);say('take')}
  else if(fx.length===3){const s=stack(xm);take(G,q,[x,...fx]);say('stack',{own:s===2})}
  else if(fx.length===2){
   if(CARDS[fx[0]].t==='p'&&CARDS[fx[1]].t==='p'&&CARDS[fx[0]].v===CARDS[fx[1]].v){take(G,q,[x,fx[0]]);say('take')}
   else{G.phase='pick';G.pend={id:x,opts:fx,steal};return G}}
  return close(G,q,steal,say)}
 function close(G,q,steal,say){
  const last=isLast(G,q);
  if(!G.floor.length&&!last){steal++;say('sweep')}
  if(steal){const got=[];for(const r of others(G,q)){const o=G.cap[r],ids=o.filter(i=>CARDS[i].t==='p').sort((a,b)=>CARDS[a].v-CARDS[b].v||a-b).slice(0,steal);
   for(const i of ids){rm(o,i);G.cap[q].push(i);got.push(i)}}if(got.length)say('steal',{ids:got})}
  const s=score(G.cap[q]).total;
  if(s>=rule(G).win&&s>G.at[q]){if(last){end(G,q,'stop');say('stop')}else G.phase='go';return G}
  G.turn=(q+1)%N(G);if(!G.deck.length){end(G,N(G),'none');say('none')}
  return G}
 const copy=G=>({...G,deck:G.deck.slice(),hand:G.hand.map(h=>h.slice()),floor:G.floor.slice(),cap:G.cap.map(h=>h.slice()),pend:G.pend&&{...G.pend,opts:G.pend.opts.slice()},go:G.go.slice(),at:G.at.slice(),shake:G.shake.slice(),shown:G.shown.map(h=>h.slice()),ppk:G.ppk.slice(),own:{...G.own},free:G.free.slice()});
 // ---- 컴퓨터: 자기 손패와 공개된 카드만 씀. 상대 손패와 더미는 모르는 것으로 보고 섞어서 상상함
 const worth=id=>{const c=CARDS[id];return c.t==='g'?(id===RAIN?4:5):c.t==='a'?(c.cup?4:c.s?3.4:2):c.t==='r'?(c.s?2.6:1.6):c.v*1.8};
 function gain(G,a){
  if(a.t==='pick')return worth(a.id);if(a.t==='flip')return .6;if(a.t==='bomb')return 14;
  const f=of(G.floor,mon(a.id)),w=worth(a.id);
  if(!f.length)return-w*.45+(of(G.hand[G.turn],mon(a.id)).length>1?.8:0)+(a.shake?1:0);
  if(f.length===1)return w+worth(f[0]);if(f.length===2)return w+worth(a.pick)+.4;return w+f.reduce((s,i)=>s+worth(i),0)+4}
 function quick(G,noise=.6){
  if(G.phase==='go'){const L=others(G,G.turn),o=Math.max(...L.map(q=>score(G.cap[q]).total)),n=G.hand[G.turn].length,k=N(G)===2;return{t:n>(k?3:2)&&o<(k?3:1)&&!L.some(q=>G.go[q])&&Math.random()<.6?'go':'stop'}}
  let b=null,bv=-1e9;for(const a of legal(G)){const v=gain(G,a)+Math.random()*noise;if(v>bv){bv=v;b=a}}return b}
 function dream(G,me){const H=copy(G),L=others(G,me),k=L.map(o=>H.hand[o].filter(i=>G.shown[o].includes(mon(i)))),pool=shuffle([...H.deck,...L.flatMap((o,j)=>H.hand[o].filter(i=>!k[j].includes(i)))]);
  L.forEach((o,j)=>H.hand[o]=[...k[j],...pool.splice(0,H.hand[o].length-k[j].length)]);H.deck=pool;return H}
 function deep(G,ms=260){
  const me=G.turn,L=legal(G);if(L.length===1)return L[0];
  const S=L.map(()=>0),t0=Date.now();let n=0;
  while(n<400&&(n<12||Date.now()-t0<ms)){const base=dream(G,me);
   L.forEach((a,i)=>{const H=copy(base);act(H,a);let k=0;while(H.phase!=='end'&&k++<90)act(H,quick(H,1));if(!draw(H))S[i]+=(H.win===me?3:-3)+Math.max(-40,Math.min(40,pays(H)[me]))});n++}
  const Z=S.map((x,i)=>x/n+(G.phase==='go'?0:.15*Math.min(gain(G,L[i]),10)));
  return L[Z.indexOf(Math.max(...Z))]}
 function think(G,lv){
  if(lv===2)return deep(G);
  if(lv===1)return quick(G,.8);
  const L=legal(G);if(G.phase==='go')return{t:Math.random()<.6?'go':'stop'};
  return Math.random()<.4?L[rnd(L.length)]:quick(G,3)}
 // 상대 휴대폰에서 온 판: 정해진 모양과 숫자만 통과. 48장이 맞지 않으면 null
 function clean(g){try{
  const n=(x,max=99)=>{if(!Number.isInteger(x)||x<0||x>max)throw 0;return x},L=(a,max=47)=>{if(!Array.isArray(a)||a.length>48)throw 0;return a.map(x=>n(x,max))},k=g.hand.length===3?3:2,two=(a,f)=>{if(!Array.isArray(a)||a.length!==k)throw 0;return a.map(x=>f(x))},one=(x,o)=>{if(!o.includes(x))throw 0;return x};
  const G={deck:L(g.deck),hand:two(g.hand,L),floor:L(g.floor),cap:two(g.cap,L),turn:n(g.turn,k-1),first:n(g.first,k-1),phase:one(g.phase,['play','pick','go','end']),pend:g.pend?{id:n(g.pend.id,47),opts:L(g.pend.opts),steal:n(g.pend.steal,9)}:null,go:two(g.go,n),at:two(g.at,n),shake:two(g.shake,n),shown:two(g.shown,a=>L(a,12)),ppk:two(g.ppk,n),own:{},free:two(g.free,n),carry:n(g.carry,1024),win:g.win===null?null:n(g.win,k),why:one(g.why,['','chong','three','stop','none']),pts:n(g.pts,1e7),gob:g.gob===null||g.gob===undefined?null:n(g.gob,k-1)};
  for(const m in g.own||{})G.own[n(+m,12)]=n(g.own[m],k-1);
  const all=[...G.deck,...G.hand.flat(),...G.floor,...G.cap.flat()];if(all.length!==48||new Set(all).size!==48||G.phase==='pick'&&!G.pend||G.phase==='end'&&G.win===null)throw 0;
  return G}catch{return null}}
 return{CARDS,CUP,RULE,rule,draw,others,pays,mon,of,deal,score,tally,result,legal,act,think,quick,copy,snap,clean,worth}
})();
if(typeof module!=='undefined')module.exports=E;
