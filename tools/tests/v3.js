const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();
const R=(...a)=>console.log(...a);
// 1. corrupt storage
for (const [k,v] of [['drw_state','null'],['drw_progress','null'],['drw_kana','null'],['drw_book','{}'],['drw_book','[null,{"x":1}]'],['drw_lang','5']]){
  const c=await b.newContext({serviceWorkers:'block'});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto('http://localhost:8765/');await p.evaluate(([k,v])=>localStorage.setItem(k,v),[k,v]);await p.reload({waitUntil:'networkidle'});
  R('corrupt',k,v,'cards:',await p.locator('.stn').count(),'errors:',errs);await c.close();}
// 2. skip link + back button
const c=await b.newContext({serviceWorkers:'block'});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8765/#read-densha',{waitUntil:'networkidle'});
await p.focus('#skip');await p.keyboard.press('Enter');R('skip: hash',await p.evaluate(()=>location.hash),'title visible', await p.locator('#rd-title').isVisible());
await p.goto('http://localhost:8765/',{waitUntil:'networkidle'});
await p.click('[data-level="n5"]');await p.click('[data-open="conbini"]');await p.click('#tab-book');
R('hash now',await p.evaluate(()=>location.hash));
await p.goBack();R('after back',await p.evaluate(()=>location.hash),await p.locator('#rd-title').isVisible());
await p.goBack();R('after back2',await p.evaluate(()=>location.hash||'(home)'),await p.locator('.stn').count());
await p.goForward();R('forward',await p.evaluate(()=>location.hash));
R('aria-current', await p.evaluate(()=>[...document.querySelectorAll('[aria-current]')].map(e=>e.id)));
// 3. contrast check of white/accent pairs, light + dark
for(const scheme of ['light','dark']){
 const pg=await (await b.newContext({colorScheme:scheme,serviceWorkers:'block'})).newPage();
 await pg.goto('http://localhost:8765/#read-conbini',{waitUntil:'networkidle'});
 await pg.click('#q-0 .opt >> nth=0');await pg.click('#q-1 .opt >> nth=2');
 const res=await pg.evaluate(()=>{
  function lum(c){const m=c.match(/[\d.]+/g).map(Number);const f=x=>{x/=255;return x<=0.03928?x/12.92:((x+0.055)/1.055)**2.4};return 0.2126*f(m[0])+0.7152*f(m[1])+0.0722*f(m[2])}
  function bg(el){while(el){const c=getComputedStyle(el).backgroundColor;if(c&&!/rgba\(0, 0, 0, 0\)|transparent/.test(c)&&!/, 0\)$/.test(c))return c;el=el.parentElement}return getComputedStyle(document.body).backgroundColor}
  const sels=['.tab[aria-current]','.langseg button[aria-pressed=true]','.qnum','.opt.correct .mk','.opt.wrong .mk','.why b','.chip','.pstep.on','.kofi','.legend .sw-v','.kicker .chip'];
  return sels.map(s=>{const el=document.querySelector(s);if(!el)return s+' n/a';const a=lum(getComputedStyle(el).color),bb=lum(bg(el));return s+' '+((Math.max(a,bb)+.05)/(Math.min(a,bb)+.05)).toFixed(2)})});
 R(scheme,res.join(' | '));}
R('errors',errs);await b.close();})();
