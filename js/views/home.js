/* Homepage */
import { $, esc, fmt, state } from "../core.js";
import { PRODUCTS, STORES, TESTIMONIALS, byId, slug, soldOut } from "../data.js";
import { ICON, imgTag, railHTML, stars, trustRow } from "../ui.js";
import { heroHTML, mountHero } from "../hero.js";

export function homeView() {
  const newIn = [...PRODUCTS].sort((a, b) => b.added - a.added).filter(p => p.tag === "New" || p.added > 15).slice(0, 8);
  const best = [...PRODUCTS].filter(p => !soldOut(p)).sort((a, b) => b.sold - a.sold).slice(0, 8);
  const sale = PRODUCTS.filter(p => p.was);
  const recent = state.recent.map(id => byId[id]).slice(0, 8);
  const brands = [["Nike", "Just do it"], ["Jordan", "Retro & new"], ["New Balance", "Made for comfort"], ["Converse", "Since 1917"], ["Vans", "Off the wall"], ["Sencrea Atelier", "Handmade in Kandy"]];
  return {
    title: "", desc: "Authentic Nike, Jordan, New Balance and handmade leather shoes. Island-wide delivery, cash on delivery and free size exchanges in Sri Lanka.",
    html: `
    ${heroHTML()}
    <div class="wrap">${trustRow()}</div>
    ${recent.length ? railHTML("Pick up where you left off", recent, { id: "recent" }) : ""}
    <section class="s" aria-labelledby="catH"><div class="wrap">
      <div class="shead rv"><div><h2 class="h2" id="catH">Shop by category</h2><p class="sub">Find the right pair for every day.</p></div></div>
      <div class="cats rv">
        <a class="cat" href="/shop/sneakers">${imgTag("1556906781-9a412961c28c", "", 'loading="lazy"')}<div class="lab"><h3>Sneakers</h3><span class="arrow" aria-hidden="true">→</span></div></a>
        <a class="cat" href="/shop/running">${imgTag("1606107557195-0e29a4b5b4aa", "", 'loading="lazy"')}<div class="lab"><h3>Running &amp; training</h3><span class="arrow" aria-hidden="true">→</span></div></a>
        <a class="cat" href="/shop/formal">${imgTag("1614253429340-98120bd6d753", "", 'loading="lazy"')}<div class="lab"><h3>Formal &amp; leather</h3><span class="arrow" aria-hidden="true">→</span></div></a>
        <a class="cat" href="/shop/women">${imgTag("1543163521-1bf539c55dd2", "", 'loading="lazy"')}<div class="lab"><h3>Women</h3><span class="arrow" aria-hidden="true">→</span></div></a>
      </div>
    </div></section>
    ${railHTML("New arrivals", newIn, { sub: "Fresh pairs, just landed in store.", link: "/shop/new", linkText: "Shop new" })}
    <section class="s" aria-label="Featured collections"><div class="wrap promos rv">
      <a class="promo" href="/shop/atelier">${imgTag("1533867617858-e7b97e060509", "", 'loading="lazy"')}
        <span class="kick">Sencrea Atelier</span><h2>Handmade in Kandy</h2>
        <p>Full-grain Ceylon leather, hand-stitched in small batches by a family workshop. From LKR 28,900.</p>
        <div class="row"><span class="btn btn-white">Shop leather shoes</span></div></a>
      <a class="promo" href="/launches/air-jordan-12">${imgTag("1575537302964-96cd47c06b1b", "", 'loading="lazy"')}
        <span class="kick">Coming soon · 60 pairs only</span><h2>Air Jordan 12 “Gym Red”</h2>
        <p>Enter the raffle online or at our Colombo 07 store. ${fmt(byId.aj12.p)}.</p>
        <div class="row"><span class="btn btn-white">Enter the raffle</span></div></a>
    </div></section>
    ${railHTML("Bestsellers", best, { sub: "What Sri Lanka is wearing right now.", link: "/shop?sort=popular", linkText: "Shop bestsellers" })}
    <section class="s" aria-labelledby="brH"><div class="wrap">
      <div class="shead rv"><div><h2 class="h2" id="brH">Top brands</h2><p class="sub">Sourced from authorised distributors only.</p></div><a class="link" href="/brands">All brands ${ICON.chev}</a></div>
      <div class="brands rv">${brands.map(([b, t]) => `<a href="/brand/${slug(b)}">${b}<span>${t}</span></a>`).join("")}</div>
    </div></section>
    ${sale.length ? `<section class="s"><div class="wrap"><a class="salebanner rv" href="/shop/sale"><div><span class="kick dark">Sale</span><h2 class="h2">Up to 17% off selected styles</h2><p>Authentic pairs at lower prices, while sizes last.</p></div><span class="btn btn-dark">Shop the sale</span></a></div></section>` : ""}
    <section class="s" aria-labelledby="revH"><div class="wrap">
      <div class="shead rv"><div><h2 class="h2" id="revH">Loved across the island</h2><p class="sub">${stars(4.8)} 4.8 average from 2,100+ reviews (sample figures)</p></div></div>
      <div class="testis rv">${TESTIMONIALS.map(([n, c, q, prod]) => `<figure class="testi">${stars(5)}<blockquote>“${esc(q)}”</blockquote><figcaption><b>${esc(n)}</b>, ${esc(c)} · bought ${esc(prod)}</figcaption></figure>`).join("")}</div>
      <p class="note">Sample testimonials for this prototype.</p>
    </div></section>
    <section class="s" aria-labelledby="stH"><div class="wrap">
      <div class="shead rv"><div><h2 class="h2" id="stH">Visit our stores</h2><p class="sub">Try on in person and get expert fitting advice.</p></div><a class="link" href="/stores">Store details ${ICON.chev}</a></div>
      <div class="stores rv">${STORES.map(s => `<div class="store"><div class="city"><h3>${s.city}</h3><span class="sbadge">${s.tag}</span></div><p>${s.addr}</p><dl><dt>Hours</dt><dd>${s.hours}</dd><dt>Phone</dt><dd>${s.phone}</dd></dl><div class="acts"><a href="https://www.google.com/maps/search/?api=1&query=${s.q}" target="_blank" rel="noopener">Get directions</a><a href="tel:${s.phone.replace(/\s/g, "")}">Call store</a></div></div>`).join("")}</div>
    </div></section>`,
    mount(root, ctx) {
      const hero = mountHero(root, !document.body.classList.contains("is-loading"));
      window.__startHero = hero.start;
      return () => { hero.destroy(); window.__startHero = null; };
    },
  };
}

export function notFoundView() {
  const picks = [...PRODUCTS].sort((a, b) => b.sold - a.sold).slice(0, 8);
  return {
    title: "Page not found", desc: "", status: 404,
    html: `<div class="wrap page nf"><p class="kick dark">404</p><h1 class="h1" tabindex="-1">We couldn't find that page</h1><p class="lead">The link may be broken, or the product may no longer be available.</p>
     <form class="plp-search" role="search" data-nfsearch><label class="search">${ICON.search}<input name="q" type="search" placeholder="Search shoes or brands" aria-label="Search shoes or brands"></label></form>
     <div class="done-b"><a class="btn btn-dark" href="/">Go to homepage</a><a class="btn btn-line" href="/shop">Shop all shoes</a></div></div>
     ${railHTML("Popular right now", picks)}`,
    mount(root) {
      const f = $("[data-nfsearch]", root);
      f.addEventListener("submit", e => { e.preventDefault(); window.__nav("/search?q=" + encodeURIComponent(f.q.value.trim())); });
    },
  };
}
