/* Reusable UI pieces: icons, product cards, rails, breadcrumbs, modals, bag drawer. */
import { $, $$, esc, fmt, inst, sizeLbl, state, totals, on, LS, emit } from "./core.js";
import { byId, IMG, isCut, offPct, soldOut, FREE_DELIVERY, PRODUCTS } from "./data.js";

export const ICON = {
  heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/></svg>',
  bag: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
  user: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
  search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>',
  close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  menu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
  truck: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/></svg>',
  shield: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/><path d="M9 12l2 2 4-4"/></svg>',
  swap: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.3-5.6"/><path d="M4 4v4h4"/></svg>',
  card: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18"/></svg>',
  lock: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
  store: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v10h16V10M3 10l2-6h14l2 6M3 10h18"/><path d="M10 20v-5h4v5"/></svg>',
  chev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>',
  left: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>',
  check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>',
  bell: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/></svg>',
  ruler: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 15l12-12 6 6-12 12z"/><path d="M7 11l2 2M10 8l2 2M13 5l2 2"/></svg>',
  pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.5-7-12a7 7 0 0 1 14 0c0 5.5-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/></svg>',
  chat: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3z"/><path d="M8.5 8.5c0 3.5 3 6.5 6.5 6.5l1.2-1.3-2-1-1 1c-1.3-.5-2.4-1.6-3-3l1-1-1-2z"/></svg>',
  share: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>',
};

export const imgTag = (f, alt = "", extra = "") => `<img src="${IMG(f)}"${isCut(f) ? ' class="cut"' : ""} alt="${esc(alt)}" ${extra}>`;

export const stars = (r, big) => {
  let s = "";
  for (let i = 1; i <= 5; i++) { const f = Math.max(0, Math.min(1, r - i + 1)); s += `<i style="--f:${f * 100}%"></i>`; }
  return `<span class="stars${big ? " big" : ""}" role="img" aria-label="Rated ${r} out of 5">${s}</span>`;
};

export function priceHTML(p, cls = "price") {
  return `<div class="${cls}${p.was ? " sale" : ""}"><span>${fmt(p.p)}</span>${p.was ? `<s><span class="sr">Was </span>${fmt(p.was)}</s>` : ""}</div>`;
}

const LUX = new Set(["Limited", "Handmade", "Raffle", "Wedding edit"]);
export function cardHTML(p, opts = {}) {
  const out = soldOut(p), wished = state.wish.has(p.id);
  const inStock = p.sizes.filter(s => p.stock[s] > 0);
  return `<article class="card" data-id="${p.id}">
   <div class="phw">
    <a class="ph" href="/product/${p.id}" tabindex="-1" aria-hidden="true">${imgTag(p.img, "", 'loading="lazy"')}${p.imgs[1] ? `<img class="alt${isCut(p.imgs[1]) ? " cut" : ""}" src="${IMG(p.imgs[1])}" alt="" loading="lazy">` : ""}</a>
    ${p.tag ? `<span class="badge ${p.cls || (LUX.has(p.tag) ? "lux" : "")}">${esc(p.tag)}</span>` : ""}
    ${out ? '<span class="badge oos">Sold out</span>' : ""}
    <button class="wish${wished ? " on" : ""}" data-wish="${p.id}" aria-label="Save ${esc(p.n)} to wishlist" aria-pressed="${wished}">${ICON.heart}</button>
    ${!out && !opts.noQuick ? `<div class="qa" data-qa="${p.id}"><button class="qa-btn" aria-expanded="false">Quick add</button>
      <div class="qa-sizes" role="group" aria-label="Choose a size for ${esc(p.n)}">${inStock.map(s => `<button data-qadd="${s}" aria-label="Add UK ${s} to bag">${s}</button>`).join("")}</div></div>` : ""}
   </div>
   <a class="info" href="/product/${p.id}">
    <div class="brand">${esc(p.b)}</div><h3>${esc(p.n)}</h3><div class="col">${esc(p.c)}</div>
    <div class="rate">${stars(p.r)}<span>${p.r} (${p.rc})</span></div>
    ${priceHTML(p)}
    ${p.p >= 15000 ? `<div class="inst">or 3 × ${fmt(inst(p.p))} with <b>KOKO</b></div>` : ""}
    ${!out && inStock.length && inStock.length <= 3 ? `<div class="lowstk">Only ${inStock.length} size${inStock.length === 1 ? "" : "s"} left</div>` : ""}
   </a></article>`;
}

