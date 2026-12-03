/* Homepage */
import { $, esc, fmt, state, LS } from "../core.js";
import { PRODUCTS, STORES, TESTIMONIALS, CATS, SIZE_M, SIZE_W, byId, soldOut, isNew, offPct } from "../data.js";
import { brandRibbonHTML } from "../brandmarks.js";
import { ICON, imgTag, railHTML, cardHTML, stars, trustRow } from "../ui.js";
import { heroHTML, mountHero } from "../hero.js";

export function homeView() {
  const newIn = PRODUCTS.filter(isNew).sort((a, b) => b.added - a.added).slice(0, 10);
  const trend = g => [...PRODUCTS].filter(p => !soldOut(p) && p.g === g).sort((a, b) => (b.r * Math.log(b.rc + 1) + b.sold / 80) - (a.r * Math.log(a.rc + 1) + a.sold / 80)).slice(0, 10);
  const maxOff = Math.max(...PRODUCTS.map(offPct));
  const catImg = { sneakers: "1556906781-9a412961c28c", running: "1606107557195-0e29a4b5b4aa", formal: "1614253429340-98120bd6d753", boots: "1605812860427-4024433a70fd", heels: "1543163521-1bf539c55dd2", sandals: "1603487742131-4160ec999306" };
  const count = f => PRODUCTS.filter(f).length;
  const TG = [["women", "Women"], ["men", "Men"], ["unisex", "Unisex"]];
  const trendTabs = TG.map(([k, l], i) => `<button role="tab" id="tt-${k}" aria-controls="tp" aria-selected="${!i}" tabindex="${i ? -1 : 0}" data-tg="${k}">${l}</button>`).join("");
  const trendRail = g => railHTML("Trending now", trend(g), { sub: "Top-rated and best-selling this week.", link: "/shop/women?sort=popular", linkText: "Shop bestsellers", id: "trend" })
    .replace("</p></div>", `</p><div class="trend-tabs" role="tablist" aria-label="Trending now for">${trendTabs}</div></div>`)
    .replace('<div class="rail" tabindex="0"', '<div class="rail" id="tp" role="tabpanel" aria-labelledby="tt-women" tabindex="0"');
  const sale = PRODUCTS.filter(p => p.was);
  const recent = state.recent.map(id => byId[id]).slice(0, 8);
  return {
    title: "", desc: "Authentic Nike, Jordan, New Balance and handmade leather shoes. Island-wide delivery, cash on delivery and free size exchanges in Sri Lanka.",
    html: `
    ${heroHTML()}
    ${brandRibbonHTML()}
    <div class="wrap">${trustRow()}</div>
    ${recent.length ? railHTML("Pick up where you left off", recent, { id: "recent" }) : ""}
    <section class="s s-tight" aria-labelledby="genH"><div class="wrap">
      <h2 class="sr" id="genH">Shop by department</h2>
      <div class="gtiles rv">
        <a class="gtile" href="/shop/women">${imgTag("1590099033615-be195f8d575c", "", 'loading="lazy"')}<div class="gt-lab"><small>${count(p => p.g === "women" || p.g === "unisex")} styles · UK 3–7</small><h3>Women</h3><span class="btn btn-white">Shop women</span></div></a>
        <a class="gtile" href="/shop/men">${imgTag("1586525198428-225f6f12cff5", "", 'loading="lazy"')}<div class="gt-lab"><small>${count(p => p.g === "men" || p.g === "unisex")} styles · UK 6–11</small><h3>Men</h3><span class="btn btn-white">Shop men</span></div></a>
        <a class="gtile" href="/shop/new">${imgTag("1580902394724-b08ff9ba7e8a", "", 'loading="lazy"')}<div class="gt-lab"><small>${newIn.length}+ new this season</small><h3>New in</h3><span class="btn btn-white">Shop new in</span></div></a>
      </div>
    </div></section>
    ${railHTML("New arrivals", newIn, { sub: "Fresh pairs, just landed in store.", link: "/shop/new", linkText: "Shop all new" })}
    <section class="s" aria-labelledby="catH"><div class="wrap">
      <div class="shead rv"><div><h2 class="h2" id="catH">Shop by category</h2><p class="sub">Find the right pair for every day and every occasion.</p></div></div>
      <div class="cats6 rv">${Object.entries(CATS).map(([k, v]) => `<a class="cat6" href="/shop/${k}"><span class="c6img">${imgTag(catImg[k], "", 'loading="lazy"')}</span><b>${v}</b><small>${count(p => p.cat === k)} styles</small></a>`).join("")}</div>
    </div></section>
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
    ${trendRail("women")}
    <section class="sigband" aria-labelledby="stepH"><div class="wrap steps-in">
      <div class="steps-copy">
        <p class="steps-k">The Sencrea way</p>
        <h2 id="stepH">Every step<br>begins <em>here.</em></h2>
        <ol class="steps-list">
          <li><b>Find your fit</b><span>Measure once, and we remember your size on every product.</span></li>
          <li><b>Order your way</b><span>Cash on delivery, card, or 3 interest-free payments with KOKO and Mintpay.</span></li>
          <li><b>Delivered in 1–3 days</b><span>To all 25 districts, free over LKR 25,000. Or collect in store.</span></li>
          <li><b>Exchange for free</b><span>Wrong size? Swap it within 14 days, no questions asked.</span></li>
        </ol>
      </div>
      <form class="fitf" data-fit novalidate aria-labelledby="fitH">
        <h3 id="fitH">Fit finder</h3>
        <p>Stand on paper, mark your heel and longest toe, then measure in centimetres.</p>
        <fieldset class="fit-g"><legend class="sr">Shoe range</legend>
          <label><input type="radio" name="fg" value="women" checked><span>Women's</span></label>
          <label><input type="radio" name="fg" value="men"><span>Men's</span></label>
        </fieldset>
        <label class="fit-l" for="fitCm">Foot length (cm)</label>
        <div class="fit-row"><input id="fitCm" name="cm" type="number" inputmode="decimal" min="20" max="32" step="0.1" placeholder="e.g. 24.5" aria-describedby="fitOut"><button class="btn btn-blue">Find my size</button></div>
        <p class="fit-out" id="fitOut" aria-live="polite">Your UK size will appear here.</p>
        <a class="fit-go" id="fitGo" href="/shop" hidden></a>
      </form>
    </div></section>
    ${sale.length ? `<section class="s"><div class="wrap"><a class="salebanner rv" href="/shop/sale"><div><span class="kick dark">Sale</span><h2 class="h2">Up to ${maxOff}% off selected styles</h2><p>Authentic pairs at lower prices, while sizes last.</p></div><span class="btn btn-dark">Shop the sale</span></a></div></section>` : ""}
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
      const tabs = [...root.querySelectorAll("[data-tg]")], tp = $("#tp", root), more = $("#trend .rail-ctl .link", root);
      const pick = (b, focus) => {
        tabs.forEach(t => { const on = t === b; t.setAttribute("aria-selected", on); t.tabIndex = on ? 0 : -1; });
        const g = b.dataset.tg; tp.setAttribute("aria-labelledby", b.id);
        tp.innerHTML = trend(g).map(p => cardHTML(p)).join(""); tp.scrollLeft = 0;
        if (more) more.href = g === "unisex" ? "/shop?g=unisex&sort=popular" : `/shop/${g}?sort=popular`;
        if (focus) b.focus();
      };
      const fit = $("[data-fit]", root);
      fit.addEventListener("submit", e => {
        e.preventDefault();
        const g = fit.fg.value, cm = parseFloat(String(fit.cm.value).replace(",", ".")), out = $("#fitOut", root), go = $("#fitGo", root);
        const T = g === "women" ? SIZE_W : SIZE_M;
        if (!(cm >= 20 && cm <= 32)) { out.textContent = "Enter a foot length between 20 and 32 cm."; out.classList.add("err"); fit.cm.setAttribute("aria-invalid", "true"); go.hidden = true; fit.cm.focus(); return; }
        out.classList.remove("err"); fit.cm.removeAttribute("aria-invalid");
        const row = T.find(r => r[3] >= cm) || T[T.length - 1];
        const off = cm > T[T.length - 1][3] + .4 || cm < T[0][3] - 1;
        state.sizes[g] = row[0]; LS.set("sizes", state.sizes);
        out.innerHTML = off ? `We stock ${g}'s UK ${T[0][0]}–${T[T.length - 1][0]}. Try the ${g === "women" ? "men's" : "women's"} range, or <a href="/contact">ask our fitting team</a>.`
          : `Your size: <b>UK ${row[0]}</b> · EU ${row[1]} · US ${row[2]}. Between sizes? Go half a size up.`;
        go.hidden = off; go.href = `/shop/${g}?size=${row[0]}&stock=1`; go.textContent = `Shop ${g}'s shoes in UK ${row[0]} →`;
      });
      tabs.forEach((b, i) => {
        b.addEventListener("click", () => pick(b));
        b.addEventListener("keydown", e => { const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (d) { e.preventDefault(); pick(tabs[(i + d + tabs.length) % tabs.length], true); } });
      });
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
