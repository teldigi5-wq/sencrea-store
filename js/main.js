/* App bootstrap: router, header (mega menu + live search), mini bag, global handlers. */
import { $, $$, esc, fmt, state, on, toast, announce, addToBag, setQty, removeLine, toggleWish, addSearch, clearSearches, LS, emailOK, reduceMotion } from "./core.js";
import { PRODUCTS, byId, BRANDS, CATS, GEN, slug, IMG, isCut } from "./data.js";
import { ICON, imgTag, openModal, closeModal, openDrawer, closeDrawers, renderMiniBag, renderWishCount, lock } from "./ui.js";
import { homeView, notFoundView } from "./views/home.js";
import { shopView, brandsView } from "./views/shop.js";
import { productView } from "./views/product.js";
import { cartView, checkoutView, orderView } from "./views/cart.js";
import { accountView, wishlistView } from "./views/account.js";
import { helpView, storesView, aboutView, contactView, trackView, raffleView } from "./views/info.js";

const SITE = "Sencrea";
const app = $("#app");

/* ================= ROUTER ================= */
const ROUTES = [
  [/^$/, homeView],
  [/^(shop|brand|search)(\/|$)/, shopView],
  [/^brands$/, brandsView],
  [/^product\/[\w-]+$/, productView],
  [/^cart$/, cartView],
  [/^checkout$/, checkoutView],
  [/^order\/[\w-]+$/, orderView],
  [/^account$/, accountView],
  [/^wishlist$/, wishlistView],
  [/^help(\/[\w-]+)?$/, helpView],
  [/^stores$/, storesView],
  [/^about$/, aboutView],
  [/^contact$/, contactView],
  [/^track$/, trackView],
  [/^launches\/air-jordan-12$/, raffleView],
];

let cleanup = null, firstRender = true;
const scrollMem = {};
history.scrollRestoration = "manual";

function render({ pop = false } = {}) {
  const path = decodeURIComponent(location.pathname).replace(/^\/+|\/+$/g, "");
  const parts = path.split("/").filter(Boolean);
  const query = new URLSearchParams(location.search);
  const ctx = { path, parts, query };
  let view = null;
  for (const [re, fn] of ROUTES) if (re.test(path)) { view = fn(ctx); break; }
  if (view && view.redirect) return nav(view.redirect, { replace: true });
  if (!view) view = notFoundView();

  if (cleanup) { try { cleanup(); } catch (e) { console.error(e); } cleanup = null; }
  closeDrawers(true); closeModal(); closeMenus();

  const el = document.createElement("div");
  el.className = "view"; el.innerHTML = view.html;
  app.replaceChildren(el);

  document.title = view.title ? `${view.title} | ${SITE}` : `${SITE} — Premium shoes & sneakers in Sri Lanka`;
  $('meta[name="description"]').content = view.desc || $('meta[name="description"]').dataset.default;
  $('link[rel="canonical"]').href = location.origin + location.pathname;
  $('meta[property="og:title"]').content = document.title;
  $('meta[property="og:image"]').content = location.origin + (view.image || "/img/1556906781-9a412961c28c.jpg");
  document.body.classList.toggle("is-checkout", !!view.checkout);
  document.body.dataset.route = parts[0] || "home";
  setActiveNav(path);

  const c = view.mount && view.mount(el, ctx);
  if (typeof c === "function") cleanup = c;
  revealInit(el);

  // scroll + focus management
  const key = location.pathname + location.search;
  if (pop && scrollMem[key] != null) requestAnimationFrame(() => scrollTo(0, scrollMem[key]));
  else if (location.hash && $(location.hash, el)) $(location.hash, el).scrollIntoView();
  else scrollTo(0, 0);
  if (!firstRender) {
    const h = el.querySelector("h1");
    if (h) { if (!h.hasAttribute("tabindex")) h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); }
    announce((view.title || "Home") + " page");
  }
  firstRender = false;
}

