const {chromium,devices}=require('playwright');
// screenshots go to a temp folder, never into the repo
process.chdir(require('fs').mkdtempSync(require('path').join(require('os').tmpdir(), 'drw-shots-'))); require('fs').mkdirSync('v', {recursive: true});
(async()=>{const b=await chromium.launch();const R=(...a)=>console.log(...a);
const p=await (await b.newContext({...devices['iPhone 13'],serviceWorkers:'block'})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('http://localhost:8765/',{waitUntil:'networkidle'});await p.waitForTimeout(1300);
R('home level:', await p.evaluate(()=>selLevel), '| board:', (await p.locator('.board-row').innerText()).replace(/\n/g,' '), '| stations:', await p.locator('.stn').count(), '| CTA:', (await p.locator('#cta-read').innerText()).replace(/\n/g,''));
R('strip:', (await p.locator('.stop').allInnerTexts()).map(t=>t.replace(/\n/g,' ')).join(' | '));
await p.screenshot({path:'lv-home.png'});
for(const l of ['n5','n4','n3']){await p.click(`[data-level="${l}"]`);await p.waitForTimeout(400);R(l,'stations:',await p.locator('.stn').count(), 'codes:', (await p.locator('.sdot').allInnerTexts()).join(','));}
// walk every article via next buttons from the kana page
await p.goto('about:blank');await p.goto('http://localhost:8765/#gojuon',{waitUntil:'networkidle'});
R('kana sign next:', (await p.locator('[data-gj-next]').innerText()).replace(/\n/g,' / '));
await p.click('[data-gj-next]');
const seen=[];
for(let i=0;i<30;i++){
 const info=await p.evaluate(()=>({id:curArticle.id,code:document.querySelector('.sign-code').innerText.replace(/\n/g,''),prev:(document.querySelector('.sign-nb')||{}).innerText,br:(()=>{const bad=[];document.querySelectorAll('#passage .ph').forEach(ph=>{const tops=new Set();const w=document.createTreeWalker(ph,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){if(n.parentElement.closest('rt'))continue;const r=document.createRange();for(let k=0;k<n.length;k++){r.setStart(n,k);r.setEnd(n,k+1);const rc=r.getBoundingClientRect();if(rc.height)tops.add(Math.round(rc.bottom/10))}}if(tops.size>1)bad.push(ph.textContent)});return bad})(),gram:[...document.querySelectorAll('.gitem .pat')].length,ruby:document.querySelectorAll('#passage ruby').length,sw:document.documentElement.scrollWidth}));
 seen.push(info.code);if(info.br.length)R('  phrase breaks in',info.id,info.br);if(info.sw>390)R('  overflow',info.id,info.sw);
 if(["n3a","n3c","n3e"].includes(info.id)){await p.screenshot({path:`lv-${info.id}.png`});}
 const nx=await p.locator('#view-reader .sign-nb.nx').count();if(!nx)break;await p.click('#view-reader .sign-nb.nx');await p.waitForTimeout(150);}
R('route via next buttons:', seen.join(' → '));
// a sheet from each new grammar group
await p.goto('about:blank');await p.goto('http://localhost:8765/#read-n4d',{waitUntil:'networkidle'});await p.click('[data-grammar=yasui]');await p.waitForTimeout(300);await p.screenshot({path:'lv-sheet.png'});
await p.keyboard.press('Escape');await p.locator('#passage [data-v]').nth(3).click();await p.waitForTimeout(300);await p.screenshot({path:'lv-vocab.png'});
R('errors',errs);await b.close();})();
