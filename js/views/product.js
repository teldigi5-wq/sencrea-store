/* Product detail page: /product/:id */
import { $, $$, esc, fmt, inst, state, addToBag, addRecent, toast, setDistrict, sizeSystem, fieldErr, focusFirstError, emailOK, phoneOK, addReview, addAlert, addDays, fdate, on, announce } from "../core.js";
import { byId, PRODUCTS, CATS, GEN, IMG, isCut, offPct, soldOut, delInfo, DISTRICTS, FREE_DELIVERY, WA, slug, hash, rnd, STORES } from "../data.js";
import { ICON, imgTag, stars, crumbs, railHTML, openModal, closeModal, openDrawer, cardHTML } from "../ui.js";
import { sizeGuideHTML } from "./info.js";

function sampleReviews(p) {
  const R = rnd(hash(p.id + "rv"));
  const names = ["Nimal P.", "Ishara W.", "Kavindu S.", "Tharushi F.", "Dinesh R.", "Sachini M.", "Ruwan K.", "Amaya D."];
  const towns = ["Colombo", "Kandy", "Galle", "Negombo", "Kurunegala", "Matara", "Jaffna"];
  const T = [["True to size", "Ordered my usual size and they fit perfectly. Comfortable from day one."], ["Super comfortable", "Wore them all day in Colombo heat without any issues. Great cushioning."], ["Great quality", "Stitching and materials feel premium. Exactly as pictured."], ["Fast delivery", "Arrived the next day, well packed in the original box."], ["Looks even better in person", "The colour is lovely in real life. Getting lots of compliments."]];
  return [0, 1, 2, 3].map(i => { const t = T[R() * T.length | 0]; return { n: names[R() * names.length | 0], town: towns[R() * towns.length | 0], t: t[0], b: t[1], r: 4 + (R() > .35 ? 1 : 0), size: p.sizes[(R() * p.sizes.length) | 0], d: new Date(Date.now() - (3 + i * 9 + (R() * 6 | 0)) * 864e5), sample: true }; });
}

