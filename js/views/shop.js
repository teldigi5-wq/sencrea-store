/* Product listing page: /shop, /shop/:collection, /shop/:gender/:category, /brand/:slug, /search?q= */
import { $, $$, esc, state } from "../core.js";
import { lock } from "../ui.js";
import { PRODUCTS, CATS, GEN, COLS, PRICES, BRANDS, brandBySlug, slug, soldOut, isNew, IMG, isCut } from "../data.js";
import { cardHTML, crumbs, ICON, railHTML } from "../ui.js";

const PAGE = 12;
const SORTS = {
  featured: ["Featured", (a, b) => a.i - b.i], newest: ["Newest", (a, b) => b.added - a.added],
  low: ["Price: low to high", (a, b) => a.p - b.p], high: ["Price: high to low", (a, b) => b.p - a.p],
  rated: ["Top rated", (a, b) => b.r - a.r || b.rc - a.rc], popular: ["Best selling", (a, b) => b.sold - a.sold],
};
const COLLECTIONS = {
  "": { t: "All shoes", d: "Every style we stock, from running shoes to handmade leather." },
  new: { t: "New in", d: "The latest pairs to land in store this season. New drops every week.", sort: "newest", isNew: true },
  men: { t: "Men's shoes", d: "Sneakers, runners, boots and handmade leather, in UK sizes 6–11.", g: "men" },
  women: { t: "Women's shoes", d: "Heels, sneakers, runners, sandals and boots, in UK sizes 3–7.", g: "women" },
  sale: { t: "Sale", d: "Authentic styles at reduced prices, while sizes last.", sale: true },
  sneakers: { t: "Sneakers", d: "Court classics, high-tops and lifestyle runners.", cat: "sneakers" },
  running: { t: "Running & training", d: "Cushioned runners and gym shoes.", cat: "running" },
  formal: { t: "Formal & leather", d: "Hand-stitched in Kandy from full-grain Ceylon leather.", cat: "formal" },
  heels: { t: "Heels", d: "Pumps, stilettos and strappy heels for office days, weddings and evenings.", cat: "heels" },
  boots: { t: "Boots", d: "Leather and weather-ready boots for monsoon season and hill-country weekends.", cat: "boots" },
  sandals: { t: "Sandals", d: "Easy sandals for beach towns and hot days.", cat: "sandals" },
  atelier: { t: "Sencrea Atelier", d: "Handmade leather shoes from our family workshop in Kandy.", brand: "Sencrea Atelier" },
};

/* Resolve the route into a locked "base" filter plus a title. */
function resolve(parts, query) {
  const base = { g: null, cat: null, brand: null, sale: false, isNew: false, sort: "featured" };
  let t, d, trail = [["Home", "/"]];
  if (parts[0] === "brand") {
    const b = brandBySlug[parts[1]]; if (!b) return null;
    base.brand = b; t = b; d = `Authentic ${b} shoes, delivered across Sri Lanka.`;
    trail.push(["Brands", "/brands"], [b, ""]);
  } else if (parts[0] === "search") {
    t = query.get("q") ? `Results for “${query.get("q")}”` : "Search"; d = "";
    trail.push(["Search", ""]);
  } else {
    const [a, b] = [parts[1] || "", parts[2] || ""];
    const c = COLLECTIONS[a]; if (!c) return null;
    Object.assign(base, { g: c.g || null, cat: c.cat || null, brand: c.brand || null, sale: !!c.sale, isNew: !!c.isNew, sort: c.sort || "featured" });
    t = c.t; d = c.d;
    trail.push(["Shop", "/shop"]);
    if (a) trail.push([c.t, b ? `/shop/${a}` : ""]);
    if (b) { if (!CATS[b] || !c.g) return null; base.cat = b; t = `${GEN[c.g]}'s ${CATS[b].toLowerCase()}`; d = ""; trail.push([CATS[b], ""]); }
  }
  return { base, t, d, trail };
}