export function nav(to, { replace = false } = {}) {
  const u = new URL(to, location.origin);
  if (u.origin !== location.origin) { location.href = to; return; }
  scrollMem[location.pathname + location.search] = scrollY;
  history[replace ? "replaceState" : "pushState"]({}, "", u.pathname + u.search + u.hash);
  render();
}
window.__nav = nav;
addEventListener("popstate", () => render({ pop: true }));

// intercept internal links
document.addEventListener("click", e => {
  const a = e.target.closest("a[href]");
  if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  if (a.target === "_blank" || a.hasAttribute("download")) return;
  const href = a.getAttribute("href");
  if (!href || href.startsWith("#") || /^(https?:|mailto:|tel:)/.test(href) && !href.startsWith(location.origin)) return;
  e.preventDefault();
  const u = new URL(href, location.href);
  if (u.pathname === location.pathname && u.search === location.search && u.hash) { const t = document.querySelector(u.hash); t && t.scrollIntoView({ behavior: reduceMotion() ? "auto" : "smooth" }); return; }
  nav(u.pathname + u.search + u.hash);
});

function setActiveNav(path) {
  $$("[data-navkey]").forEach(a => {
    const k = a.dataset.navkey;
    const on_ = k === path || (k && path.startsWith(k + "/")) || (k === "brands" && path.startsWith("brand/"));
    on_ ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current");
  });
}

/* ================= REVEAL ================= */
let io;
function revealInit(root) {
  if (!io) io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); } }), { threshold: .08 });
  $$(".rv", root).forEach(el => io.observe(el));
}

/* ================= HEADER: MEGA MENU ================= */
const genBrands = g => BRANDS.filter(b => PRODUCTS.some(p => p.b === b && (p.g === g || p.g === "unisex"))).map(b => [b, "/brand/" + slug(b)]);
const genCats = g => Object.entries(CATS).filter(([k]) => PRODUCTS.some(p => p.cat === k && (p.g === g || p.g === "unisex"))).map(([k, v]) => [v, `/shop/${g}/${k}`]);
const mega = {
  new: { cols: [["New in", [["All new arrivals", "/shop/new"], ["New for women", "/shop/new?g=women"], ["New for men", "/shop/new?g=men"], ["Coming soon: raffles", "/launches/air-jordan-12"]]], ["Trending", [["Bestsellers", "/shop?sort=popular"], ["Top rated", "/shop?sort=rated"], ["Air Force 1", "/search?q=air%20force"], ["Air Jordan 1", "/search?q=jordan%201"], ["Wedding edit", "/shop/women/heels"]]]], feat: "ultraboost" },
  men: { cols: [["Shoes", [["All men's shoes", "/shop/men"], ...genCats("men"), ["New in", "/shop/new?g=men"], ["Sale", "/shop/sale?g=men"]]], ["Brands", genBrands("men")]], feat: "aj1royal" },
  women: { cols: [["Shoes", [["All women's shoes", "/shop/women"], ...genCats("women"), ["New in", "/shop/new?g=women"], ["Sale", "/shop/sale?g=women"]]], ["Brands", genBrands("women")]], feat: "rsx" },
  brands: { cols: [["Global brands", BRANDS.filter(b => !b.startsWith("Sencrea")).map(b => [b, "/brand/" + slug(b)])], ["Our labels", BRANDS.filter(b => b.startsWith("Sencrea")).map(b => [b, "/brand/" + slug(b)]).concat([["All brands", "/brands"]])]], feat: "vomero" },
};
function megaHTML(k) {
  const m = mega[k], f = byId[m.feat];
  return `<div class="wrap mega-in">${m.cols.map(([h, ls]) => `<div><h3>${h}</h3><ul>${ls.map(([l, href]) => `<li><a href="${href}">${esc(l)}</a></li>`).join("")}</ul></div>`).join("")}
   <a class="mega-feat" href="/product/${f.id}">${imgTag(f.img, "")}<span><small>Featured</small><b>${esc(f.n)}</b>${fmt(f.p)}</span></a></div>`;
}
let megaT;
function openMega(k, btn) {
  clearTimeout(megaT);
  const panel = $("#mega");
  if (panel.dataset.k !== k) { panel.innerHTML = megaHTML(k); panel.dataset.k = k; }
  panel.classList.add("open"); panel.removeAttribute("inert");
  $$("[data-mega]").forEach(b => b.setAttribute("aria-expanded", b.dataset.mega === k));
}
function closeMega(now) {
  clearTimeout(megaT);
  const f = () => { $("#mega").classList.remove("open"); $("#mega").setAttribute("inert", ""); $$("[data-mega]").forEach(b => b.setAttribute("aria-expanded", "false")); };
  now ? f() : megaT = setTimeout(f, 160);
}
$$("[data-mega]").forEach(b => {
  const li = b.closest("li");
  li.addEventListener("mouseenter", () => matchMedia("(hover:hover)").matches && openMega(b.dataset.mega, b));
  li.addEventListener("mouseleave", () => closeMega());
  b.addEventListener("click", e => { e.preventDefault(); b.getAttribute("aria-expanded") === "true" ? closeMega(true) : (openMega(b.dataset.mega, b), setTimeout(() => $("#mega a")?.focus(), 30)); });
});
$("#mega").addEventListener("mouseenter", () => clearTimeout(megaT));
$("#mega").addEventListener("mouseleave", () => closeMega());
$("#mega").addEventListener("focusout", e => { if (!e.relatedTarget || !$("#mega").contains(e.relatedTarget) && !e.relatedTarget.closest("[data-mega]")) closeMega(true); });
$("#mega").addEventListener("click", e => { if (e.target.closest("a")) closeMega(true); });

