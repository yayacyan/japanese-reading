const {chromium,devices}=require('playwright');
// screenshots go to a temp folder, never into the repo
process.chdir(require('fs').mkdtempSync(require('path').join(require('os').tmpdir(), 'drw-shots-'))); require('fs').mkdirSync('v', {recursive: true});
const out=(...a)=>console.log(...a);
(async()=>{
 const b=await chromium.launch();
 const ctx=await b.newContext({...devices['iPhone 13'],serviceWorkers:'block'});
 const p=await ctx.newPage();
 const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await p.goto('http://localhost:8765/',{waitUntil:'networkidle'});
 await p.screenshot({path:'v/m-home.png'});
 out('hero cta:',await p.locator('.hero-cta').innerText());
 // gojuon via CTA
 await p.click('#cta-kana'); await p.waitForTimeout(300);
 out('hash after kana:',await p.evaluate(()=>location.hash));
 out('done panel (todo):',(await p.locator('#gj-done .big').innerText()));
 // answer all kana wrong-ish: pick option 0 for every question
 for(const g of ['h','k']) for(let i=0;i<10;i++){ await p.click(`#kq-${g}-${i} .opt >> nth=0`); }
 out('done panel after:',await p.locator('#gj-done .big').innerText(), '|', await p.locator('#gj-done p').innerText());
 await p.reload({waitUntil:'networkidle'});
 out('after reload view:',await p.evaluate(()=>location.hash), 'kana answers kept:', await p.locator('#view-gojuon .opt:disabled').count());
 // open a kana sheet
 await p.click('#gj-charts [data-kf="s-0"]'); await p.waitForTimeout(300);
 await p.screenshot({path:'v/m-kana-sheet.png'});
 out('kana sheet ex labels:', await p.locator('.sheet .lbl').allInnerTexts());
 await p.keyboard.press('Escape');
 // article
 await p.evaluate(()=>openArticle('conbini')); await p.waitForTimeout(300);
 await p.screenshot({path:'v/m-reader.png'});
 const first=p.locator('#passage .tok-v').first(); await first.click(); await p.waitForTimeout(400);
 out('toast present:', await p.locator('.toast').count());
 await p.screenshot({path:'v/m-vocab.png'});
 // focus trap
 for(let i=0;i<4;i++) await p.keyboard.press('Tab');
 out('focus inside sheet after tabs:', await p.evaluate(()=>!!document.activeElement.closest('.sheet')));
 await p.keyboard.press('Escape');
 // click grammar+vocab word 買いました
 await p.locator('#passage .tok-v.tok-g').first().click(); await p.waitForTimeout(300); await p.keyboard.press('Escape');
 // quiz: scroll to quiz
 await p.locator('#q-0').scrollIntoViewIfNeeded();
 await p.screenshot({path:'v/m-quiz.png'});
 await p.click('#q-0 .opt >> nth=0'); await p.click('#q-1 .opt >> nth=0');
 out('focus after answer:', await p.evaluate(()=>document.activeElement.className+' '+document.activeElement.id));
 await p.reload({waitUntil:'networkidle'});
 out('after reload hash:',await p.evaluate(()=>location.hash),'strip:',await p.locator('#pstrip').innerText());
 out('answered kept:', await p.locator('#view-reader .opt:disabled').count());
 await p.locator('#q-0').scrollIntoViewIfNeeded(); await p.screenshot({path:'v/m-quiz-after.png'});
 // toggle furi off; check quiz rt hidden
 await p.click('#furi-sw');
 out('rt visible in quiz when off:', await p.evaluate(()=>{const r=document.querySelector('#view-reader .qq rt');return r?getComputedStyle(r).display:'none-found'}));
 await p.click('#furi-sw');
 // home N1 then Articles tab
 await p.click('#tab-home'); await p.click('[data-level="n1"]'); await p.click('#tab-home');
 out('cards after N1->Articles:', await p.locator('.stn').count());
 out('scrollWidth', await p.evaluate(()=>document.documentElement.scrollWidth));
 // EN mode
 await p.click('#lang-en'); await p.waitForTimeout(200);
 const cjk=await p.evaluate(()=>{const t=document.body.innerText;const lines=t.split('\n').filter(l=>/[一-鿿]/.test(l)&&!/[぀-ヿ]/.test(l));return {title:document.title,lines:lines.slice(0,20)}});
 out('EN title:',cjk.title,'\nEN lines with Chinese-only CJK:',cjk.lines);
 await p.click('#tab-book'); await p.waitForTimeout(200); await p.screenshot({path:'v/m-book-en.png'});
 out('book pos sample:', await p.locator('.book-item .pos').first().innerText());
 // remove focus
 await p.locator('[data-rm]').first().focus(); await p.keyboard.press('Enter');
 out('focus after remove:', await p.evaluate(()=>document.activeElement.className));
 out('lang=ja count:', await p.evaluate(()=>document.querySelectorAll('[lang=ja]').length));
 out('ERRORS', errs);
 await b.close();})();
