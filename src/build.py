# src/ 를 합쳐 설치형 웹앱(site/)을 만듦. 실행: python3 src/build.py  (아이콘은 site/에 이미 있는 것을 씀)
import json,hashlib,pathlib,re
R=pathlib.Path(__file__).resolve().parents[1];P=R/'src';S=R/'site';S.mkdir(exist_ok=True)
s=(P/'page.html').read_text()
for k,f in {'/*CSS*/':'style.css','/*ENGINE*/':'engine.js','/*I18N*/':'i18n.js','/*ART*/':'art.js','/*APP*/':'app.js'}.items():
    assert s.count(k)==1;s=s.replace(k,(P/f).read_text())
(S/'index.html').write_text(s);(S/'net.js').write_text((P/'net.js').read_text());(S/'.nojekyll').write_text('')
for f in ('mqtt.min.js','mqtt.LICENSE.txt'):(S/f).write_bytes((P/'vendor'/f).read_bytes())
icon=lambda n,**k:{"src":f"icon-{n}.png","sizes":f"{n}x{n}","type":"image/png",**k}
(S/'manifest.webmanifest').write_text(json.dumps({"name":"맞고 Matgo","short_name":"맞고","id":"./","start_url":"./","scope":"./","display":"standalone","orientation":"portrait","lang":"ko","background_color":"#164a3c","theme_color":"#cc1f2d","icons":[icon(192),icon(512),icon(512,purpose="maskable")]},ensure_ascii=False,indent=1))
F=['index.html','net.js','mqtt.min.js','manifest.webmanifest','icon-192.png','icon-512.png','icon-180.png']
v=hashlib.sha256(b''.join((S/f).read_bytes() for f in F if (S/f).exists())).hexdigest()[:10]
# 같은 주소(aibo-bot.github.io)에 뻥카도 있으므로 matgo- 로 시작하는 저장분만 지움
(S/'sw.js').write_text("const V='matgo-"+v+"',FILES="+json.dumps(['./']+F[1:])+r""";
addEventListener('install',e=>{skipWaiting();e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)))});
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('matgo-')&&x!==V&&x!=='matgo-font').map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET')return;
 if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.host))return e.respondWith(caches.open('matgo-font').then(async c=>await c.match(e.request)||fetch(e.request).then(r=>{c.put(e.request,r.clone());return r})));
 if(u.origin!==location.origin)return;
 // 새 버전이 있으면 새 것을, 인터넷이 없으면 저장해 둔 것을 씀
 e.respondWith(fetch(e.request).then(r=>{if(r.ok){const k=r.clone();caches.open(V).then(c=>c.put(e.request,k))}return r}).catch(()=>caches.open(V).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||caches.open(V).then(c=>c.match('./')))))});
""")
print('ok',v)
