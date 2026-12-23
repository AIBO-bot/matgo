const E=require('../src/engine.js'),A=require('assert');
const id=(m,k)=>(m-1)*4+k;
// 원하는 상황을 직접 만들어 봄: 나머지 카드는 자동으로 채움
function mk({h0=[],h1=[],floor=[],top=[],c0=[],c1=[],...x}){const G=E.deal(0);const used=new Set([h0,h1,floor,top,c0,c1].flat()),rest=[...Array(48).keys()].filter(i=>!used.has(i));
 return Object.assign(G,{hand:[h0.slice(),h1.slice()],floor:floor.slice(),deck:[...top,...rest],cap:[c0.slice(),c1.slice()],turn:0,phase:'play',win:null,why:'',pts:0,pend:null},x)}
const run=(G,a)=>{const s=[];E.act(G,a,s);return s.map(x=>x.k)};
const base={h1:[id(7,2)]};let G;
G=mk({...base,h0:[id(1,2),id(5,2)],floor:[id(9,2)],top:[id(1,3)],c1:[id(2,2)]});A.deepEqual(run(G,{t:'card',id:id(1,2)}),['play','flip','jjok','steal']);A.equal(G.cap[0].length,3);
G=mk({...base,h0:[id(1,2),id(5,2)],floor:[id(1,1),id(9,2)],top:[id(1,3)]});A.deepEqual(run(G,{t:'card',id:id(1,2)}),['play','flip','ppeok']);A.equal(G.floor.length,4);A.equal(G.own[1],0);
// 자뻑: 피 2장
G.turn=0;G.hand[0].push(id(1,0));G.deck=G.deck.filter(i=>i!==id(1,0));G.cap[1]=[id(2,2),id(2,3),id(3,2)];G.deck=G.deck.filter(i=>!G.cap[1].includes(i));G.deck.unshift(...G.deck.splice(G.deck.indexOf(id(12,0)),1));
run(G,{t:'card',id:id(1,0)});A.equal(G.cap[1].length,1);A.equal(G.cap[0].length,6);
G=mk({...base,h0:[id(1,2),id(5,2)],floor:[id(1,1),id(1,0),id(9,2)],top:[id(1,3)],c1:[id(11,1),id(3,2)]});A.deepEqual(run(G,{t:'card',id:id(1,2),pick:id(1,0)}),['play','flip','ttadak','steal']);A.deepEqual(G.cap[1],[id(11,1)]);
G=mk({...base,h0:[id(1,1),id(1,2),id(1,3),id(5,2)],floor:[id(1,0),id(9,2)],top:[id(6,3)],c1:[id(3,2)]});A.ok(E.legal(G).some(a=>a.t==='bomb'));run(G,{t:'bomb',m:1});A.equal(G.free[0],2);A.equal(G.shake[0],1);A.equal(G.cap[0].length,5);
G=mk({...base,h0:[id(9,3),id(5,2)],floor:[id(9,2)],top:[id(6,3)]});run(G,{t:'card',id:id(9,3)});A.equal(G.floor.length,1);
G=mk({...base,h0:[id(9,3),id(5,2)],floor:[id(9,2),id(6,2)],top:[id(6,3)],c1:[id(3,2)]});A.deepEqual(run(G,{t:'card',id:id(9,3)}),['play','flip','take','take','sweep','steal']);
G=mk({...base,h0:[id(9,3)],floor:[id(9,2),id(6,2)],top:[id(6,3)],c1:[id(3,2)]});A.ok(!run(G,{t:'card',id:id(9,3)}).includes('sweep'),'마지막 장에는 싹쓸이 없음');
G=mk({...base,h0:[id(9,3),id(5,2)],floor:[id(9,2),id(6,0),id(6,2)],top:[id(6,3)]});run(G,{t:'card',id:id(9,3)});A.equal(G.phase,'pick');E.act(G,{t:'pick',id:id(6,0)});A.equal(G.turn,1);A.equal(G.cap[0].length,4);
G=mk({...base,h0:[id(9,3),id(5,2)],floor:[id(9,2),id(4,2)],top:[id(9,1)],ppk:[2,0]});run(G,{t:'card',id:id(9,3)});A.equal(G.why,'three');A.equal(G.pts,10);
// 점수
const tot=a=>E.score(a).total,pis=n=>{const o=[];for(let m=1;m<=10&&o.length<n;m++)for(const k of[2,3])if(o.length<n)o.push(id(m,k));return o};
A.equal(tot([id(1,0),id(3,0),id(8,0)]),3);A.equal(tot([id(1,0),id(3,0),id(12,0)]),2);A.equal(tot([id(1,0),id(3,0),id(8,0),id(12,0)]),4);A.equal(tot([1,3,8,11,12].map(m=>id(m,0))),15);
A.equal(tot([id(2,0),id(4,0),id(8,1)]),5);A.equal(tot([1,2,3].map(m=>id(m,1))),3);A.equal(tot([6,9,10].map(m=>id(m,1))),3);A.equal(tot([4,5,7].map(m=>id(m,1))),3);A.equal(tot([id(1,1),id(2,1),id(4,1),id(5,1),id(12,2)]),1);
A.equal(tot(pis(10)),1);A.equal(tot([...pis(8),id(9,0)]),1,'국진을 쌍피로');A.equal(tot([...pis(8),id(11,1),id(12,3)]),3);
const R=(c0,c1,x)=>E.result(mk({c0,c1,...x}),0);
A.equal(R(pis(16),[id(11,2)]).total,14,'피박');A.equal(R(pis(16),[]).total,7,'피 0장은 피박 아님');A.equal(R(pis(9).concat(id(11,1),id(12,3)),[id(10,2),id(10,3),id(11,2),id(11,3),id(5,3),id(6,3),id(7,3)].slice(0,4).filter(i=>!pis(9).includes(i))).per[0].x[0][0],'pibak');
A.equal(R([1,3,8,11].map(m=>id(m,0)).concat([1,2,3].map(m=>id(m,1))),[]).total,14,'광박');
A.equal(R([1,2,3,6,9,10].map(m=>id(m,1)),[],{go:[3,0]}).total,(8+3)*2);A.equal(R([1,2,3,6,9,10].map(m=>id(m,1)),[],{go:[0,1],shake:[1,0],carry:2}).total,64);
// 많이 돌려 보기
const st={};let mx=0,t0=Date.now();
for(let i=0;i<20000;i++){const G=E.deal(i&1);let n=0;while(G.phase!=='end'){A.ok(++n<80);const L=E.legal(G);A.ok(L.length);const a=i%3?E.quick(G):L[Math.floor(Math.random()*L.length)],C=E.copy(G);E.act(G,a,i%50?null:[]);E.act(C,a);A.deepEqual(C,G);
  if(i%20===0){A.ok(E.clean(JSON.parse(JSON.stringify(G))));A.deepEqual(E.clean(JSON.parse(JSON.stringify(G))),JSON.parse(JSON.stringify(G)))}
  const all=[...G.deck,...G.hand.flat(),...G.floor,...G.cap.flat()];A.equal(new Set(all).size,48);A.equal(all.length,48)}
 st[G.why]=(st[G.why]||0)+1;mx=Math.max(mx,G.pts)}
