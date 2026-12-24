const fs = require('node:fs')
const {state, edit, csp} = require('./editor.mjs')
const {check,escape:esc} = require('express-plandalf')
const {page} = require('express-plandalf/src/render')
const files = {'/htmx.js': require.resolve('htmx.org/dist/htmx.js'), '/load.js': './load.js'}
try { files['/htmx-ext-plandalf.js'] = require.resolve('htmx-ext-plandalf') } catch {}
const installed = !!files['/htmx-ext-plandalf.js']
for (const [slug,p] of Object.entries(state.pages)) {
  const elements = Object.fromEntries(['buy','inline','timer'].filter(k=>p[k]!=null).map(k=>[k,p[k]]))
  check('pages.json '+slug, {...state.shop,elements})
}
require('node:http').createServer(async (req,res)=>{
  const path=req.url.split('?')[0]
  res.setHeader('Cache-Control','no-store')
  if(Object.hasOwn(files,path)){
    res.setHeader('Content-Type','text/javascript')
    return res.end(fs.readFileSync(files[path]))
  }
  res.setHeader('Content-Type','text/html; charset=utf-8')
  if(path.startsWith('/editor')){
    let data=''
    for await(const chunk of req){data+=chunk;if(data.length>65536){res.writeHead(413);return res.end()}}
    const [status,text]=edit(path.split('/')[2],req.headers.authorization,req.headers.origin,req.method==='POST'?Object.fromEntries(new URLSearchParams(data)):null)
    if(status===401) res.setHeader('WWW-Authenticate','Basic realm="Aperture School"')
    res.writeHead(status)
    return res.end(text)
  }
  res.setHeader('Content-Security-Policy',csp())
  const slug=path.slice(1)
  if(!Object.hasOwn(state.pages,slug)&&slug!==''){res.writeHead(404);return res.end()}
  const p=state.pages[slug]||{title:'Aperture School'}
  const draw=page(state.shop)
  const body=slug ? '<h1>'+esc(p.title)+'</h1><p>Photography course · $249</p>'+['buy','inline','timer'].map(k=>draw(k,p[k])).join('')+esc(p.comment||'') : Object.keys(state.pages).map(k=>'<a href="/'+k+'">'+k+'</a>').join(' · ')
  const head='<meta name="htmx-config" content=\'{"allowScriptTags":false}\'><script src="/htmx.js"></script>'+(installed?'<script src="/htmx-ext-plandalf.js"></script>':'')+'<script defer src="/load.js" data-host="'+esc(state.shop.host)+'"></script>'+draw('script')
  res.end('<!doctype html><html lang="en"><head><meta charset="utf-8"><title>'+esc(p.title)+'</title>'+head+'</head><body hx-boost="true"'+(installed?' hx-ext="plandalf"':'')+'>'+body+'</body></html>')
}).listen(19351,'127.0.0.1')