export function productView({ parts }) {
  const p = byId[parts[1]];
  if (!p) return null;
  const off = offPct(p), out = soldOut(p);
  const sys = sizeSystem(p), mySize = state.sizes[sys];
  const rel = PRODUCTS.filter(x => x.id !== p.id && (x.cat === p.cat || x.b === p.b)).sort((a, b) => (b.b === p.b) - (a.b === p.b) || b.sold - a.sold).slice(0, 8);
  const reviews = [...(state.reviews[p.id] || []).map(r => ({ ...r, d: new Date(r.d) })), ...sampleReviews(p)];
  const R = rnd(hash(p.id + "rb"));
  const dist = [5, 4, 3, 2, 1].map(s => s === 5 ? 55 + R() * 25 : s === 4 ? 15 + R() * 20 : R() * 8);
  const fitTrue = p.fit === "True to size" ? 78 : 41;
  const storeStock = STORES.map((s, i) => ({ ...s, has: (hash(p.id + s.id) % 5) > 0 }));

  const ld = { "@context": "https://schema.org", "@type": "Product", name: p.n, brand: { "@type": "Brand", name: p.b }, image: p.imgs.map(f => location.origin + IMG(f)), description: p.desc, sku: p.code, color: p.c,
    offers: { "@type": "Offer", priceCurrency: "LKR", price: p.p, availability: out ? "https://schema.org/OutOfStock" : "https://schema.org/InStock", url: location.origin + "/product/" + p.id } };

  const html = `
  <div class="wrap">
   ${crumbs([["Home", "/"], [GEN[p.g] === "Unisex" ? "Shop" : GEN[p.g], p.g === "unisex" ? "/shop" : "/shop/" + p.g], [CATS[p.cat], p.g === "unisex" ? "/shop/" + p.cat : `/shop/${p.g}/${p.cat}`], [p.n, ""]])}
   <div class="pdp">
    <div class="gal">
     <div class="gtrack" id="gtrack" tabindex="0" aria-label="Product images. Use arrow keys to change image.">
      ${p.imgs.map((f, i) => `<div class="gslide" data-slide="${i}"><div class="gmain">${imgTag(f, `${p.b} ${p.n}, ${p.c}, image ${i + 1} of ${p.imgs.length}`, i ? 'loading="lazy"' : 'fetchpriority="high"')}</div></div>`).join("")}
     </div>
     ${p.tag ? `<span class="badge ${p.cls || (["Limited", "Handmade", "Raffle", "Wedding edit"].includes(p.tag) ? "lux" : "")}">${esc(p.tag)}</span>` : ""}
     ${p.imgs.length > 1 ? `<div class="gthumbs" role="group" aria-label="Choose image">${p.imgs.map((f, i) => `<button data-gi="${i}" class="${i ? "" : "on"}" aria-label="Show image ${i + 1}" aria-current="${!i}">${imgTag(f, "")}</button>`).join("")}</div>
      <div class="gdots" aria-hidden="true">${p.imgs.map((f, i) => `<i class="${i ? "" : "on"}"></i>`).join("")}</div>` : ""}
     <p class="ghint">Hover to zoom</p>
    </div>
    <div class="pinfo">
     <a class="pbrand" href="/brand/${slug(p.b)}">${esc(p.b)}</a>
     <h1 class="ptitle" tabindex="-1">${esc(p.n)}</h1>
     <a class="prate" href="#reviews">${stars(p.r)} <span>${p.r} · ${p.rc + (state.reviews[p.id] || []).length} reviews</span></a>
     <div class="pprice${p.was ? " sale" : ""}"><span>${fmt(p.p)}</span>${p.was ? ` <s><span class="sr">Was </span>${fmt(p.was)}</s> <em>Save ${off}%</em>` : ""}</div>
     <p class="pvat">Price includes VAT</p>
     <div class="pinst"><span>KOKO</span><span>Mintpay</span> 3 interest-free payments of <b>${fmt(inst(p.p))}</b></div>
     ${p.sold > 150 ? `<p class="psocial">${ICON.check} ${p.sold}+ pairs sold this year</p>` : ""}
     <div class="pcol">Colour: <b>${esc(p.c)}</b></div>
     <fieldset class="psz">
      <legend class="psz-h"><b>Select size (UK)</b></legend>
      <button class="link szg" data-sizeguide>${ICON.ruler}Size guide</button>
      <p class="pfit">${esc(p.fit)}${p.fit !== "True to size" ? " — we recommend going half a size up" : ""}${p.b === "Converse" ? " · Converse usually run half a size large" : ""}</p>
      <div class="psizes" role="radiogroup" aria-label="Size">${p.sizes.map(s => `<button role="radio" aria-checked="false" data-sz="${s}" class="${p.stock[s] ? "" : "out"}${s === mySize ? " mine" : ""}" aria-label="UK ${s}${p.stock[s] ? (p.stock[s] < 3 ? ", only " + p.stock[s] + " left" : "") : ", sold out, get notified"}${s === mySize ? ", your saved size" : ""}">${s}${p.stock[s] && p.stock[s] < 3 ? "<i aria-hidden=\"true\"></i>" : ""}</button>`).join("")}</div>
     </fieldset>
     <div class="pstock" id="pstock" aria-live="polite">${out ? "This style is sold out. Tap a size to be told when it's back." : mySize && p.sizes.includes(mySize) ? `Your saved size is <b>UK ${mySize}</b>. ${p.stock[mySize] ? "Tap it to select." : "It's sold out — tap to get notified."}` : "Sizes with a dot have only 1–2 pairs left."}</div>
     <div class="pbuy">
      <div class="qty big" role="group" aria-label="Quantity"><button id="pqm" aria-label="Decrease quantity">−</button><span id="pq" aria-live="polite">1</span><button id="pqp" aria-label="Increase quantity">+</button></div>
      <button class="btn btn-dark" id="pAdd"${out ? " disabled" : ""}>${out ? "Sold out" : "Add to bag"}</button>
      <button class="ib pwish wish${state.wish.has(p.id) ? " on" : ""}" data-wish="${p.id}" aria-label="Save ${esc(p.n)} to wishlist" aria-pressed="${state.wish.has(p.id)}">${ICON.heart}</button>
     </div>
     <div class="pact">
      <a class="btn wa" href="https://wa.me/${WA}?text=${encodeURIComponent(`Hi Sencrea! Is the ${p.b} ${p.n} (${p.c}) available? ${location.origin}/product/${p.id}`)}" target="_blank" rel="noopener">${ICON.chat}Ask on WhatsApp</a>
      <button class="btn btn-line" data-share>${ICON.share}Share</button>
     </div>
     <div class="pdel">
      <div class="drow">${ICON.truck}<div><label for="pDist">Deliver to</label> <select id="pDist">${DISTRICTS.map(d => `<option${d === state.district ? " selected" : ""}>${d}</option>`).join("")}</select><div id="pEta"></div></div></div>
      <div class="drow">${ICON.store}<div><b>Try it in store</b><ul class="sstock">${storeStock.map(s => `<li class="${s.has ? "y" : "n"}">${s.city}: ${s.has ? "In stock" : "Not available"}</li>`).join("")}</ul></div></div>
      <div class="drow">${ICON.swap}<div>Free size exchange within 14 days · <a class="link" href="/help/returns">Details</a></div></div>
      <div class="drow">${ICON.shield}<div>100% authentic · sourced from authorised distributors</div></div>
     </div>
     <details class="acc" open><summary>Description</summary><p>${esc(p.desc)}</p><ul>${p.features.map(f => `<li>${esc(f)}</li>`).join("")}</ul></details>
     <details class="acc"><summary>Details & care</summary><ul><li>Style code: ${p.code}</li><li>Colour: ${esc(p.c)}</li><li>Category: ${CATS[p.cat]} · ${GEN[p.g]}</li><li>Wipe clean with a damp cloth; air dry away from direct sun.</li><li>Store with shoe trees or paper to keep the shape in humid weather.</li></ul></details>
     <details class="acc"><summary>Delivery & returns</summary><p>Colombo next working day, most districts in 1–3 days. Free delivery over ${fmt(FREE_DELIVERY)}. Unworn shoes can be exchanged within 14 days in store or by courier. <a class="link" href="/help/delivery">Delivery information</a></p></details>
    </div>
   </div>

   <section class="prev" id="reviews" aria-labelledby="revH">
    <div class="prev-head"><h2 id="revH" class="h2">Reviews</h2><button class="btn btn-line" data-writereview>Write a review</button></div>
    <div class="rsum">
     <div><div class="rbig">${p.r}</div>${stars(p.r, true)}<small>${p.rc} ratings</small></div>
     <div class="rbars">${[5, 4, 3, 2, 1].map((s, i) => `<div class="rbar"><span>${s} star</span><i><b style="width:${dist[i]}%"></b></i></div>`).join("")}</div>
     <div class="rfit"><b>Fit</b><div class="fitbar" role="img" aria-label="${fitTrue}% of reviewers say this fits true to size"><i style="left:${p.fit === "True to size" ? 50 : 28}%"></i></div><div class="fitl"><span>Runs small</span><span>True to size</span><span>Runs large</span></div><small>${fitTrue}% say true to size</small></div>
    </div>
    <p class="note">Ratings and the reviews marked "sample" are illustrative for this prototype. Reviews you write are saved on this device.</p>
    <div class="revs" id="revs">${reviews.slice(0, 4).map(rv => revHTML(rv)).join("")}</div>
    ${reviews.length > 4 ? `<button class="btn btn-line" id="moreRevs">Show more reviews</button>` : ""}
   </section>
  </div>
  ${railHTML("You may also like", rel, { link: `/shop/${p.cat}`, linkText: "Shop " + CATS[p.cat].toLowerCase() })}
  <div id="pRecent"></div>
  <div class="sbar" id="sbar" aria-hidden="true" inert>
   <div class="wrap"><div class="sbi">${imgTag(p.img, "")}<div><b>${esc(p.n)}</b><span>${fmt(p.p)} · <span id="sbSize">Choose a size</span></span></div></div>
   <button class="btn btn-dark" id="sbAdd"${out ? " disabled" : ""}>${out ? "Sold out" : "Add to bag"}</button></div>
  </div>
  <script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>`;

  function revHTML(rv) {
    return `<article class="rev"><div class="rh">${stars(rv.r)}<b>${esc(rv.t)}</b></div><p>${esc(rv.b)}</p>
     <small>${esc(rv.n)}${rv.town ? ", " + esc(rv.town) : ""} · Bought UK ${esc(rv.size)} · ${rv.d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })} · ${rv.sample ? "Sample review" : "Written on this device"}</small></article>`;
  }

  return {
    title: `${p.n} · ${p.b}`, desc: p.desc, html, image: IMG(p.img),
    mount(root) {
      addRecent(p.id);
      const rec = state.recent.filter(id => id !== p.id).map(id => byId[id]).slice(0, 8);
      if (rec.length) $("#pRecent", root).innerHTML = railHTML("Recently viewed", rec);
      let size = null, qty = 1, img = 0, revShown = 4;
      const off = [];
      const L = (el, ev, fn, o) => { el.addEventListener(ev, fn, o); off.push(() => el.removeEventListener(ev, fn, o)); };
      const track = $("#gtrack", root), sbar = $("#sbar", root);

      function updEta() {
        const di = delInfo(state.district), free = state.bag.reduce((s, x) => s + byId[x.id].p * x.q, 0) + p.p >= FREE_DELIVERY;
        $("#pEta", root).innerHTML = `Arrives <b>${di.min === di.max ? fdate(addDays(di.min)) : fdate(addDays(di.min)) + " – " + fdate(addDays(di.max))}</b> · ${free ? '<b class="ok">Free delivery</b>' : "Delivery " + fmt(di.fee)}${new Date().getHours() < 14 && di.min === 1 ? '<br><small>Order before 2pm for next-day delivery</small>' : ""}`;
      }
      updEta();

      function setImg(i, scroll = true) {
        img = Math.max(0, Math.min(p.imgs.length - 1, i));
        $$("[data-gi]", root).forEach(b => { const o = +b.dataset.gi === img; b.classList.toggle("on", o); b.setAttribute("aria-current", o); });
        $$(".gdots i", root).forEach((d, j) => d.classList.toggle("on", j === img));
        if (scroll) track.scrollTo({ left: track.clientWidth * img, behavior: "smooth" });
      }
      L(track, "scroll", () => { const i = Math.round(track.scrollLeft / track.clientWidth); if (i !== img) setImg(i, false); }, { passive: true });
      L(track, "keydown", e => { if (e.key === "ArrowRight") setImg(img + 1); if (e.key === "ArrowLeft") setImg(img - 1); });
      // zoom on hover (desktop)
      L(track, "mousemove", e => { if (matchMedia("(hover:none)").matches) return; const g = e.target.closest(".gmain"); if (!g) return; const r = g.getBoundingClientRect(); g.style.setProperty("--zx", ((e.clientX - r.left) / r.width * 100) + "%"); g.style.setProperty("--zy", ((e.clientY - r.top) / r.height * 100) + "%"); g.classList.add("zoom"); });
      L(track, "mouseleave", () => $$(".gmain", root).forEach(g => g.classList.remove("zoom")));

      function selectSize(s) {
        size = s; qty = 1; $("#pq", root).textContent = 1;
        $$("[data-sz]", root).forEach(b => { const o = +b.dataset.sz === s; b.classList.toggle("on", o); b.setAttribute("aria-checked", o); });
        const left = p.stock[s], ps = $("#pstock", root);
        ps.className = "pstock " + (left < 3 ? "low" : "ok");
        ps.textContent = left < 3 ? `Hurry, only ${left} left in UK ${s}` : `In stock in UK ${s} · ready to ship today`;
        $("#sbSize", root).textContent = "UK " + s;
      }
      function needSize() {
        const ps = $("#pstock", root); ps.className = "pstock err"; ps.textContent = "Please select a size first.";
        const b = $("#pAdd", root); b.classList.remove("shake"); void b.offsetWidth; b.classList.add("shake");
        $(".psizes", root).scrollIntoView({ block: "center", behavior: "smooth" });
        setTimeout(() => { if (size || document.querySelector(".drawer.open,.modal.open")) return; $(".psizes button:not(.out)", root)?.focus({ preventScroll: true }); }, 350);
      }
      function add() {
        if (!size) return needSize();
        if (addToBag(p.id, size, qty)) openDrawer("bagDrawer");
      }
      function notify(s) {
        openModal(`<h2>Get notified</h2><p class="lead">We'll let you know as soon as the ${esc(p.n)} is back in UK ${s}.</p>
          <form id="alertForm" novalidate><div class="fld"><label for="alEmail">Email or mobile number</label><input id="alEmail" name="contact" autocomplete="email" value="${esc(state.profile.email || state.profile.phone || "")}"></div>
          <button class="btn btn-dark">Notify me</button></form>`, { label: "Back in stock alert" });
        $("#alertForm").addEventListener("submit", e => {
          e.preventDefault(); const f = e.target, v = f.contact.value.trim();
          if (!fieldErr(f, "contact", emailOK(v) || phoneOK(v) ? "" : "Enter an email address or a Sri Lankan mobile number")) return focusFirstError(f);
          addAlert({ id: p.id, s, contact: v, at: Date.now() }); closeModal(); toast(`We'll tell you when UK ${s} is back`);
        });
      }
      function writeReview() {
        openModal(`<h2>Write a review</h2><p class="lead">${esc(p.b)} ${esc(p.n)}</p>
          <form id="revForm" novalidate>
           <fieldset class="fld rstars"><legend>Your rating</legend><div class="rpick">${[5, 4, 3, 2, 1].map(n => `<input type="radio" name="r" id="rs${n}" value="${n}"><label for="rs${n}" title="${n} star${n > 1 ? "s" : ""}"><span class="sr">${n} star${n > 1 ? "s" : ""}</span>★</label>`).join("")}</div></fieldset>
           <div class="g2"><div class="fld"><label for="rvS">Size you bought</label><select id="rvS" name="size"><option value="">Choose size</option>${p.sizes.map(s => `<option>${s}</option>`).join("")}</select></div>
           <div class="fld"><label for="rvN">Your name</label><input id="rvN" name="name" autocomplete="given-name" value="${esc((state.profile.name || "").split(" ")[0])}"></div></div>
           <div class="fld"><label for="rvT">Review title</label><input id="rvT" name="title" maxlength="60" placeholder="e.g. Comfortable all day"></div>
           <div class="fld"><label for="rvB">Your review</label><textarea id="rvB" name="body" rows="4" maxlength="600" placeholder="How do they fit and feel?"></textarea></div>
           <button class="btn btn-dark">Submit review</button></form>`, { label: "Write a review" });
        $("#revForm").addEventListener("submit", e => {
          e.preventDefault(); const f = e.target;
          const r = +(f.querySelector("input[name=r]:checked") || {}).value || 0;
          let ok = fieldErr(f, "r", r ? "" : "Choose a star rating");
          ok = fieldErr(f, "size", f.size.value ? "" : "Choose the size you bought") && ok;
          ok = fieldErr(f, "name", f.name.value.trim() ? "" : "Enter your name") && ok;
          ok = fieldErr(f, "title", f.title.value.trim().length >= 3 ? "" : "Add a short title") && ok;
          ok = fieldErr(f, "body", f.body.value.trim().length >= 10 ? "" : "Write at least 10 characters") && ok;
          if (!ok) return focusFirstError(f);
          const rv = { n: f.name.value.trim(), t: f.title.value.trim(), b: f.body.value.trim(), r, size: f.size.value, d: Date.now() };
          addReview(p.id, rv); closeModal();
          $("#revs", root).insertAdjacentHTML("afterbegin", revHTML({ ...rv, d: new Date(rv.d) }));
          toast("Thanks! Your review has been added");
        });
      }

      L(root, "click", e => {
        let t;
        if ((t = e.target.closest("[data-sz]"))) { const s = +t.dataset.sz; if (!p.stock[s]) return notify(s); return selectSize(s); }
        if ((t = e.target.closest("[data-gi]"))) return setImg(+t.dataset.gi);
        if (e.target.closest("#pqp")) { const max = size ? p.stock[size] : 5; if (qty < max) { qty++; $("#pq", root).textContent = qty; } else toast(size ? `Only ${max} left in UK ${size}` : "Select a size first"); return; }
        if (e.target.closest("#pqm")) { if (qty > 1) { qty--; $("#pq", root).textContent = qty; } return; }
        if (e.target.closest("#pAdd") || e.target.closest("#sbAdd")) return add();
        if (e.target.closest("[data-sizeguide]")) return openModal(sizeGuideHTML(sys), { label: "Size guide", size: "mid" });
        if (e.target.closest("[data-writereview]")) return writeReview();
        if (e.target.closest("[data-share]")) {
          const url = location.origin + "/product/" + p.id;
          if (navigator.share) navigator.share({ title: p.n, text: `${p.b} ${p.n} at Sencrea`, url }).catch(() => { });
          else navigator.clipboard?.writeText(url).then(() => toast("Link copied"), () => toast(url));
          return;
        }
        if (e.target.closest("#moreRevs")) { revShown += 4; $("#revs", root).innerHTML = [...(state.reviews[p.id] || []).map(r => ({ ...r, d: new Date(r.d) })), ...sampleReviews(p)].slice(0, revShown).map(revHTML).join(""); e.target.closest("#moreRevs").hidden = true; return; }
        if (e.target.closest('a[href="#reviews"]')) { e.preventDefault(); $("#reviews", root).scrollIntoView({ behavior: "smooth" }); $("#revH", root).setAttribute("tabindex", "-1"); $("#revH", root).focus({ preventScroll: true }); }
      });
      L(root, "change", e => { if (e.target.id === "pDist") { setDistrict(e.target.value); updEta(); } });
      // roving arrow keys inside the size radiogroup
      L($(".psizes", root), "keydown", e => {
        if (!["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp"].includes(e.key)) return;
        const bs = $$("[data-sz]", root), i = bs.indexOf(document.activeElement); if (i < 0) return;
        e.preventDefault(); const n = bs[(i + (e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : -1) + bs.length) % bs.length]; n.focus();
      });

      // sticky add-to-bag bar once the main button scrolls away
      const io = new IntersectionObserver(([en]) => {
        const show = !en.isIntersecting && en.boundingClientRect.top < 0;
        sbar.classList.toggle("show", show); sbar.setAttribute("aria-hidden", !show); show ? sbar.removeAttribute("inert") : sbar.setAttribute("inert", "");
        document.body.classList.toggle("has-sbar", show);
      });
      io.observe($("#pAdd", root));
      return () => { off.forEach(f => f()); io.disconnect(); document.body.classList.remove("has-sbar"); };
    },
  };
}
