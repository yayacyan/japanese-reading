// 文法練習（#drill）和考前複習（#mock）：出題、作答、交卷、換級別、回原文
const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch();const errs=[];
 const p=await (await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'})).newPage();
 p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 const out=(...a)=>console.log(...a);
 await p.goto('http://localhost:8765/',{waitUntil:'networkidle'});
 out('home practice buttons:',await p.locator('[data-mod]').count());
 out('home soon badges left:',await p.locator('.planned .soon-badge').count());
 out('N1 stop live:',await p.locator('[data-level="n1"]:not(.soon)').count());
 // drill
 await p.click('[data-mod="drill"]');
 out('drill hash:',await p.evaluate(()=>location.hash),'questions:',await p.locator('#view-drill .q').count());
 out('every drill sentence has a bold grammar part:',await p.evaluate(()=>[...document.querySelectorAll('.dr-sent')].every(e=>e.querySelector('b'))));
 const n=await p.locator('#view-drill .q').count();
 for(let i=0;i<n;i++) await p.click(`#dq-${i} .opt >> nth=0`);
 out('drill result shown:',await p.locator('#dr-result').count(),await p.textContent('#dr-result .score'));
 await p.click('[data-drl="n1"]');
 out('N1 drill uses only N1 grammar:',await p.evaluate(()=>drSet.every(q=>G_LEVEL[q.g]==='n1')),'answers reset:',await p.evaluate(()=>Object.keys(drAns).length===0));
 await p.click('#dq-0 .opt >> nth=1');
 await p.click('#dq-0 [data-open-a]');
 out('open article from drill:',await p.evaluate(()=>location.hash));
 await p.goBack();
 out('back to drill:',await p.evaluate(()=>location.hash),await p.locator('#view-drill').isVisible());
 // mock
 await p.goto('http://localhost:8765/#mock',{waitUntil:'networkidle'});
 await p.click('[data-mkl="n3"]');
 out('mock info:',await p.textContent('.mk-info'));
 await p.click('#mk-start');
 out('timer:',await p.textContent('#mk-clock'),'furigana hidden:',await p.evaluate(()=>getComputedStyle(document.querySelector('.mk-passage rt')).display==='none'));
 out('no answers visible before hand-in:',await p.locator('#view-mock .why, #view-mock .opt.correct').count()===0);
 await p.click('#view-mock .q >> nth=0 >> .opt >> nth=0');
 out('left note:',await p.textContent('#mk-left'));
 await p.click('#mk-furi');
 out('furigana shown after toggle:',await p.evaluate(()=>getComputedStyle(document.querySelector('.mk-passage rt')).display!=='none'));
 await p.click('#mk-submit');
 out('result:',await p.textContent('#mk-result .score'),'notes:',await p.locator('#view-mock .why').count());
 await p.click('#mk-again');
 out('new set ready:',await p.locator('#mk-start').count());
 // grammar index button
 await p.goto('http://localhost:8765/#grammar',{waitUntil:'networkidle'});
 await p.click('[data-grf="n4"]');await p.click('#gr-drill');
 out('drill from grammar index, level:',await p.evaluate(()=>drLevel));
 // English
 await p.evaluate(()=>{localStorage.setItem('drw_lang',JSON.stringify('en'))});
 await p.goto('http://localhost:8765/#mock',{waitUntil:'networkidle'});
 out('en mock title:',await p.textContent('#mk-title'));
 out('errors',errs);await b.close();
})();
