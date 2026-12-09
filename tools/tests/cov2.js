const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({serviceWorkers:'block'})).newPage();
await p.goto('http://localhost:8765/',{waitUntil:'networkidle'});
const r=await p.evaluate(()=>{
 const texts=[];
 ARTICLES.forEach(a=>{texts.push([a.titleJp,'j']);a.quiz.forEach(q=>{texts.push([q.q,'j']);q.opts.forEach(o=>texts.push([o,'j']));texts.push([q.why_zh,'z']);texts.push([q.why_en,'e'])});Object.values(a.vocab).forEach(v=>texts.push([v.exJp,'j']))});
 Object.values(GRAMMAR).forEach(g=>{texts.push([g.exJp,'j']);texts.push([g.pattern,'j']);texts.push([g.b_zh,'z']);texts.push([g.b_en,'e'])});
 const miss={};
 texts.forEach(([t,k])=>{const html=k==='z'?(lang='zh',furifyMixed(t)):(k==='e'?(lang='en',furifyMixed(t)):furify(t));lang='zh';
  const d=document.createElement('div');d.innerHTML=html;d.querySelectorAll('ruby').forEach(r=>r.replaceWith('\u0001'));
  // Japanese runs: sequences containing kana
  (d.textContent.match(/[぀-ヿ㐀-鿿\u0001々ー〜 ]+/g)||[]).forEach(run=>{if(!/[぀-ヿ]/.test(run))return;(run.match(/[㐀-鿿々]+[぀-ゟ]*/g)||[]).forEach(w=>{miss[w]=(miss[w]||0)+1})})});
 return Object.keys(miss).sort()});
console.log(r.length+' words:');console.log(r.join(' '));await b.close()})();
