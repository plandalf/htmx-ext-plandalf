// A boosted response can introduce the first Plandalf element.
const host = document.currentScript.dataset.host
document.addEventListener('htmx:load', () => {
  if (!document.querySelector('[data-plandalf-present],[data-plandalf-mount],[data-plandalf-promo]')) return
  if (document.querySelector('script[src$="/js/plandalf-sdk.js"]')) return
  const sdk = document.createElement('script')
  sdk.async = true
  sdk.src = 'https://' + host + '/js/plandalf-sdk.js'
  document.head.append(sdk)
})
