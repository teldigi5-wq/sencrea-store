# Sencrea — online shoe store

A full shoe-shop website for Sencrea Footwear Store, Sri Lanka (“Every step begins here”): browse, filter, pick a size,
add to bag, check out, track the order and manage an account. Prices are in LKR,
with island-wide delivery by district.

It is a static site (HTML, CSS and JavaScript modules) with no build step. It
deploys to Vercel as is.

## Run it locally

You need Node.js 18 or newer.

    node serve.mjs

Then open http://localhost:8780. The port can be changed with `PORT=3000 node serve.mjs`.

Use `serve.mjs` rather than `python -m http.server`. The site uses clean URLs
such as `/product/am1`, and the server has to send `index.html` for those paths.
Vercel does the same thing through `vercel.json`.

## Pages

| URL | Page |
|---|---|
| `/` | Home: branded preloader, cinematic hero, infinite brand-logo ribbon, Women / Men / New in departments, new arrivals, shop by category, trending tabs, “Every step begins here” band with fit finder, reviews, stores |
| `/shop`, `/shop/new`, `/shop/men`, `/shop/women`, `/shop/sale`, `/shop/boots`, `/shop/women/heels` | Product listing with filters (size, brand, colour, price), sort and URL-synced state. Men and Women pages show category tiles and list gender-specific styles first; New in shows only new arrivals, with Men / Women tabs |
| `/brands`, `/brand/nike` | Brand index and brand pages |
| `/search?q=air` | Search results (header search shows live suggestions) |
| `/product/:id` | Product page: gallery, size picker, notify-me for sold-out sizes, delivery date, store stock, reviews, sticky add-to-bag bar |
| `/cart` | Bag: change size or quantity, save for later, promo code, delivery by district, order on WhatsApp |
| `/checkout` | 3-step checkout: details, payment (cash on delivery, card, KOKO or Mintpay instalments), review |
| `/order/:no`, `/track` | Order confirmation and order tracking |
| `/account`, `/wishlist` | Sign in or create account, orders, saved sizes, wishlist |
| `/help/size-guide`, `/help/delivery`, `/help/returns`, `/help/payment`, `/help/faq` | Help centre with foot-length size calculator |
| `/stores`, `/about`, `/contact`, `/raffle` | Store locator, brand story, contact form, sneaker raffle |

Try promo code `SENCREA10` for 10% off. Delivery is free over LKR 25,000.

Accounts, orders and the bag are stored in the browser (localStorage). There
is no real payment or backend yet: connect a payment gateway such as PayHere and
an order API before taking real orders.

## Project structure

    index.html          App shell: header, mega menu, search, bag drawer, footer
    css/base.css        Design tokens, header, hero, loader, cards
    css/pages.css       Page styles (shop, product, cart, checkout, account, help)
    js/main.js          Router, header, search, global events
    js/core.js          State (bag, wishlist, profile, orders), formatting, toasts
    js/ui.js            Shared markup: product cards, rails, modal, drawer
    js/data.js          Products, brands, sizes, districts, stores, FAQ
    js/hero.js          Cinematic floating-shoe hero
    js/brandmarks.js    Brand logos for the infinite ribbon
    js/views/*.js       One module per page group
    hero/, img/         Product images (80 products)
    brand/              Sencrea logo and app icons
    vercel.json         Clean URLs, rewrites and cache headers
    serve.mjs           Local development server

## Colour palette

Built from the logo with a 60-30-10 split:

| Role | Colour | Use |
|---|---|---|
| Neutrals (60%) | `#FFFFFF`, porcelain `#F4F5F7`, `#E9EBEF` | Page and card backgrounds |
| Ink (30%) | `#0B0B0D` | Text, buttons, announcement bar, footer band |
| Accent (10%) | Logo blue `#0047E6` | “New” badges, links, focus rings, fit finder |
| Premium | Champagne `#F3EBDD` / `#6A4F22` | Limited, Handmade, Raffle badges |
| Signal | Sale `#C8361D`, success `#12784A` | Prices, stock and confirmation |

All text colours meet WCAG AA contrast.

To add a product, add an entry to `PRODUCTS` in `js/data.js` and put its image in `img/`.

## Quality checks

- Accessibility: 0 axe-core violations (WCAG 2.2 AA rules) on 11 key pages.
  Full keyboard support, including skip link, mega menu, search combobox, size
  picker with arrow keys, focus-trapped drawer and modals, and form errors linked
  to fields. Layout reflows at 320px.
- All 29 routes load with no console errors.
- Respects `prefers-reduced-motion` (the logo ribbon stops and the loader skips its animation).
- The preloader is about 25 KB (logo plus CSS), down from about 11 MB for the old 3D loader.

## Deploy

Push to the `main` branch of the GitHub repository connected to the
`sencrea-store` Vercel project. Vercel deploys it automatically.
