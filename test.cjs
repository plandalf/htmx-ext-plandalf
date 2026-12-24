const assert = require('node:assert/strict')
const {test} = require('node:test')
const {JSDOM} = require(require.resolve('jsdom', {paths: [__dirname + '/.sandbox/app', __dirname]}))
const fs = require('node:fs')
test('only change history copies, keeping labels, options and surrounding content', () => {
  const w = new JSDOM('', {runScripts: 'outside-only'}).window
  let hook
  w.htmx = {defineExtension(name, ext) { assert.equal(name,'plandalf'); hook = ext.onEvent }}
  w.eval(fs.readFileSync('htmx-ext-plandalf.js','utf8'))
  const content = '<p>&lt;b&gt;</p><button data-plandalf-present="a" data-plandalf-initialized="true">Go</button><div data-plandalf-mount="b" data-plandalf-mode="test"><input></div><div data-plandalf-promo="t"><svg></svg></div><div data-plandalf-promo-bar="t"></div><div id="plandalf-checkout-frame"><button>Pay</button></div>'
  const item = {content}
  hook('htmx:load',{detail:{item}})
  assert.equal(item.content,content)
  for(let i=0;i<2;i++) hook('htmx:historyItemCreated',{detail:{item}})
  assert.equal(item.content,'<p>&lt;b&gt;</p><button data-plandalf-present="a">Go</button><div data-plandalf-mount="b" data-plandalf-mode="test"></div><div data-plandalf-promo="t"></div>')
  w.close()
})

test('unlock scrolling only when Back or Forward removed an open Checkout', () => {
  const w = new JSDOM('<body></body>', {runScripts: 'outside-only'}).window
  let hook
  w.htmx = {defineExtension(name, ext) { hook = ext.onEvent }}
  w.eval(fs.readFileSync('htmx-ext-plandalf.js','utf8'))
  const body = w.document.body
  const go = (before, after) => { hook(before,{}); after(); hook('htmx:historyRestore',{}) }
  body.style.overflow = 'hidden'
  go('htmx:historyCacheHit', () => {})
  assert.equal(body.style.overflow,'hidden')
  for (const event of ['htmx:historyCacheHit','htmx:historyCacheMiss']) {
    body.style.overflow = 'hidden'
    body.innerHTML = '<div id="plandalf-checkout-frame"></div>'
    go(event, () => { body.innerHTML = '' })
    assert.equal(body.style.overflow,'')
  }
  w.close()
})
