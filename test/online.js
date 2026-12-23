// 사용법: node online.js [2|3|bot]  (둘이, 셋이, 둘+컴퓨터). 
// 여러 화면을 띄워 가짜 중계 서버로 온라인 대전을 끝까지 돌려 봄. 서로 다른 언어, 중간 새로고침, 끊김, 다시 하기 포함. 먼저 site/를 8123 포트로 띄워야 함
const{chromium}=require('/opt/node22/lib/node_modules/playwright'),A=require('assert');
const STUB=`window.mqtt={connect(u){const h={},c={connected:false,on(k,f){(h[k]??=[]).push(f)},emit(k,...a){(h[k]||[]).forEach(f=>f(...a))},subscribe(t,o,cb){hub('sub',{u,t,id:c.id});cb&&cb(null)},publish(t,m,o,cb){if(window.CUT){return}hub('pub',{u,t,m:[...m],r:!!o.retain}).then(()=>cb&&cb())},reconnect(){}};c.id=Math.random();(window.CL??=[]).push(c);setTimeout(()=>c.emit('connect'),30);return c}};window.DELIVER=(u,t,m,id)=>{if(!window.CUT)CL.forEach((c,i)=>{if(c.id===id)c.emit('message',t,new Uint8Array(m))})}`;
(async()=>{const MODE=process.argv[2]||'2',N3=MODE!=='2',GOAL=N3?5:8,b=await chromium.launch(),subs=[],keep={},t0=Date.now();
const mk=async l=>{const c=await b.newContext({viewport:{width:390,height:780},locale:l,hasTouch:true}),p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));
 const send=(s,m)=>setTimeout(()=>s.p.evaluate(([u,t,m,id])=>window.DELIVER?.(u,t,m,id),[s.u,s.t,m,s.id]).catch(()=>{}),10+Math.random()*40);
 await p.exposeFunction('hub',(k,x)=>{if(k==='sub'){for(const t of x.t){const s={p,u:x.u,t,id:x.id};subs.push(s);if(keep[x.u+t])send(s,keep[x.u+t])}}else{if(x.r&&!x.u.includes('emqx'))keep[x.u+x.t]=x.m;subs.filter(s=>s.u===x.u&&s.t===x.t).forEach(s=>send(s,x.m))}});
 await p.route('**/mqtt.min.js',r=>r.fulfill({contentType:'text/javascript',body:STUB}));await p.route('**/fonts.g*/**',r=>r.abort());await p.addInitScript(()=>{window.FAST=1});return p};
const a=await mk('ko-KR'),c=await mk('id-ID');await a.goto('http://localhost:8123/');await a.click('#duo');await a.click('#rnew');if(N3)await a.click('#lcount [data-n="3"]');await a.fill('#nm','김프로');await a.click('#sit');await a.waitForSelector('#invite',{state:'visible'});await a.screenshot({path:`/tmp/${MODE}l1.png`});if(MODE==='bot'){await a.click('#bots button:nth-child(2)');await a.waitForTimeout(1500)}
const url=await a.evaluate(()=>NET.url());await c.goto(url);await c.waitForSelector('#nm',{state:'visible'});await c.screenshot({path:`/tmp/${MODE}l2.png`});await c.fill('#nm','Sayang');await c.click('#sit');const all=[a,c];if(MODE==='3'){const e=await mk('ko-KR');await e.goto(url);await e.waitForSelector('#nm',{state:'visible'});await e.waitForTimeout(1500);await e.screenshot({path:'/tmp/3l5.png'});await e.fill('#nm','친구');await e.click('#sit');all.push(e)}
const st=p=>p.evaluate(()=>{const d=DBG();return{...d,over:document.querySelector('#over').open}}).catch(()=>({}));
let games=0,moves=0,reloads=0,sheets=0,cut=0;const tally=N3?[0,0,0]:[0,0];
while(games<GOAL&&Date.now()-t0<55000){
 if(all.some(p=>p.errs.length))break;
 for(const p of all){const s=await st(p);if(s.mode!=='duo'||s.busy||s.over||!s.G||s.G.phase==='end')continue;
  if(s.G.turn===s.me){const did=await p.evaluate(()=>{const s=document.querySelector('#sheet');if(!s.hidden){const b=[...s.querySelectorAll('.pill')];b[Math.random()<.7?0:Math.min(1,b.length-1)].click();return 2}const o=document.querySelector('.cd.tap.hit')||document.querySelector('.cd.tap');o?.click();return 1});moves++;sheets+=did===2}
  if(moves%37===36){await p.waitForTimeout(150);await p.reload();reloads++;moves++;await p.waitForTimeout(300);if((await st(p)).mode!=='duo'&&await p.locator('#duo').isVisible())await p.click('#duo').catch(()=>{})}
  if(moves%53===52){moves++;cut++;await p.evaluate(()=>{window.CUT=1});await p.waitForTimeout(500);await p.reload();await p.waitForTimeout(400);if(await p.locator('#duo').isVisible())await p.click('#duo').catch(()=>{})}}
 const S=await Promise.all(all.map(st)),x=S[0];
 if(S.every(s=>s.over)&&S.every(s=>s.T.seq===x.T.seq)){for(const y of S.slice(1)){A.equal(JSON.stringify(x.G),JSON.stringify(y.G));for(const k of['wins','pts','out'])A.deepEqual(x.T[k],y.T[k])}A.equal(new Set(S.map(s=>s.me)).size,S.length);A.equal(x.G.hand.length,tally.length);
  if(x.G.win<tally.length)tally[x.G.win]++;A.deepEqual(x.T.wins,tally);A.equal(x.T.pts.reduce((a,b)=>a+b),x.T.out.reduce((a,b)=>a+b));games++;
  if(games===1)for(const[i,p]of all.entries())await p.screenshot({path:`/tmp/${MODE}o${i}.png`});
  if(games===GOAL)break;
  if(games%2)await a.click('#again');else await Promise.all(all.map(p=>p.click('#again',{timeout:1500}).catch(()=>{})));await a.waitForTimeout(1200)}
 await a.waitForTimeout(25)}
const f=await Promise.all(all.map(st));if(games===GOAL){await c.click('#oseat');await a.waitForSelector('#lcount',{state:'visible',timeout:8000});console.log('인원 바꾸기 ok')}console.log(MODE,{games,moves,reloads,cut,sheets,tally,s:(Date.now()-t0)/1000,errs:all.map(p=>p.errs)});if(games<GOAL)console.log(JSON.stringify(f.map(x=>({mode:x.mode,busy:x.busy,me:x.me,over:x.over,sheet:x.sheet,seq:x.T?.seq,turn:x.G?.turn,ph:x.G?.phase}))));
await b.close()})().catch(e=>{console.error(e);process.exit(1)})