/* ================= HEADER: LIVE SEARCH ================= */
const POPULAR = ["Air Force 1", "Jordan 1", "Running", "Leather", "Sale", "White sneakers"];
function suggest(q) {
  q = q.trim().toLowerCase();
  if (!q) {
    return `${state.searches.length ? `<div class="sg-h"><h3>Recent searches</h3><button class="link" data-clearsearch>Clear</button></div><ul class="sg-chips">${state.searches.map(s => `<li><a href="/search?q=${encodeURIComponent(s)}" role="option">${esc(s)}</a></li>`).join("")}</ul>` : ""}
     <div class="sg-h"><h3>Popular searches</h3></div><ul class="sg-chips">${POPULAR.map(s => `<li><a href="/search?q=${encodeURIComponent(s)}" role="option">${esc(s)}</a></li>`).join("")}</ul>
     <div class="sg-h"><h3>Trending</h3></div><ul class="sg-prods">${[...PRODUCTS].sort((a, b) => b.sold - a.sold).slice(0, 3).map(sgProd).join("")}</ul>`;
  }
  const words = q.split(/\s+/);
  const hits = PRODUCTS.filter(p => { const h = (p.b + " " + p.n + " " + p.c + " " + CATS[p.cat] + " " + p.col).toLowerCase(); return words.every(w => h.includes(w)); });
  const brands = BRANDS.filter(b => b.toLowerCase().includes(q)).slice(0, 3);
  const cats = Object.entries(CATS).filter(([k, v]) => v.toLowerCase().includes(q) || k.includes(q)).slice(0, 3);
  if (!hits.length && !brands.length && !cats.length) return `<p class="sg-none">No results for “${esc(q)}”. Try “Nike”, “running” or “leather”.</p><div class="sg-h"><h3>Popular searches</h3></div><ul class="sg-chips">${POPULAR.map(s => `<li><a href="/search?q=${encodeURIComponent(s)}" role="option">${esc(s)}</a></li>`).join("")}</ul>`;
  return `${brands.length || cats.length ? `<ul class="sg-links">${brands.map(b => `<li><a href="/brand/${slug(b)}" role="option">${ICON.search}<span>${esc(b)} <small>Brand</small></span></a></li>`).join("")}${cats.map(([k, v]) => `<li><a href="/shop/${k}" role="option">${ICON.search}<span>${esc(v)} <small>Category</small></span></a></li>`).join("")}</ul>` : ""}
   ${hits.length ? `<div class="sg-h"><h3>Products</h3></div><ul class="sg-prods">${hits.slice(0, 5).map(sgProd).join("")}</ul>` : ""}
   <a class="sg-all" href="/search?q=${encodeURIComponent(q)}" role="option">See all ${hits.length} result${hits.length === 1 ? "" : "s"} for “${esc(q)}” ${ICON.chev}</a>`;
}
const sgProd = p => `<li><a href="/product/${p.id}" role="option"><span class="sgi">${imgTag(p.img, "")}</span><span><b>${esc(p.n)}</b><small>${esc(p.b)} · ${esc(p.c)}</small></span><em>${fmt(p.p)}</em></a></li>`;