export function railHTML(title, items, { sub = "", link = "", linkText = "Shop all", id = "" } = {}) {
  if (!items.length) return "";
  return `<section class="s rail-s"${id ? ` id="${id}"` : ""} aria-label="${esc(title)}"><div class="wrap">
   <div class="shead"><div><h2 class="h2">${esc(title)}</h2>${sub ? `<p class="sub">${sub}</p>` : ""}</div>
    <div class="rail-ctl">${link ? `<a class="link" href="${link}">${linkText} ${ICON.chev}</a>` : ""}
     <button class="rbtn" data-rail="-1" aria-label="Scroll ${esc(title)} left">${ICON.left}</button><button class="rbtn" data-rail="1" aria-label="Scroll ${esc(title)} right">${ICON.chev}</button></div></div>
   <div class="rail" tabindex="0" aria-label="${esc(title)} products, scrollable">${items.map(p => cardHTML(p)).join("")}</div>
  </div></section>`;
}

export const crumbs = list => `<nav class="crumbs" aria-label="Breadcrumb"><ol>${list.map(([l, h], i) => i === list.length - 1 ? `<li><span aria-current="page">${esc(l)}</span></li>` : `<li><a href="${h}">${esc(l)}</a></li>`).join("")}</ol></nav>`;

export const trustRow = () => `<ul class="trust-row">
  <li>${ICON.shield}<div><b>100% authentic</b><span>From authorised distributors</span></div></li>
  <li>${ICON.truck}<div><b>Island-wide delivery</b><span>Free over ${fmt(FREE_DELIVERY)}</span></div></li>
  <li>${ICON.swap}<div><b>Free size exchange</b><span>Within 14 days</span></div></li>
  <li>${ICON.card}<div><b>Pay your way</b><span>COD · Card · KOKO · Mintpay</span></div></li></ul>`;

export const payIcons = () => `<div class="pay" aria-label="Accepted payment methods"><span>VISA</span><span>Mastercard</span><span>AMEX</span><span>KOKO</span><span>Mintpay</span><span>COD</span></div>`;

/* ================= MODAL ================= */
let lastFocus = null;
export function lock() { document.body.classList.toggle("locked", !!document.querySelector(".modal.open,.drawer.open,.fdrawer.open,.sov.open")); }
export function openModal(html, { size = "", label = "Dialog" } = {}) {
  const m = $("#modal");
  m.className = "modal open " + size;
  m.querySelector(".mbody").innerHTML = html;
  m.setAttribute("aria-hidden", "false"); m.setAttribute("aria-label", label);
  const h = m.querySelector(".mbody h2"); if (h) { h.id = "mTitle"; m.setAttribute("aria-labelledby", "mTitle"); m.removeAttribute("aria-label"); } else m.removeAttribute("aria-labelledby");
  lastFocus = document.activeElement; lock();
  setTimeout(() => { const f = m.querySelector("[autofocus],.mbody input,.mbody select,.mbody button,.mbody a"); (f || m.querySelector(".mclose")).focus({ preventScroll: true }); }, 60);
}
export function closeModal() {
  const m = $("#modal"); if (!m.classList.contains("open")) return;
  m.classList.remove("open"); m.setAttribute("aria-hidden", "true"); lock();
  lastFocus && lastFocus.focus && document.contains(lastFocus) && lastFocus.focus({ preventScroll: true });
}

/* focus trap for any open dialog/drawer */
addEventListener("keydown", e => {
  if (e.key !== "Tab") return;
  const box = document.querySelector(".modal.open .mbox, .drawer.open, .fdrawer.open, .sov.open");
  if (!box) return;
  const f = [...box.querySelectorAll('a[href],button:not([disabled]),input:not([type=hidden]):not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])')].filter(x => x.offsetParent !== null);
  if (!f.length) return;
  const first = f[0], last = f[f.length - 1];
  if (!box.contains(document.activeElement)) { e.preventDefault(); (e.shiftKey ? last : first).focus(); return; }
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
});

