const {chromium,devices}=require('playwright');
// screenshots go to a temp folder, never into the repo
process.chdir(require('fs').mkdtempSync(require('path').join(require('os').tmpdir(), 'drw-shots-'))); require('fs').mkdirSync('v', {recursive: true});
(async()=>{const b=await chromium.launch();const R=(...a)=>console.log(...a);
for(const [name,opt] of [['phone',{...devices['iPhone 13']}],['desktop',{viewport:{width:1366,height:860}}]]){
 const ctx=await b.newContext({...opt,serviceWorkers:'block'});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await p.goto('http://localhost:8765/',{waitUntil:'networkidle'});
 R(`\n[${name}] board:`, (await p.locator('.board-row').innerText()).replace(/\n/g,' '));
 R('trains on page:', await p.locator('.cursor, .branch-train').count(), '| strip states:', (await p.locator('.stop small').allInnerTexts()).join(','));
 R('plan segments:', await p.evaluate(()=>[...document.querySelectorAll('.stops2 li')].map(l=>l.className||'-').join(' ')));
 // night: scroll to it and stop; after 1.2s must be fully visible
 await p.evaluate(()=>{const n=document.getElementById('night');scrollTo({top:n.getBoundingClientRect().top+scrollY-300,behavior:'instant'})});await p.waitForTimeout(1200);
 R('night after stop:', await p.evaluate(()=>getComputedStyle(document.getElementById('night')).clipPath), 'title:', await p.locator('#night-h').innerText());
 await p.screenshot({path:`f2-${name}-night.png`});
 // branch fill
 R('branch lit:', await p.evaluate(()=>getComputedStyle(document.getElementById('branch')).getPropertyValue('--fill')));
 // keyboard: shift-tab from footer, focused element must not be under sticky bars
 await p.focus('.kofi-foot');const hidden=[];
 for(let i=0;i<25;i++){await p.keyboard.press('Shift+Tab');await p.waitForTimeout(700);
   const r=await p.evaluate(()=>{const e=document.activeElement;if(!e||e===document.body)return null;const rc=e.getBoundingClientRect();const tb=document.querySelector('.topbar').getBoundingClientRect().bottom;const st=document.querySelector('#view-home .strip');const sb=st?st.getBoundingClientRect():null;const stuck=sb&&sb.top<=tb+1?sb.bottom:tb;return {t:(e.innerText||e.className).slice(0,18).replace(/\n/g,' '),top:Math.round(rc.top),cover:Math.round(stuck),inTop:!!e.closest('.topbar,.strip')}});
   if(r&&!r.inTop&&r.t.indexOf('跳到')<0&&r.top<r.cover-2)hidden.push(r.t+' top '+r.top+' < '+r.cover);}
 R('focus hidden under sticky bars:', hidden.length?hidden:'none');
 // soon level via keyboard
 await p.evaluate(()=>scrollTo(0,0));await p.focus('[data-level="n4"]');await p.keyboard.press('Enter');await p.waitForTimeout(700);
 R('after N4 Enter, soon panel in view:', await p.evaluate(()=>{const r=document.querySelector('#level-body').getBoundingClientRect();return r.top<innerHeight && r.bottom>0}));
 await p.click('[data-level="n5"]');
 // reader: read progress, phrases, ticket threshold
 await p.goto('about:blank');await p.goto('http://localhost:8765/#read-conbini',{waitUntil:'networkidle'});
 R('read stop at open:', await p.evaluate(()=>document.querySelector('.ride5 li').className||'off'), '| prev button:', (await p.locator('.sign-nb').first().innerText()).replace(/\n/g,' / '));
 await p.locator('#passage p:last-child').scrollIntoViewIfNeeded();await p.waitForTimeout(400);
 R('read stop after scrolling to end:', await p.evaluate(()=>document.querySelector('.ride5 li').className));
 R('lines starting with punctuation:', await p.evaluate(()=>{const bad=[];document.querySelectorAll('#passage .ph').forEach(ph=>{const rects=ph.getClientRects();if(rects.length>1)bad.push('phrase broke: '+ph.textContent)});return bad.length?bad:'none'}));
 // fail quiz: pick wrong answers
 for(let i=0;i<4;i++){const ans=await p.evaluate(i=>artById('conbini').quiz[i].ans,i);await p.click(`#q-${i} .opt >> nth=${(ans+1)%3}`);}
 R('ticket on 0/4:', await p.evaluate(()=>document.getElementById('quiz-result').className), '|', (await p.locator('.ticket-note').innerText()), '| quiz stop:', await p.locator('.ride5 li').nth(3).innerText());
 R('done after fail:', await p.evaluate(()=>!!progress.conbini));
 await p.click('#rd-retry');for(let i=0;i<4;i++){const ans=await p.evaluate(i=>artById('conbini').quiz[i].ans,i);await p.click(`#q-${i} .opt >> nth=${ans}`);}
 R('ticket on 4/4:', await p.evaluate(()=>document.getElementById('quiz-result').className), '| done:', await p.evaluate(()=>!!progress.conbini));
 await p.screenshot({path:`f2-${name}-ticket.png`});
 await p.goto('about:blank');await p.goto('http://localhost:8765/',{waitUntil:'networkidle'});await p.waitForTimeout(1300);
 R('home after: CTA =', (await p.locator('#cta-read').innerText()).replace(/\n/g,''), '| punches on:', await p.locator('.punches i.on').count(), '| here at:', await p.evaluate(()=>[...document.querySelectorAll('.stn')].findIndex(s=>s.classList.contains('cur'))+1));
 await p.goto('about:blank');await p.goto('http://localhost:8765/#gojuon',{waitUntil:'networkidle'});
 await p.goto('about:blank');await p.goto('http://localhost:8765/#book',{waitUntil:'networkidle'});await p.screenshot({path:`f2-${name}-book.png`});
 R('errors', errs);await ctx.close();}
await b.close();})();
