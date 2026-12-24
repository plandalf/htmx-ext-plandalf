# Plandalf for htmx

Setup guide with screenshots: https://plandalf.com/docs/frameworks/htmx

Keep Buy buttons, inline Checkouts and Deadline timers working when visitors use Back and Forward. Sellers need a [Plandalf account](https://plandalf.com). Free for your first $2k in sales.

## Start with an empty folder

```sh
npm init -y
npm install htmx.org@2
npm install https://github.com/plandalf/htmx-ext-plandalf/releases/download/v1.0.0/htmx-ext-plandalf-1.0.0.tgz
mkdir public
cp node_modules/htmx.org/dist/htmx.min.js node_modules/htmx-ext-plandalf/htmx-ext-plandalf.js public/
```

Create `public/index.html`. Replace YOUR-ORG and course with your shop subdomain and Checkout slug. For Test, add your site’s address in Plandalf under Settings > Advanced > Test domains and connect a Stripe test account. Without both the checkout is live even when you choose Test.

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Course</title>
  <meta name="viewport" content="width=device-width">
  <meta name="htmx-config" content='{"allowScriptTags":false}'>
  <script src="/htmx.min.js"></script>
  <script src="/htmx-ext-plandalf.js"></script>
  <script async src="https://YOUR-ORG.plandalf.dev/js/plandalf-sdk.js"></script>
</head>
<body hx-ext="plandalf" hx-boost="true">
  <button type="button" data-plandalf-present="course" data-plandalf-mode="test">Buy now</button>
</body>
</html>
```

Serve public as your web root. Use this head on pages with elements or across a boosted site where any page can receive them. The browser loads one asynchronous script from Plandalf per document. The extension makes no requests. No API key. See [content security policy](https://plandalf.com/docs/help/troubleshooting#csp).

## Swap elements

Return just the button or either placeholder below in trusted HTML. Deadline timers need your shop’s own host.

```html
<div data-plandalf-mount="course" data-plandalf-mode="test"></div>
<div data-plandalf-promo="spring" data-plandalf-frame="inline"></div>
```

Use live or test for Mode. Button frames are modal, slideout, bottom and fullscreen. Timer frames are inline, bar and banner. To retain the same in-progress Checkout across an ancestor swap, give its placeholder the same unique id and hx-preserve on both sides.

Keep scripts out of fragments. The example disables all fragment scripts. Leave that setting out if other fragments need scripts and keep the SDK only in the head. The extension clears generated content and initialization flags in new history snapshots. It also leaves an open Checkout out of the snapshot, and lets the page scroll again when Back or Forward closes one. Returning to a cached page starts a fresh Checkout. Use hx-history="false" on pages with sensitive content.

To remove, drop the extension script and hx-ext value, delete the copied extension file and run `npm uninstall htmx-ext-plandalf`. Clear the site’s session storage and reload. Remove the SDK and placeholders too if you stop using Plandalf.

Tested with htmx 2.0.11 in Chrome. MIT licence. [Source](https://github.com/plandalf/htmx-ext-plandalf)