/* ================= BAG DRAWER (mini bag) ================= */
export function openDrawer(id) {
  closeDrawers(true);
  const d = $("#" + id); d.classList.add("open"); d.setAttribute("aria-hidden", "false"); d.removeAttribute("inert");
  document.body.classList.add("open-bag"); lastFocus = document.activeElement; lock();
  setTimeout(() => d.querySelector(".dclose").focus(), 60);
}
export function closeDrawers(silent) {
  $$(".drawer").forEach(d => { d.classList.remove("open"); d.setAttribute("aria-hidden", "true"); d.setAttribute("inert", ""); });
  document.body.classList.remove("open-bag"); lock();
  if (!silent && lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
}

export function bagLineHTML(x, i, { sizes = false } = {}) {
  const p = byId[x.id], low = p.stock[x.s] < 3;
  return `<div class="item" data-line="${i}"><a class="t" href="/product/${p.id}">${imgTag(p.img, p.n)}</a>
   <div><h3 class="ln"><a href="/product/${p.id}">${esc(p.n)}</a></h3><div class="s">${esc(p.b)} · ${esc(p.c)}</div>
    ${sizes ? `<label class="lsz">Size <select data-lsize="${i}" aria-label="Size for ${esc(p.n)}">${p.sizes.map(s => `<option value="${s}" ${s === x.s ? "selected" : ""} ${p.stock[s] ? "" : "disabled"}>UK ${s}${p.stock[s] ? "" : " – sold out"}</option>`).join("")}</select></label>` : `<div class="s">${sizeLbl(x.s)}</div>`}
    ${low ? `<div class="lowtag">Only ${p.stock[x.s]} left</div>` : ""}
    <div class="row2"><div class="qty" role="group" aria-label="Quantity for ${esc(p.n)}"><button data-dq="${i}" aria-label="Decrease quantity">−</button><span aria-live="polite">${x.q}</span><button data-iq="${i}" aria-label="Increase quantity">+</button></div>
     <button class="rm" data-r="${i}">Remove</button>${sizes ? `<button class="rm" data-later="${i}">Save for later</button>` : ""}</div></div>
   <div class="p">${p.was ? `<s>${fmt(p.was * x.q)}</s>` : ""}${fmt(p.p * x.q)}</div></div>`;
}

export function freeBarHTML() {
  const { sub, free, left } = totals();
  if (!state.bag.length) return "";
  return `<div class="freew"><div class="free">${free ? `${ICON.check} You've unlocked <b>free island-wide delivery</b>` : `Add <b>${fmt(left)}</b> more for <b>free delivery</b>`}</div>
   <div class="freebar" role="progressbar" aria-label="Progress to free delivery" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(Math.min(100, sub / FREE_DELIVERY * 100))}"><i style="width:${Math.min(100, sub / FREE_DELIVERY * 100)}%"></i></div></div>`;
}

export function renderMiniBag(added) {
  const { sub, qty, disc } = totals();
  $$(".bagN").forEach(n => { n.hidden = !qty; n.textContent = qty; });
  $("#bagBtn").setAttribute("aria-label", `Shopping bag, ${qty} item${qty === 1 ? "" : "s"}`);
  const d = $("#bagDrawer");
  $("#bagN2").textContent = qty;
  d.querySelector(".dadded").innerHTML = added ? `<div class="added">${ICON.check}<span>Added to bag</span></div>` : "";
  d.querySelector(".freeslot").innerHTML = freeBarHTML();
  $("#items").innerHTML = state.bag.length ? state.bag.map((x, i) => bagLineHTML(x, i)).join("") :
    `<div class="empty">${ICON.bag}<p><b>Your bag is empty</b></p><p>Find something you love.</p><a class="btn btn-dark" href="/shop/new">Shop new arrivals</a></div>`;
  const recs = state.bag.length ? PRODUCTS.filter(p => !state.bag.some(x => x.id === p.id) && p.p < 30000 && !soldOut(p)).slice(0, 3) : [];
  d.querySelector(".drecs").innerHTML = recs.length ? `<h5>Complete your order</h5><div class="drec">${recs.map(p => `<a href="/product/${p.id}">${imgTag(p.img, "")}<span><b>${esc(p.n)}</b>${fmt(p.p)}</span></a>`).join("")}</div>` : "";
  $("#dfoot").hidden = !state.bag.length;
  $("#sub").textContent = fmt(sub);
  $("#discRow").hidden = !disc; $("#disc").textContent = "− " + fmt(disc);
  $("#tot").textContent = fmt(sub - disc);
  $("#bagInst").textContent = state.bag.length ? `or 3 interest-free payments of ${fmt(inst(sub - disc))} with KOKO or Mintpay` : "";
}

export function renderWishCount() {
  const n = state.wish.size;
  $$(".wishN").forEach(x => { x.hidden = !n; x.textContent = n; });
  $("#wishBtn").setAttribute("aria-label", `Wishlist, ${n} item${n === 1 ? "" : "s"}`);
  $$("[data-wish]").forEach(b => { const o = state.wish.has(b.dataset.wish); b.classList.toggle("on", o); b.setAttribute("aria-pressed", o); });
}
