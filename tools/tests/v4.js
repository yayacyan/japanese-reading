const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const R=(...a)=>console.log(...a);
// CLS on slow 3G + 4x CPU
{const c=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});const p=await c.newPage();
 const s=await c.newCDPSession(p);await s.send('Network.enable');await s.send('Network.emulateNetworkConditions',{offline:false,latency:400,downloadThroughput:50000,uploadThroughput:50000});await s.send('Emulation.setCPUThrottlingRate',{rate:4});
 await p.addInitScript(()=>{window.__cls=0;new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)window.__cls+=e.value}).observe({type:'layout-shift',buffered:true})});
 await p.goto('http://localhost:8765/',{waitUntil:'load',timeout:120000});await p.waitForTimeout(1500);
 R('CLS slow3G:',(await p.evaluate(()=>window.__cls)).toFixed(3));await c.close();}
// SW on subpath
{const c=await b.newContext();const p=await c.newPage();const base='http://localhost:8766/japanese-reading/';
 await p.goto('http://localhost:8766/',{waitUntil:'load'});await p.evaluate(()=>caches.open('other-repo-cache').then(c=>c.put('/x',new Response('hi'))));
 await p.goto(base,{waitUntil:'networkidle'});await p.waitForFunction(()=>navigator.serviceWorker.controller,null,{timeout:15000}).catch(()=>{});
 await p.reload({waitUntil:'networkidle'});
 R('caches:',await p.evaluate(()=>caches.keys()));
 R('scope:',await p.evaluate(async()=>(await navigator.serviceWorker.getRegistration()).scope));
 const r=await p.goto(base+'nope.html');R('404 status',r.status());
 await p.goto(base+'README.txt');
 await c.setOffline(true);
 await p.goto(base,{waitUntil:'load'}).catch(e=>R('offline nav err',e.message));
 R('offline page ok:',await p.locator('.stn').count()>0, 'title',await p.title());
 await c.close();}
await b.close();})();