/* Visual "shop by category" tiles for the Men and Women landing pages. */
function catTiles(g) {
  const cats = Object.entries(CATS).map(([k, v]) => {
    const ps = PRODUCTS.filter(p => p.cat === k && (p.g === g || p.g === "unisex"));
    const pick = ps.find(p => p.g === g && !isCut(p.img)) || ps.find(p => !isCut(p.img)) || ps[0];
    return ps.length ? `<a class="ctile" href="/shop/${g}/${k}"><span class="ctimg"><img src="${IMG(pick.img)}" alt="" loading="lazy"></span><b>${v}</b><small>${ps.length} style${ps.length === 1 ? "" : "s"}</small></a>` : "";
  }).join("");
  return `<nav class="ctiles" aria-label="Shop ${GEN[g].toLowerCase()}'s shoes by category">${cats}<a class="ctile ctile-sale" href="/shop/sale?g=${g}"><span class="ctimg"><span>Up to<br><b>${Math.max(...PRODUCTS.filter(p => p.g === g || p.g === "unisex").map(p => p.was ? Math.round((1 - p.p / p.was) * 100) : 0))}% off</b></span></span><b>Sale</b><small>While sizes last</small></a></nav>`;
}

export function shopView(ctx) {
  const { parts, query } = ctx;
  const R = resolve(parts, query);
  if (!R) return null;
  const { base } = R;
  const st = {
    q: query.get("q") || "",
    g: new Set((query.get("g") || "").split(",").filter(Boolean)),
    cat: new Set((query.get("cat") || "").split(",").filter(Boolean)),
    brand: new Set((query.get("brand") || "").split(",").filter(Boolean)),
    size: new Set((query.get("size") || "").split(",").filter(Boolean).map(Number)),
    price: new Set((query.get("price") || "").split(",").filter(Boolean)),
    col: new Set((query.get("col") || "").split(",").filter(Boolean)),
    sale: query.get("sale") === "1", stock: query.get("stock") === "1",
    sort: query.get("sort") || base.sort, shown: Math.max(PAGE, +query.get("show") || PAGE),
  };
  const inBase = p => (!base.g || p.g === base.g || p.g === "unisex") && (!base.cat || p.cat === base.cat) && (!base.brand || p.b === base.brand) && (!base.sale || p.was) && (!base.isNew || isNew(p));
  // On Men/Women pages, shoes made for that gender come before unisex styles.
  const gRank = p => base.g && p.g !== base.g ? 1 : 0;
  const pool = PRODUCTS.filter(inBase);

  function match(p) {
    if (st.q) {
      const words = st.q.toLowerCase().split(/\s+/);
      const hay = (p.b + " " + p.n + " " + p.c + " " + CATS[p.cat] + " " + GEN[p.g] + " " + p.col).toLowerCase();
      if (!words.every(w => hay.includes(w))) return false;
    }
    if (st.g.size && !(st.g.has(p.g) || (p.g === "unisex" && (st.g.has("men") || st.g.has("women"))))) return false;
    if (st.cat.size && !st.cat.has(p.cat)) return false;
    if (st.brand.size && !st.brand.has(p.b)) return false;
    if (st.col.size && !st.col.has(p.col)) return false;
    if (st.sale && !p.was) return false;
    if (st.price.size && ![...st.price].some(k => { const r = PRICES.find(x => x[0] === k); return r && p.p >= r[2] && p.p <= r[3]; })) return false;
    if (st.size.size) { if (![...st.size].some(s => p.sizes.includes(s) && (!st.stock || p.stock[s] > 0))) return false; }
    else if (st.stock && soldOut(p)) return false;
    return true;
  }
  const count = fn => pool.filter(fn).length;
  const chk = (name, val, label, n) => `<label class="fchk"><input type="checkbox" name="${name}" value="${esc(val)}" ${n ? "" : "disabled"}><span>${label}</span><em>${n}</em></label>`;
  const myS = state.sizes;
  function filtersHTML() {
    const brands = BRANDS.filter(b => pool.some(p => p.b === b));
    const sizes = [...new Set(pool.flatMap(p => p.sizes))].sort((a, b) => a - b);
    return `
    ${!base.g ? `<details open><summary>Gender</summary>${Object.entries(GEN).map(([k, v]) => chk("g", k, v, count(p => p.g === k))).join("")}</details>` : ""}
    ${!base.cat ? `<details open><summary>Category</summary>${Object.entries(CATS).map(([k, v]) => chk("cat", k, v, count(p => p.cat === k))).join("")}</details>` : ""}
    ${!base.brand ? `<details open><summary>Brand</summary>${brands.map(b => chk("brand", b, esc(b), count(p => p.b === b))).join("")}</details>` : ""}
    <details open><summary>Size (UK)</summary>${(myS.men || myS.women) ? `<p class="fhint">Your saved size: UK ${myS.men || myS.women}</p>` : ""}<div class="fsizes">${sizes.map(s => `<label class="fsz"><input type="checkbox" name="size" value="${s}"><span>${s}</span></label>`).join("")}</div></details>
    <details open><summary>Price</summary>${PRICES.map(([k, l, lo, hi]) => chk("price", k, l, count(p => p.p >= lo && p.p <= hi))).join("")}</details>
    <details><summary>Colour</summary><div class="fcols">${Object.entries(COLS).filter(([k]) => pool.some(p => p.col === k)).map(([k, v]) => `<label class="fcol"><input type="checkbox" name="col" value="${k}"><i style="background:${v}" aria-hidden="true"></i><span>${k[0].toUpperCase() + k.slice(1)}</span></label>`).join("")}</div></details>
    <div class="ftoggles">${!base.sale ? `<label class="tgl"><input type="checkbox" name="sale"><span aria-hidden="true"></span>On sale only</label>` : ""}<label class="tgl"><input type="checkbox" name="stock"><span aria-hidden="true"></span>Hide sold-out sizes</label></div>`;
  }

  const html = `
  <div class="wrap plp">
    ${crumbs(R.trail)}
    <header class="plp-head">
      <div><h1 class="h1" tabindex="-1">${esc(R.t)}</h1>${R.d ? `<p class="sub">${esc(R.d)}</p>` : ""}</div>
      ${parts[0] === "search" ? `<form class="plp-search" role="search" data-plpsearch><label class="search">${ICON.search}<input name="q" type="search" value="${esc(st.q)}" placeholder="Search shoes or brands" aria-label="Search shoes or brands"></label></form>` : ""}
    </header>
    ${!parts[0] || parts[0] === "shop" && !parts[1] ? `<div class="qlinks" aria-label="Shop by category">${Object.entries(CATS).map(([k, v]) => `<a href="/shop/${k}">${v}</a>`).join("")}<a href="/shop/sale" class="sale">Sale</a></div>` : ""}
    ${base.g && !base.cat ? catTiles(base.g) : ""}
    ${base.isNew ? `<div class="qlinks seg-links" aria-label="New in by gender">${[["", "All new"], ["men", "Men"], ["women", "Women"]].map(([k, l]) => `<a href="/shop/new${k ? "?g=" + k : ""}"${(st.g.size === 1 ? st.g.has(k) : !k) ? ' aria-current="true"' : ""}>${l}</a>`).join("")}</div>` : ""}
    <div class="plp-bar">
      <p class="sub" id="resultTxt" aria-live="polite"></p>
      <div class="shop-tools">
        <button class="fbtn" id="fOpen" aria-controls="fdrawer" aria-expanded="false">${ICON.menu}Filter <span id="fcount"></span></button>
        <label class="sortw"><span>Sort by</span><select id="sort" aria-label="Sort products">${Object.entries(SORTS).map(([k, [l]]) => `<option value="${k}">${l}</option>`).join("")}</select></label>
      </div>
    </div>
    <div class="chips" id="chips"></div>
    <div class="shop">
      <aside class="fside" aria-label="Filters"><h2 class="sr">Filters</h2><div class="filters" id="filtersDesk">${filtersHTML()}</div></aside>
      <div>
        <div class="grid" id="grid" aria-label="Products"></div>
        <div class="morew" id="moreWrap"><p id="moreInfo"></p><div class="mbar" aria-hidden="true"><i id="moreBar"></i></div><button class="btn btn-line" id="moreBtn">Load more</button></div>
      </div>
    </div>
  </div>
  <div id="plpRecent"></div>
  <aside class="fdrawer" id="fdrawer" aria-label="Filters" aria-hidden="true" inert>
    <div class="dh"><h3>Filter</h3><button class="ib dclose" id="fClose" aria-label="Close filters">${ICON.close}</button></div>
    <div class="filters" id="filtersMob">${filtersHTML()}</div>
    <div class="fdf"><button class="btn btn-line" id="fReset">Clear all</button><button class="btn btn-dark" id="fApply">Show results</button></div>
  </aside>`;

  function syncURL() {
    const u = new URLSearchParams();
    if (st.q) u.set("q", st.q);
    ["g", "cat", "brand", "size", "price", "col"].forEach(k => st[k].size && u.set(k, [...st[k]].join(",")));
    if (st.sale) u.set("sale", "1"); if (st.stock) u.set("stock", "1");
    if (st.sort !== base.sort) u.set("sort", st.sort);
    if (st.shown > PAGE) u.set("show", st.shown);
    const s = u.toString();
    history.replaceState(history.state, "", location.pathname + (s ? "?" + s : ""));
  }
  function chips() {
    const c = [];
    if (st.q && parts[0] !== "search") c.push(["q", "", `“${esc(st.q)}”`]);
    st.g.forEach(v => c.push(["g", v, GEN[v]])); st.cat.forEach(v => c.push(["cat", v, CATS[v]])); st.brand.forEach(v => c.push(["brand", v, esc(v)]));
    [...st.size].sort((a, b) => a - b).forEach(v => c.push(["size", v, "UK " + v]));
    st.price.forEach(v => { const r = PRICES.find(x => x[0] === v); r && c.push(["price", v, r[1]]); });
    st.col.forEach(v => c.push(["col", v, v[0].toUpperCase() + v.slice(1)]));
    if (st.sale) c.push(["sale", "", "On sale"]); if (st.stock) c.push(["stock", "", "Hide sold out"]);
    return c;
  }
  let root;
  function syncInputs() {
    $$(".filters input", root).forEach(i => {
      const n = i.name;
      if (n === "sale") i.checked = st.sale; else if (n === "stock") i.checked = st.stock;
      else i.checked = st[n].has(n === "size" ? +i.value : i.value);
    });
  }
  function render(keepFocus) {
    const cmp = SORTS[st.sort] ? SORTS[st.sort][1] : SORTS.featured[1];
    const list = pool.filter(match).sort((a, b) => (st.sort === "featured" ? gRank(a) - gRank(b) : 0) || cmp(a, b));
    const shown = list.slice(0, st.shown);
    $("#grid", root).innerHTML = shown.length ? shown.map(p => cardHTML(p)).join("") :
      `<div class="empty-grid"><h3>No shoes match ${st.q && !chips().length ? `“${esc(st.q)}”` : "these filters"}</h3><p>Try removing a filter, checking the spelling or browsing a category.</p>
       <div class="done-b">${chips().length ? '<button class="btn btn-dark" data-clear>Clear all filters</button>' : ""}<a class="btn btn-line" href="/shop">Browse all shoes</a></div></div>`;
    $("#resultTxt", root).textContent = `${list.length} style${list.length === 1 ? "" : "s"} · prices include VAT`;
    $("#moreWrap", root).hidden = list.length <= st.shown;
    $("#moreInfo", root).textContent = `You've viewed ${shown.length} of ${list.length} styles`;
    $("#moreBar", root).style.width = (list.length ? shown.length / list.length * 100 : 0) + "%";
    const c = chips();
    $("#chips", root).innerHTML = c.map(([k, v, l]) => `<button class="chip" data-rm="${k}" data-v="${esc(v)}" aria-label="Remove filter ${esc(l)}">${l} <span aria-hidden="true">×</span></button>`).join("") + (c.length ? `<button class="chip clear" data-clear>Clear all</button>` : "");
    const n = c.length;
    $("#fcount", root).textContent = n ? `(${n})` : "";
    $("#fApply", root).textContent = `Show ${list.length} result${list.length === 1 ? "" : "s"}`;
    $("#sort", root).value = st.sort;
    syncURL();
  }

  return {
    title: R.t, desc: R.d || "Shop authentic shoes and sneakers in Sri Lanka.",
    html,
    mount(r) {
      root = r;
      syncInputs(); render();
      // recently viewed rail under results
      const rec = state.recent.map(id => PRODUCTS.find(p => p.id === id)).filter(Boolean).slice(0, 8);
      if (rec.length) $("#plpRecent", root).innerHTML = railHTML("Recently viewed", rec);
      const fd = $("#fdrawer", root);
      const openF = o => { fd.classList.toggle("open", o); fd.setAttribute("aria-hidden", !o); o ? fd.removeAttribute("inert") : fd.setAttribute("inert", ""); document.body.classList.toggle("open-f", o); $("#fOpen", root).setAttribute("aria-expanded", o); lock(); if (o) setTimeout(() => $("#fClose", root).focus(), 50); else $("#fOpen", root).focus(); };
      const off = [];
      const L = (el, ev, fn) => { el.addEventListener(ev, fn); off.push(() => el.removeEventListener(ev, fn)); };
      L(root, "change", e => {
        const i = e.target;
        if (i.id === "sort") { st.sort = i.value; render(); return; }
        if (!i.closest(".filters")) return;
        const { name, value, checked } = i;
        if (name === "sale") st.sale = checked; else if (name === "stock") st.stock = checked;
        else { const set = st[name]; const v = name === "size" ? +value : value; checked ? set.add(v) : set.delete(v); }
        st.shown = PAGE; syncInputs(); render();
      });
      L(root, "click", e => {
        const rm = e.target.closest("[data-rm]");
        if (rm) {
          const k = rm.dataset.rm, v = rm.dataset.v;
          if (k === "q") st.q = ""; else if (k === "sale") st.sale = false; else if (k === "stock") st.stock = false; else st[k].delete(k === "size" ? +v : v);
          syncInputs(); render(); ($("#chips .chip", root) || $("#grid", root)).focus?.(); return;
        }
        if (e.target.closest("[data-clear]")) { ["g", "cat", "brand", "size", "price", "col"].forEach(k => st[k].clear()); st.sale = st.stock = false; if (parts[0] !== "search") st.q = ""; st.shown = PAGE; syncInputs(); render(); return; }
        if (e.target.closest("#moreBtn")) { const before = st.shown; st.shown += PAGE; render(); const nxt = $$("#grid .card", root)[before]; nxt && nxt.querySelector(".info").focus({ preventScroll: true }); return; }
        if (e.target.closest("#fOpen")) openF(true);
        if (e.target.closest("#fClose") || e.target.closest("#fApply")) openF(false);
        if (e.target.closest("#fReset")) { ["g", "cat", "brand", "size", "price", "col"].forEach(k => st[k].clear()); st.sale = st.stock = false; syncInputs(); render(); }
      });
      L($("#scrim"), "click", () => fd.classList.contains("open") && openF(false));
      const esc_ = e => { if (e.key === "Escape" && fd.classList.contains("open")) openF(false); };
      L(window, "keydown", esc_);
      const sf = $("[data-plpsearch]", root);
      if (sf) L(sf, "submit", e => { e.preventDefault(); const v = sf.q.value.trim(); window.__nav("/search?q=" + encodeURIComponent(v)); });
      return () => { off.forEach(f => f()); document.body.classList.remove("open-f"); lock(); };
    },
  };
}

export function brandsView() {
  const tiles = BRANDS.map(b => {
    const ps = PRODUCTS.filter(p => p.b === b);
    return `<a class="btile" href="/brand/${slug(b)}"><div class="bimgs">${ps.slice(0, 3).map(p => `<img src="${p.img.endsWith(".webp") ? "/hero/" + p.img : "/img/" + p.img + ".jpg"}" alt="" loading="lazy"${p.img.endsWith(".webp") ? ' class="cut"' : ""}>`).join("")}</div><div class="bt"><h2>${esc(b)}</h2><span>${ps.length} style${ps.length === 1 ? "" : "s"}</span></div></a>`;
  }).join("");
  return {
    title: "Brands", desc: "Shop authentic Nike, Jordan, New Balance, Converse, Vans, Puma and Sencrea Atelier.",
    html: `<div class="wrap page">${crumbs([["Home", "/"], ["Brands", ""]])}<h1 class="h1" tabindex="-1">Brands</h1><p class="sub">Sourced from authorised distributors only.</p><div class="btiles">${tiles}</div></div>`,
  };
}