console.log(st,'max',mx,Date.now()-t0+'ms');
const duel=(a,b,N)=>{let w=[0,0,0],p=0;for(let i=0;i<N;i++){const G=E.deal(i&1);while(G.phase!=='end')E.act(G,G.turn?E.think(G,b):E.think(G,a));w[G.win]++;p+=G.win===0?G.pts:G.win===1?-G.pts:0}return w.join('/')+' avg '+(p/N).toFixed(1)};
// 셋이 치기
{const G=E.deal(0,1,3);A.equal(G.hand.map(h=>h.length).join(),'7,7,7');A.equal(G.floor.length,6);A.equal(G.deck.length,21)}
const mk3=x=>Object.assign(mk({}),{hand:[[],[],[]],cap:[[],[],[]],go:[0,0,0],at:[0,0,0],shake:[0,0,0],shown:[[],[],[]],ppk:[0,0,0],free:[0,0,0],gob:null},x);
{const w=pis(12),l=[id(11,2),id(11,3)];let r=E.result(mk3({cap:[w,l,[]]}),0);A.deepEqual(r.per.map(p=>p.pay),[6,3],'피박은 사람마다 따로');A.equal(r.total,9);
 r=E.result(mk3({cap:[w,l,[]],go:[0,0,1],gob:2}),0);A.deepEqual(r.per.map(p=>p.pay),[0,9],'고박은 혼자 다 냄')
 const G=mk3({hand:[[id(1,2),id(5,2)],[id(7,2)],[id(7,3)]],floor:[id(9,2)],cap:[[],[id(2,2),id(2,3)],[id(3,2)]]}),u=new Set([...G.hand.flat(),...G.floor,...G.cap.flat(),id(1,3)]);G.deck=[id(1,3),...[...Array(48).keys()].filter(i=>!u.has(i))];run(G,{t:'card',id:id(1,2)});A.deepEqual(G.cap.map(c=>c.length),[4,1,0],'쪽이면 둘에게서 1장씩');A.equal(G.turn,1)}
const s3={},w3=[0,0,0,0];for(let i=0;i<8000;i++){const G=E.deal(i%3,1,3);let n=0;while(G.phase!=='end'){A.ok(++n<90);const L=E.legal(G);A.ok(L.length);const a=i%3?E.quick(G):L[Math.floor(Math.random()*L.length)],C=E.copy(G);E.act(G,a);E.act(C,a);A.deepEqual(C,G);if(i%20===0)A.deepEqual(E.clean(JSON.parse(JSON.stringify(G))),JSON.parse(JSON.stringify(G)));A.equal(new Set([...G.deck,...G.hand.flat(),...G.floor,...G.cap.flat()]).size,48)}
 s3[G.why]=(s3[G.why]||0)+1;w3[G.win]++;const p=E.pays(G);A.equal(p.reduce((a,b)=>a+b,0),0);if(!E.draw(G))A.equal(p[G.win],G.pts)}
console.log('3명',s3,w3);
{const w=[0,0,0,0];for(let i=0;i<2000;i++){const G=E.deal(i%3,1,3);while(G.phase!=='end')E.act(G,E.think(G,G.turn?0:1));w[G.win]++}console.log('3명: 보통 1 vs 쉬움 2',w)}
{const w=[0,0,0,0],t=Date.now();let m=0;for(let i=0;i<9;i++){const G=E.deal(i%3,1,3);while(G.phase!=='end'){const t=Date.now();E.act(G,E.think(G,G.turn?1:2));m=Math.max(m,Date.now()-t)}w[G.win]++}console.log('3명: 어려움 1 vs 보통 2',w,'최대',m+'ms')}
console.log('보통 vs 쉬움',duel(1,0,3000));
