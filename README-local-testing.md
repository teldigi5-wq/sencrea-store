# Sencrea — website prototype

Concept shoe store for Sri Lanka: 3D loading screen, floating Nike hero,
product grid with filters and search, bag panel, and a responsive layout.

## Why you need a local server

The site loads the 3D model and code modules with `fetch`/`import`.
Browsers block these when a page is opened straight from disk (`file://`),
so double-clicking `index.html` shows a blank loader. Run a tiny local
server instead — it takes one command.

## Option 1 — one double-click (needs Python 3)

- **Windows:** double-click `start-server.bat`
- **macOS:** double-click `start-server.command`
  (first time: right-click → Open, because it isn't from the App Store)
- **Linux:** `bash start-server.command`

Your browser opens http://localhost:8000. Keep the window open while testing.

Don't have Python? Get it from https://www.python.org/downloads/
(on Windows, tick "Add python.exe to PATH" during install).

## Option 2 — terminal

Open a terminal in this folder, then run one of:

    python3 -m http.server 8000        (macOS / Linux)
    python -m http.server 8000         (Windows)
    npx serve .                        (if you have Node.js)

Then open http://localhost:8000

## Option 3 — VS Code

Install the "Live Server" extension, open this folder,
right-click `index.html` → "Open with Live Server".

## What to test

Start page
1. Loading screen: a real 3D sneaker auto-rotates while the counter reaches
   100%, then the page wipes in. "Skip intro" skips it.
2. Hero: floating Nike shoes; switch with the thumbnails. "Choose size"
   opens that shoe's product page.

Shopping
3. Shop: filters on the left (gender, category, brand, UK size, price,
   colour, on sale, in stock). On phones/tablets use the "Filters" button.
   Try Sort by, the removable filter chips and "Load more".
4. Search box in the header (or in the ☰ menu on phones).
5. Menu links Men / Women / Sale / New in / Atelier, the category tiles and
   brand tiles all filter the shop.
6. Click any shoe to open its product page: photo gallery with zoom, size
   buttons (crossed-out = sold out, dot = only 1–2 left), size guide,
   quantity, KOKO / Mintpay instalments, delivery estimate by district,
   WhatsApp "ask about this shoe", reviews, "You may also like".
   The browser Back button closes it. Links like index.html#p-vomero open a
   product directly.
7. Bag: change quantity, remove, free-delivery progress bar. The bag and
   wishlist (♡) are remembered after a reload.

Checkout and after
8. Checkout: try submitting empty to see the checks, use promo code
   SENCREA10, switch Home delivery / Store pickup, pick COD / Card / KOKO /
   Mintpay, then place the order and use "Track this order".
9. Track order (footer or ☰ menu): your order number, or demo SC-DEMO1
   with any mobile number such as 0771234567.
10. Account icon: sign in (stays on this computer only) to see your orders.
11. Air Jordan 12 banner opens the raffle form.
12. Footer: Size guide, Delivery, Exchanges, About us, Careers open
    information windows. Store cards have Get directions and Call store.
13. WhatsApp button (bottom right), back-to-top arrow, newsletter (code
    SENCREA10), and a newsletter pop-up after ~25 seconds (shown once).
14. Responsive: F12 → device toolbar, or resize the window.

To reset everything (bag, wishlist, orders, pop-up), open the browser
console (F12) and run:  localStorage.clear()  then reload.

Prototype notes: no real payments, SMS or accounts; the WhatsApp number
(+94 77 123 4567), stores, prices, ratings and reviews are examples.

## Troubleshooting

- Blank loader / stuck at 0%: you opened the file directly — use a server.
- "Port 8000 already in use": use another number, e.g. 8080,
  and open http://localhost:8080
- Old version showing: hard refresh with Ctrl+Shift+R (Cmd+Shift+R on Mac).
- Fonts load from Google Fonts, so an internet connection makes text
  look exactly as designed (it still works offline with system fonts).

## Folder contents

    index.html   the whole site (HTML, CSS, JavaScript)
    vendor/      three.js 3D library + loaders
    models/      the 3D sneaker model (shoe.json, ~10 MB)
    hero/        cut-out Nike shoe photos for the hero
    img/         product and banner photos

## Credits

- 3D model: "Materials Variants Shoe" by Shopify, Khronos glTF sample
  models, CC BY 4.0 (recoloured in the browser).
- Photos: Unsplash. Nike Vomero images from the Nike product page,
  used for this private concept only.
- Brand names belong to their owners. Prices and stores are fictional.
