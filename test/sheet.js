global.E=require('../src/engine.js');const A=require('../src/art.js');let h='<body style="margin:8px;background:#164a3c;width:1240px"><div style="display:grid;grid-template-columns:repeat(12,96px);gap:6px">';
for(let k=0;k<4;k++)for(let m=0;m<12;m++)h+=`<div>${A.card(m*4+k)}</div>`;h+='</div><div style="display:flex">'+`<div style="width:96px">${A.back}</div>`+['modo','utan','rima'].flatMap(f=>['idle','happy','sad'].map(m=>`<div style="width:110px">${A.face(f,m)}</div>`)).join('')+'</div>';
require('fs').writeFileSync('/tmp/sheet.html',h);