function bindSearch(input, panel, onClose) {
  let idx = -1;
  const opts = () => $$('[role="option"]', panel);
  const show = () => { panel.innerHTML = suggest(input.value); panel.hidden = false; input.setAttribute("aria-expanded", "true"); idx = -1; };
  const hide = () => { panel.hidden = true; input.setAttribute("aria-expanded", "false"); input.removeAttribute("aria-activedescendant"); };
  input.addEventListener("focus", show);
  input.addEventListener("input", show);
  input.addEventListener("keydown", e => {
    const o = opts();
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault(); if (!o.length) return;
      idx = (idx + (e.key === "ArrowDown" ? 1 : -1) + o.length) % o.length;
      o.forEach((x, i) => { x.classList.toggle("act", i === idx); x.id = "sgo" + i; });
      input.setAttribute("aria-activedescendant", o[idx].id); o[idx].scrollIntoView({ block: "nearest" });
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (idx > -1 && o[idx]) { o[idx].click(); return; }
      const v = input.value.trim(); if (!v) return;
      addSearch(v); hide(); input.blur(); onClose && onClose(); nav("/search?q=" + encodeURIComponent(v));
    } else if (e.key === "Escape") { hide(); input.blur(); onClose && onClose(); }
  });
  panel.addEventListener("mousedown", e => e.preventDefault()); // keep focus while clicking
  panel.addEventListener("click", e => {
    if (e.target.closest("[data-clearsearch]")) { clearSearches(); show(); return; }
    const a = e.target.closest("a"); if (!a) return;
    if (input.value.trim()) addSearch(input.value);
    hide(); input.value = ""; input.blur(); onClose && onClose();
  });
  input.addEventListener("blur", () => setTimeout(hide, 120));
}
bindSearch($("#q"), $("#sg"));

/* mobile search overlay */
const sov = $("#sov");
function openSearch() { sov.classList.add("open"); sov.removeAttribute("inert"); sov.setAttribute("aria-hidden", "false"); lock(); setTimeout(() => $("#qm").focus(), 50); }
function closeSearch() { sov.classList.remove("open"); sov.setAttribute("inert", ""); sov.setAttribute("aria-hidden", "true"); lock(); }
$("#searchBtn").onclick = openSearch;
$("#sovClose").onclick = () => { closeSearch(); $("#searchBtn").focus(); };
bindSearch($("#qm"), $("#sgm"), closeSearch);

/* mobile menu */
const menuBtn = $("#menuBtn"), mnav = $("#mnav");
function setMenu(o) {
  document.body.classList.toggle("open-menu", o);
  menuBtn.setAttribute("aria-expanded", o); menuBtn.setAttribute("aria-label", o ? "Close menu" : "Open menu");
  menuBtn.innerHTML = o ? ICON.close : ICON.menu;
  o ? mnav.removeAttribute("inert") : mnav.setAttribute("inert", "");
  lock();
}
menuBtn.onclick = () => setMenu(!document.body.classList.contains("open-menu"));
mnav.addEventListener("click", e => { if (e.target.closest("a")) setMenu(false); });
function closeMenus() { setMenu(false); closeMega(true); closeSearch(); }
const setH = () => document.documentElement.style.setProperty("--hh", $("header.hdr").getBoundingClientRect().bottom + "px");
setH(); addEventListener("resize", setH); addEventListener("scroll", setH, { passive: true });
addEventListener("resize", () => { if (innerWidth > 1100) setMenu(false); });

