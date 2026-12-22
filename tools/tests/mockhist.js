// 考前複習：時間到自動交卷（離開頁面也會交）、分數紀錄（開始畫面和學習紀錄）
const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch();const errs=[];
 const p=await (await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'})).newPage();
 p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 const out=(...a)=>console.log(...a);
 await p.goto('http://localhost:8765/',{waitUntil:'networkidle'});
 await p.evaluate(()=>localStorage.removeItem('drw_mock'));
 await p.click('[data-mod="mock"]');
 await p.click('#view-mock [data-mkl="n2"]');
 out('no history yet:',await p.locator('.mk-hist').count()===0);
 // hand in by hand
 await p.click('#mk-start');
 await p.locator('#view-mock [data-mk]').first().click();
 await p.click('#mk-submit');
 out('saved after hand-in:',await p.evaluate(()=>JSON.parse(localStorage.getItem('drw_mock')).length===1));
 // run out the clock while on another page
 await p.click('#mk-again'); await p.click('#mk-start');
 await p.click('#tab-stats');
 await p.evaluate(()=>{const now=Date.now;Date.now=()=>now()+36e5;});
 await p.waitForTimeout(1500);
 const h=await p.evaluate(()=>JSON.parse(localStorage.getItem('drw_mock')));
 out('auto hand-in saved while away:',h.length===2&&h[1].auto===1);
 out('Learning record shows bars:',await p.locator('#view-stats .mk-trend i').count());
 await p.click('#tab-home'); await p.click('[data-mod="mock"]');
 out('result says time ran out:',/自動交卷/.test(await p.locator('#mk-result').textContent()));
 out('answers locked:',await p.locator('#view-mock [data-mk]').first().isDisabled());
 await p.click('#mk-again');
 out('history rows on start screen:',await p.locator('.mk-hist li').count());
 await p.waitForTimeout(1200);
 out('no extra saves:',await p.evaluate(()=>JSON.parse(localStorage.getItem('drw_mock')).length===2));
 out('errors',errs);
 await b.close();
})();
