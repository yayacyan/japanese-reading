// N2・N1 預設隱藏讀音：點詞顯示單一讀音、開關分開記住、其他級別不受影響
const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch();const errs=[];
 const p=await (await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'})).newPage();
 p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 const out=(...a)=>console.log(...a);
 const rtShown=sel=>p.evaluate(s=>{const r=document.querySelector(s);return r?getComputedStyle(r).display!=='none':'none-found'},sel);
 // N3 article: readings on by default
 await p.goto('http://localhost:8765/#read-n3a',{waitUntil:'networkidle'});
 out('n3 readings shown (expect true):',await rtShown('#passage rt'),'hint visible (expect false):',await p.locator('#furi-hint').isVisible());
 // N2 article: readings hidden by default, hint shown
 await p.goto('http://localhost:8765/#read-n2a',{waitUntil:'networkidle'});
 out('n2 readings shown (expect false):',await rtShown('#passage rt'),'hint visible (expect true):',await p.locator('#furi-hint').isVisible());
 // tap one plain word: only that reading appears
 const ruby=p.locator('#passage span.tok ruby').first();
 await ruby.click();
 out('tapped reading shown (expect true):',await ruby.evaluate(r=>getComputedStyle(r.querySelector('rt')).display!=='none'),
   'others still hidden:',await p.evaluate(()=>[...document.querySelectorAll('#passage ruby:not(.rv) rt')].every(r=>getComputedStyle(r).display==='none')));
 await ruby.click();
 out('tap again hides (expect true):',await ruby.evaluate(r=>getComputedStyle(r.querySelector('rt')).display==='none'));
 // tapping a quiz option answers, it does not reveal
 await p.locator('#q-0 .opt').first().click();
 out('option answered:',await p.locator('#q-0 .opt:disabled').count()>0);
 // the switch turns all readings on for N2 and is remembered, without changing N3
 await p.click('#furi-sw');
 out('n2 after switch on (expect true):',await rtShown('#passage rt'));
 await p.goto('http://localhost:8765/#read-n1a',{waitUntil:'networkidle'});
 out('n1 follows n2 switch (expect true):',await rtShown('#passage rt'));
 await p.click('#furi-sw');
 await p.goto('http://localhost:8765/#read-n3a',{waitUntil:'networkidle'});
 out('n3 unchanged (expect true):',await rtShown('#passage rt'));
 out('errors',errs);await b.close();
})();