/* header shadow + hide-on-scroll for more room on phones */
let lastY = 0;
addEventListener("scroll", () => {
  const y = scrollY, h = $("header.hdr");
  h.classList.toggle("scrolled", y > 10);
  if (innerWidth < 700 && !document.body.classList.contains("open-menu")) h.classList.toggle("tuck", y > 300 && y > lastY + 4);
  if (y < lastY - 4 || y < 300) h.classList.remove("tuck");
  lastY = y;
  $("#toTop").classList.toggle("show", y > 900);
  document.body.classList.toggle("scrolled", y > 320);
}, { passive: true });
$("#toTop").onclick = () => scrollTo({ top: 0, behavior: reduceMotion() ? "auto" : "smooth" });

/* announcement bar rotation */
{
  const msgs = $$(".ann span"); let i = 0;
  if (msgs.length > 1 && !reduceMotion()) setInterval(() => { msgs[i].classList.remove("on"); i = (i + 1) % msgs.length; msgs[i].classList.add("on"); }, 4500);
}

/* ================= GLOBAL HANDLERS ================= */
document.addEventListener("click", e => {
  let t;
  // wishlist hearts
  if ((t = e.target.closest("[data-wish]"))) { e.preventDefault(); toggleWish(t.dataset.wish); return; }
  // quick add on cards
  if ((t = e.target.closest(".qa-btn"))) {
    e.preventDefault(); const qa = t.closest(".qa"), o = !qa.classList.contains("open");
    $$(".qa.open").forEach(x => { x.classList.remove("open"); x.querySelector(".qa-btn").setAttribute("aria-expanded", "false"); });
    qa.classList.toggle("open", o); t.setAttribute("aria-expanded", o); if (o) qa.querySelector("[data-qadd]")?.focus();
    return;
  }
  if ((t = e.target.closest("[data-qadd]"))) {
    e.preventDefault(); const id = t.closest("[data-qa]").dataset.qa;
    if (addToBag(id, +t.dataset.qadd, 1)) { t.closest(".qa").classList.remove("open"); openDrawer("bagDrawer"); }
    return;
  }
  if (!e.target.closest(".qa")) $$(".qa.open").forEach(x => x.classList.remove("open"));
  // bag line controls (drawer + bag page)
  if ((t = e.target.closest("[data-r]"))) { removeLine(+t.dataset.r); return; }
  if ((t = e.target.closest("[data-iq]"))) { const i = +t.dataset.iq; setQty(i, state.bag[i].q + 1); return; }
  if ((t = e.target.closest("[data-dq]"))) { const i = +t.dataset.dq; setQty(i, state.bag[i].q - 1); return; }
  // rails
  if ((t = e.target.closest("[data-rail]"))) { const r = t.closest(".wrap").querySelector(".rail"); r.scrollBy({ left: +t.dataset.rail * r.clientWidth * .85, behavior: reduceMotion() ? "auto" : "smooth" }); return; }
  // modal close
  if (e.target.closest("[data-close]")) { closeModal(); return; }
  // drawers
  if (e.target.closest(".drawer a")) closeDrawers(true);
});
$("#bagBtn").onclick = e => { e.preventDefault(); if (document.body.dataset.route === "cart") return; openDrawer("bagDrawer"); };
$$(".dclose").forEach(b => b.onclick = () => closeDrawers());
$("#scrim").onclick = () => { closeDrawers(); setMenu(false); };
addEventListener("keydown", e => {
  if (e.key !== "Escape") return;
  if ($("#modal").classList.contains("open")) return closeModal();
  if ($(".drawer.open")) return closeDrawers();
  if (sov.classList.contains("open")) { closeSearch(); return $("#searchBtn").focus(); }
  if ($("#mega").classList.contains("open")) { const b = $('[data-mega][aria-expanded="true"]'); closeMega(true); return b && b.focus(); }
  if (document.body.classList.contains("open-menu")) { setMenu(false); menuBtn.focus(); }
  $$(".qa.open").forEach(x => x.classList.remove("open"));
});

