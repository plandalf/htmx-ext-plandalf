/* global htmx */
(() => {
  let checkoutOpen = false
  htmx.defineExtension('plandalf', {
    onEvent (name, event) {
      // Back and Forward swap the page out from under an open Checkout.
      if (name === 'htmx:historyCacheHit' || name === 'htmx:historyCacheMiss') {
        checkoutOpen = !!document.getElementById('plandalf-checkout-frame')
      }
      // The SDK locks page scrolling while a Checkout is open. Unlock it when
      // the swap took that Checkout away.
      if (name === 'htmx:historyRestore' && checkoutOpen) {
        checkoutOpen = false
        if (!document.getElementById('plandalf-checkout-frame')) document.body.style.overflow = ''
      }
      if (name !== 'htmx:historyItemCreated') return
      const item = event.detail.item
      if (!item.content.includes('plandalf-')) return

      // History copies markup but loses listeners and SDK handles. Leave live
      // elements (including hx-preserve) untouched until the actual swap.
      const copy = document.createElement('template')
      copy.innerHTML = item.content
      const root = copy.content
      for (const el of root.querySelectorAll('[data-plandalf-present], [data-plandalf-mount]')) {
        el.removeAttribute('data-plandalf-initialized')
      }
      for (const el of root.querySelectorAll('[data-plandalf-mount], [data-plandalf-promo]:not([data-plandalf-present])')) {
        el.replaceChildren()
      }
      for (const el of root.querySelectorAll('#plandalf-checkout-frame, [data-plandalf-promo-bar]')) el.remove()
      item.content = copy.innerHTML
    }
  })
})()
