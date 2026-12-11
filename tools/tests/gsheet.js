const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const errs=[];
const c=await b.newContext({viewport:{width:1280,height:900},serviceWorkers:'block'});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>localStorage.setItem('drw_lang','"en"'));
await p.goto('http://localhost:8765/#read-b1',{waitUntil:'networkidle'});
const out=[];
// tap the first は (desu) in paragraph 1, then the second です in paragraph 0
for(const sel of ['#passage [data-g="desu"][data-pos="0-3"]','#passage [data-g="janai"]','#passage [data-g="ka"]']){
 await p.click(sel);await p.waitForTimeout(300);
 out.push(await p.evaluate(()=>[...document.querySelectorAll('.sheet .lbl')].map(l=>l.textContent+': '+(l.nextElementSibling.querySelector('rt')?'':'')+[...l.nextElementSibling.childNodes].map(n=>n.textContent).join('').replace(/\s+/g,' ')).join(' | ')));
 if(sel.includes('desu'))await p.screenshot({path:require('os').tmpdir()+'/gsheet.png'});
 await p.keyboard.press('Escape');await p.waitForTimeout(300);}
// grammar list button (no position) for every article: sentence must exist and contain the grammar token
const miss=await p.evaluate(()=>{const r=[];ARTICLES.forEach(a=>{(a.grammarIds||[]).forEach(g=>{if(!articleSentence(a,g,''))r.push(a.id+':'+g)})});return r});
console.log(out.join('\n'));console.log('missing',miss);console.log('errors',errs);await b.close()})()