/* keep counters + mini bag in sync */
on("bag", d => renderMiniBag(d && d.added));
on("wish", renderWishCount);
on("profile", () => { const p = state.profile; $("#acctBtn").classList.toggle("signed", !!p.signed); $("#acctBtn").setAttribute("aria-label", p.signed ? `My account, ${p.name}` : "Sign in or create account"); });

/* newsletter (footer + popup) */
document.addEventListener("submit", e => {
  const f = e.target; if (!f.matches("[data-news]")) return;
  e.preventDefault(); const em = f.querySelector("input[type=email]");
  if (!emailOK(em.value)) { em.setAttribute("aria-invalid", "true"); em.focus(); toast("Enter a valid email address, e.g. name@example.com"); return; }
  LS.set("news", 1);
  f.outerHTML = `<div class="done mini-done" role="status"><b>You're on the list!</b> Use code <b>SENCREA10</b> for 10% off your first order.</div>`;
  if ($("#modal").classList.contains("open")) setTimeout(closeModal, 2200);
});
function schedulePopup() {
  if (LS.get("news", 0) || LS.get("popSeen", 0)) return;
  setTimeout(() => {
    if (document.querySelector(".modal.open,.drawer.open") || document.body.classList.contains("is-checkout") || LS.get("news", 0)) return schedulePopup();
    LS.set("popSeen", 1);
    openModal(`<div class="pop">${imgTag("1556906781-9a412961c28c", "")}<div><h2>Get 10% off your first order</h2><p class="lead">Join the Sencrea list for new drops, raffles and members-only sales.</p><form data-news novalidate><div class="fld"><label for="popEm" class="sr">Email address</label><input id="popEm" type="email" placeholder="Email address" autocomplete="email"></div><button class="btn btn-dark btn-block">Get my 10% code</button></form><button class="link" data-close>No thanks</button></div></div>`, { label: "Newsletter offer" });
  }, 30000);
}

/* WhatsApp float */
$("#waFloat").href = `https://wa.me/94771234567?text=${encodeURIComponent("Hi Sencrea! I have a question.")}`;

/* ================= BOOT ================= */
render();
renderMiniBag(); renderWishCount(); emitProfile();
function emitProfile() { const p = state.profile; $("#acctBtn").classList.toggle("signed", !!p.signed); }

// Branded intro: first visit to the homepage in a session only. It waits for the hero
// images (max 2.4 s) so the page appears complete, then lifts away.
const L = $("#loader");
const showIntro = location.pathname === "/" && !sessionStorage.getItem("sencrea.intro") && !/[?&]nointro\b/.test(location.search);
function endIntro() {
  document.body.classList.remove("is-loading");
  window.__startHero && window.__startHero();
  schedulePopup();
}
if (showIntro) {
  sessionStorage.setItem("sencrea.intro", "1");
  const bar = $("#lBar"), t0 = performance.now(), reduce = reduceMotion();
  const assets = ["/hero/vomero-lateral.webp", "/hero/airmax1.webp", "/hero/jordan1.webp", "/hero/superrep.webp"];
  let done = 0, finished = false;
  const tick = () => { bar.style.transform = `scaleX(${Math.max(.08, done / (assets.length + 1))})`; };
  const finish = () => {
    if (finished) return; finished = true; done = assets.length + 1; tick();
    setTimeout(() => {
      L.classList.add("done");
      setTimeout(() => L.remove(), reduce ? 0 : 650);
      endIntro();
    }, Math.max(0, (reduce ? 300 : 1700) - (performance.now() - t0)));
  };
  tick();
  Promise.all([...assets.map(src => new Promise(r => { const i = new Image(); i.onload = i.onerror = () => { done++; tick(); r(); }; i.src = src; })), document.fonts ? document.fonts.ready : 0]).then(finish);
  setTimeout(finish, 2800);
} else {
  L.remove(); endIntro();
}
window.__store = { PRODUCTS, state, addToBag, nav };
