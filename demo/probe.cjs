const {JSDOM}=require('jsdom'),fs=require('fs'),ts=require('typescript'),assert=require('node:assert/strict')
const src=fs.readFileSync('../../../numi/packages/sdk/src/browser.ts','utf8')
const functions=ts.createSourceFile('browser.ts',src,99,true).statements.filter(n=>ts.isFunctionDeclaration(n)&&['setupTrigger','setupMount','readPrice','readApplyPromo','autoScanPromoElements','observeDOM','scanForElements'].includes(n.name.text)).map(n=>n.getText()).join('\n')
const html='<button data-plandalf-present="a">Buy</button><div data-plandalf-mount="a"></div><div data-plandalf-promo="t"></div>'
const start='<main id="slot">'+html+'</main><a hx-boost="true" href="/b">B</a>'
const delay=()=>new Promise(r=>setTimeout(r,90))
const server=require('http').createServer((req,res)=>res.end('<html><body><main id="slot">'+html+'</main></body></html>'))
async function run(fix){
 const w=new JSDOM('<!doctype html><head><script async src="https://shop.plandalf.dev/js/plandalf-sdk.js"></script></head><body hx-ext="plandalf">'+start+'</body>',{url:'http://127.0.0.1:'+server.address().port+'/',runScripts:'dangerously',pretendToBeVisual:true}).window
 const d=w.document,q=s=>d.querySelector(s)
 w.CSS={escape:s=>s};w.HTMLElement.prototype.scrollIntoView=()=>{};w.scrollTo=()=>{}
 const evaluate=w.XPathExpression.prototype.evaluate
 w.XPathExpression.prototype.evaluate=function(n,t=0,r=null){return evaluate.call(this,n,t,r)}
 w.eval(fs.readFileSync(require.resolve('htmx.org/dist/htmx.js'),'utf8'))
 if(fix) w.eval(fs.readFileSync(require.resolve('htmx-ext-plandalf'),'utf8'))
 w.eval(`var clicks=0, mounts=0,timers=0,PROMO_FRAMES=['inline','bar','banner'], getApiBase=()=>{},warmOnIntent=()=>{},bridgeHandleToDom=()=>{},autoScanReferralElements=()=>{},scanCountdowns=()=>{}, sdkInstance={present(){clicks++},mount(el){mounts++;el.append(document.createElement('input'))},promo(s,o){if(o?.target){timers++;o.target.replaceChildren(document.createElement('svg'))}}};`+ts.transpile(functions,{target:99})+';scanForElements()')
 await delay()
 function check(stale=false){
  const n=w.clicks;q('button').click();assert.equal(w.clicks,n+Number(!stale))
  assert.equal(d.querySelectorAll('input').length,1)
  assert.equal(d.querySelectorAll('svg').length,1)
  for(const el of d.querySelectorAll('button,input,svg'))assert.equal(el.getRootNode(),d)
 }
 check()
 for(const [style,fragment] of [['innerHTML',html],['outerHTML','<main id="slot">'+html+'</main>'],['beforeend',html],['none','<main id="slot" hx-swap-oob="innerHTML">'+html+'</main>']]){
  if(style==='beforeend')q('main').replaceChildren()
  w.htmx.swap('#slot',fragment,{swapStyle:style});await delay();check()
 }
 const old=q('input');q('[data-plandalf-mount]').id='keep'
 w.htmx.swap('#slot',html.replace('<div','<div id="keep" hx-preserve'),{swapStyle:'innerHTML'});await delay();check();assert.equal(q('input'),old)
 q('a').click();await delay();assert.equal(w.location.pathname,'/b');check()
 const snapshot=JSON.parse(w.sessionStorage.getItem('htmx-history-cache'))[0].content
 assert.equal(snapshot.includes('<input'),!fix)
 console.log({fix,snapshot})
 for(const [dir,path] of [['back','/'],['forward','/b']]){
  const n=w.mounts;w.history[dir]();await delay();assert.equal(w.location.pathname,path);check(!fix);assert.equal(w.mounts-n,Number(fix))
 }
 w.htmx.swap('#slot',html+'<script async src="https://shop.plandalf.dev/js/plandalf-sdk.js"></script>',{swapStyle:'innerHTML'})
 await delay();assert.equal(d.scripts.length,2)
 w.htmx.config.allowScriptTags=false
 w.htmx.swap('#slot',html+'<script async src="https://shop.plandalf.dev/js/plandalf-sdk.js"></script>',{swapStyle:'innerHTML'})
 await delay();assert.equal(d.scripts.length,1);check();w.close()
}
server.listen(0,'127.0.0.1',async()=>{try{await run(false);if(process.argv[2])await run(true)}finally{server.close()}})
