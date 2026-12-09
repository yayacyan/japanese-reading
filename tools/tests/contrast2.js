const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();
for(const scheme of ['light','dark']) for(const route of ['','#read-densha','#gojuon','#book','#review','#grammar','#stats']){
 const ctx=await b.newContext({colorScheme:scheme,serviceWorkers:'block',viewport:{width:1280,height:900}});
 // a wordbook with one word due today and one already mastered, so the review and wordbook pages have content
 await ctx.addInitScript(()=>{localStorage.setItem('drw_book',JSON.stringify([{vid:'densha_densha',aid:'densha',w:'電車',r:'でんしゃ',pos:'名詞 noun',zh:'電車',en:'train',exJp:'電車で 行きます。',ex_zh:'搭電車去。',ex_en:'I go by train.',at:Date.now()},{vid:'x2',aid:'densha',w:'駅',r:'えき',pos:'名詞 noun',zh:'車站',en:'station',exJp:'駅は どこですか。',ex_zh:'車站在哪裡？',ex_en:'Where is the station?',at:Date.now(),box:4,due:99999}]))});
 const p=await ctx.newPage();
 await p.goto('http://localhost:8765/'+route,{waitUntil:'networkidle'});await p.waitForTimeout(1300);
 if(route==='#read-densha'){for(let i=0;i<4;i++) await p.click(`#q-${i} .opt >> nth=${i%2}`);}
 if(route==='#review') await p.click('#rv-flip');
 if(route==='#grammar') await p.click('.gr-item summary');
 const bad=await p.evaluate(()=>{
  function rgb(c){const m=c.match(/[\d.]+/g);return m?m.map(Number):null}
  function lum(m){const f=x=>{x/=255;return x<=0.03928?x/12.92:((x+0.055)/1.055)**2.4};return 0.2126*f(m[0])+0.7152*f(m[1])+0.0722*f(m[2])}
  function bg(el){while(el){const cs=getComputedStyle(el);if(cs.backgroundImage!=='none'&&!/gradient/.test(cs.backgroundImage))return null;const c=rgb(cs.backgroundColor);if(c&&(c.length<4||c[3]>0.9))return c;el=el.parentElement}return rgb(getComputedStyle(document.body).backgroundColor)}
  const out=[];
  document.querySelectorAll('main *, .tabs *').forEach(el=>{
   if(el.offsetParent===null)return; const t=[...el.childNodes].filter(n=>n.nodeType===3&&n.textContent.trim()).map(n=>n.textContent.trim()).join('');if(!t)return;
   if(el.closest('rt,.fl,[aria-hidden=true]'))return;
   const cs=getComputedStyle(el);const fg=rgb(cs.color);const b=bg(el);if(!b)return;
   const a=lum(fg),c=lum(b);const r=(Math.max(a,c)+.05)/(Math.min(a,c)+.05);
   const large=parseFloat(cs.fontSize)>=24||(parseFloat(cs.fontSize)>=18.6&&+cs.fontWeight>=700);
   if(r<(large?3:4.5))out.push(r.toFixed(2)+' '+el.tagName+'.'+el.className+' "'+t.slice(0,20)+'"');});
  return [...new Set(out)].slice(0,12)});
 console.log(scheme,route||'home',bad.length?bad:'all AA');await p.close();}
await b.close();})();
