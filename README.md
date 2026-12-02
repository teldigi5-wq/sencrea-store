# Sencrea — Premium Footwear, Sri Lanka

A concept / prototype storefront for **Sencrea**, a premium shoe store in Sri Lanka.
Prices are in LKR. This is a design prototype, not a real shop: no real payments or orders.

**Live site:** https://sencrea-store.vercel.app

## Features

- Cinematic loading screen with a real auto-rotating 3D sneaker (Three.js)
- Hero section with a floating shoe and smooth motion
- Shop with brand/category filters, price filter and sorting
- Product pages with size selection and stock per size
- Bag and wishlist (saved in the browser with localStorage)
- Checkout with Sri Lankan delivery and payment options, and the promo code `SENCREA10`
- Order tracking (try the demo order `SC-DEMO1`), account, raffle and newsletter
- WhatsApp button and back-to-top
- Fully responsive for desktop, tablet and mobile

## Project structure

```
index.html     Whole site (HTML, CSS and JS in one file)
vendor/        Three.js and loaders (GLTFLoader, RoomEnvironment, BufferGeometryUtils)
models/        3D shoe model (shoe.json, embedded glTF)
hero/          Background-removed hero shoe images (webp)
img/           Product photos
vercel.json    Cache headers for Vercel
```

## Run locally

The site must be served over HTTP. Opening `index.html` directly will not load the 3D model.

```bash
python -m http.server 8000
```

Then open http://localhost:8000.

## Deploy

The project is connected to Vercel. Every push to `main` redeploys automatically:

```bash
git add -A
git commit -m "describe your change"
git push
```

## Credits

- 3D model: "MaterialsVariantsShoe" from the Khronos glTF Sample Assets, licensed CC BY 4.0
- 3D rendering: [Three.js](https://threejs.org) (MIT)
- Product images are used for prototype and demo purposes only. Brand names belong to their owners.
