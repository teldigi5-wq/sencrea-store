/* Bag page (/cart), checkout (/checkout) and order confirmation (/order/:no). */
import { $, $$, esc, fmt, inst, state, totals, on, emit, setQty, removeLine, changeSize, toast, applyPromo, removePromo, fieldErr, focusFirstError, phoneOK, emailOK, fdate, addDays, setDistrict, clearBag, addOrder, setProfile, sizeLbl, LS } from "../core.js";
import { byId, PRODUCTS, delInfo, DISTRICTS, STORES, FREE_DELIVERY, soldOut, WA } from "../data.js";
import { crumbs, ICON, imgTag, bagLineHTML, freeBarHTML, railHTML, trustRow, payIcons } from "../ui.js";
import { trackHTML } from "./info.js";

/* ---------- shared order summary ---------- */
function summaryRows({ ship = "home", district = state.district } = {}) {
  const { sub, disc, free } = totals();
  const di = delInfo(district), del = ship === "pickup" || free ? 0 : di.fee;
  return { sub, disc, del, tot: sub - disc + del, di };
}
const promoBox = () => `<div class="promo-wrap">${state.promo
  ? `<div class="promo-on">${ICON.check}<span><b>${esc(state.promo.code)}</b> applied · ${state.promo.pct}% off</span><button type="button" class="link" data-unpromo>Remove</button></div>`
  : `<details class="promo-d"><summary>Have a promo code?</summary><div class="promo-f"><input id="promoIn" placeholder="Enter code" aria-label="Promo code" autocapitalize="characters"><button type="button" class="btn btn-line" id="promoBtn">Apply</button></div><div class="promo-msg" id="promoMsg" aria-live="polite">New customers: try SENCREA10 for 10% off</div></details>`}</div>`;

function bindPromo(root, after) {
  return e => {
    if (e.target.closest("#promoBtn")) {
      const v = $("#promoIn", root).value;
      if (applyPromo(v)) { toast(`${v.trim().toUpperCase()} applied`); after(); }
      else { const m = $("#promoMsg", root); m.className = "promo-msg bad"; m.textContent = v.trim() ? "That code isn't valid. Check the spelling and try again." : "Enter a promo code"; $("#promoIn", root).focus(); }
      return true;
    }
    if (e.target.closest("[data-unpromo]")) { removePromo(); after(); return true; }
  };
}

/* ================= CART ================= */
export function cartView() {
  return {
    title: "Your bag", desc: "Review your bag and check out.",
    html: `<div class="wrap page">${crumbs([["Home", "/"], ["Bag", ""]])}<div id="cartBody"></div></div><div id="cartRecs"></div>`,
    mount(root) {
      const body = $("#cartBody", root);
      function render() {
        const { sub, qty, disc } = totals();
        if (!state.bag.length) {
          const saved = [...state.wish].map(id => byId[id]).slice(0, 4);
          body.innerHTML = `<h1 class="h1" tabindex="-1">Your bag</h1><div class="empty big">${ICON.bag}<h2>Your bag is empty</h2><p>Sign in to see items you added before, or start shopping.</p>
           <div class="done-b"><a class="btn btn-dark" href="/shop/new">Shop new arrivals</a>${!state.profile.signed ? '<a class="btn btn-line" href="/account">Sign in</a>' : ""}</div></div>
           ${saved.length ? `<h2 class="h3">From your wishlist</h2><div class="grid four">${saved.map(p => `<a class="mini-card" href="/product/${p.id}">${imgTag(p.img, "")}<b>${esc(p.n)}</b><span>${fmt(p.p)}</span></a>`).join("")}</div>` : ""}`;
          return;
        }
        const r = summaryRows();
        body.innerHTML = `<div class="cart">
         <div class="cart-main"><h1 class="h1" tabindex="-1">Your bag <span class="count2">(${qty} item${qty === 1 ? "" : "s"})</span></h1>
          ${freeBarHTML()}
          <h2 class="sr">Items in your bag</h2><div class="items">${state.bag.map((x, i) => bagLineHTML(x, i, { sizes: true })).join("")}</div>
          <p class="note">Items in your bag aren't reserved. Check out soon to make sure you get your size.</p></div>
         <aside class="cos" aria-label="Order summary"><h2>Order summary</h2>
          ${promoBox()}
          <div class="row"><span>Subtotal</span><span>${fmt(sub)}</span></div>
          ${disc ? `<div class="row ok"><span>Discount (${esc(state.promo.code)})</span><span>− ${fmt(disc)}</span></div>` : ""}
          <div class="row"><span>Delivery to <select id="cDist" aria-label="Delivery district">${DISTRICTS.map(d => `<option${d === state.district ? " selected" : ""}>${d}</option>`).join("")}</select></span><span>${r.del ? fmt(r.del) : "Free"}</span></div>
          <div class="row tot"><span>Total</span><span>${fmt(r.tot)}</span></div>
          <p class="note">Estimated arrival ${fdate(addDays(r.di.min))}${r.di.max > r.di.min ? " – " + fdate(addDays(r.di.max)) : ""} · or 3 × ${fmt(inst(r.tot))} with KOKO</p>
          <a class="btn btn-dark" href="/checkout">${ICON.lock}Checkout securely</a>
          <a class="btn wa" href="https://wa.me/${WA}?text=${encodeURIComponent("Hi Sencrea! I'd like to order: " + state.bag.map(x => `${byId[x.id].n} (UK ${x.s}) x${x.q}`).join(", "))}" target="_blank" rel="noopener">${ICON.chat}Order on WhatsApp</a>
          ${payIcons()}
          <ul class="mini-trust"><li>${ICON.swap}Free 14-day size exchange</li><li>${ICON.shield}100% authentic guarantee</li><li>${ICON.card}Cash on delivery available</li></ul>
         </aside></div>`;
      }
      function recs() {
        const inBag = new Set(state.bag.map(x => x.id));
        const list = PRODUCTS.filter(p => !inBag.has(p.id) && !soldOut(p)).sort((a, b) => b.sold - a.sold).slice(0, 8);
        $("#cartRecs", root).innerHTML = railHTML(state.bag.length ? "Customers also bought" : "Bestsellers", list);
      }
      render(); recs();
      const promo = bindPromo(root, render);
      const onClick = e => {
        if (promo(e)) return;
        const t = e.target.closest("[data-later]");
        if (t) { const i = +t.dataset.later, x = state.bag[i]; state.wish.add(x.id); LS.set("wish", [...state.wish]); emit("wish"); removeLine(i); toast("Moved to your wishlist"); }
      };
      const onChange = e => {
        if (e.target.id === "cDist") { setDistrict(e.target.value); render(); }
        if (e.target.dataset.lsize !== undefined) changeSize(+e.target.dataset.lsize, +e.target.value);
      };
      root.addEventListener("click", onClick); root.addEventListener("change", onChange);
      const off = on("bag", () => render());
      return () => { off(); };
    },
  };
}

/* ================= CHECKOUT ================= */
export function checkoutView() {
  if (!state.bag.length) return { redirect: "/cart" };
  const prof = state.profile, last = state.orders[0] || {};
  const data = {
    name: prof.name || "", phone: prof.phone || "", email: prof.email || "",
    ship: "home", addr: prof.addr || "", city: prof.city || "", dist: prof.dist || state.district, store: STORES[0].city, notes: "",
    pay: "cod", card: "", exp: "", cvc: "", news: true,
  };
  let step = 1;
  return {
    title: "Checkout", desc: "Secure checkout", checkout: true,
    html: `<div class="wrap co-page">
      <ol class="costeps" aria-label="Checkout progress"><li data-s="1">Details</li><li data-s="2">Payment</li><li data-s="3">Review</li></ol>
      <div class="co">
       <div class="cof" id="coMain"></div>
       <aside class="cos" id="coSum" aria-label="Order summary"></aside>
      </div></div>`,
    mount(root) {
      const main = $("#coMain", root), sum = $("#coSum", root);
      const r = () => summaryRows({ ship: data.ship, district: data.dist });
      function renderSum() {
        const { sub, disc, del, tot } = r(), { qty } = totals();
        sum.innerHTML = `<details class="cos-toggle" ${innerWidth > 900 ? "open" : ""}><summary><span>Order summary (${qty})</span><b>${fmt(tot)}</b></summary>
          <div class="cos-items">${state.bag.map(x => { const p = byId[x.id]; return `<div class="ci"><span class="cimg">${imgTag(p.img, "")}<em>${x.q}</em></span><div><b>${esc(p.n)}</b><small>${esc(p.c)} · ${sizeLbl(x.s)}</small></div><span>${fmt(p.p * x.q)}</span></div>`; }).join("")}</div>
          ${promoBox()}
          <div class="row"><span>Subtotal</span><span>${fmt(sub)}</span></div>
          ${disc ? `<div class="row ok"><span>Discount</span><span>− ${fmt(disc)}</span></div>` : ""}
          <div class="row"><span>Delivery</span><span>${del ? fmt(del) : "Free"}</span></div>
          <div class="row tot"><span>Total</span><span>${fmt(tot)}</span></div>
          <p class="note">Includes VAT · <a class="link" href="/cart">Edit bag</a></p></details>
          <ul class="mini-trust"><li>${ICON.lock}Secure, encrypted checkout</li><li>${ICON.swap}Free 14-day size exchange</li></ul>`;
      }
      const seg = (name, val, label, sub) => `<label class="opt"><input type="radio" name="${name}" value="${val}" ${data[name] === val ? "checked" : ""}><span><b>${label}</b>${sub ? `<small>${sub}</small>` : ""}</span></label>`;
      function stepper() {
        $$(".costeps li", root).forEach(li => {
          const s = +li.dataset.s; li.className = s < step ? "done" : s === step ? "now" : "";
          if (s === step) li.setAttribute("aria-current", "step"); else li.removeAttribute("aria-current");
          li.innerHTML = `<span class="n" aria-hidden="true">${s < step ? "✓" : s}</span>${s < step ? `<button type="button" class="link" data-goto="${s}">${["Details", "Payment", "Review"][s - 1]}</button>` : ["Details", "Payment", "Review"][s - 1]}<span class="sr">${s < step ? " (completed)" : s === step ? " (current step)" : ""}</span>`;
        });
      }
      function render(focus = true) {
        stepper(); renderSum();
        const di = delInfo(data.dist), eta = `${fdate(addDays(di.min))}${di.max > di.min ? " – " + fdate(addDays(di.max)) : ""}`;
        const { tot } = r();
        if (step === 1) main.innerHTML = `<form id="s1" novalidate>
          <h1 class="h2" tabindex="-1">Your details</h1>
          ${!prof.signed ? `<p class="sub">Checking out as a guest. <a class="link" href="/account?next=/checkout">Sign in</a> for faster checkout.</p>` : `<p class="sub">Signed in as ${esc(prof.email || prof.name)}</p>`}
          <fieldset><legend class="h3">Contact</legend>
           <div class="fld"><label for="coN">Full name</label><input id="coN" name="name" autocomplete="name" value="${esc(data.name)}"></div>
           <div class="g2"><div class="fld"><label for="coP">Mobile number</label><input id="coP" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="07X XXX XXXX" value="${esc(data.phone)}"><small class="hint">For delivery updates by SMS</small></div>
           <div class="fld"><label for="coE">Email <small>(optional)</small></label><input id="coE" name="email" type="email" autocomplete="email" value="${esc(data.email)}"><small class="hint">For your receipt</small></div></div>
          </fieldset>
          <fieldset><legend class="h3">Delivery method</legend>
           <div class="opts">${seg("ship", "home", "Home delivery", totals().free ? "Free · arrives " + eta : fmt(di.fee) + " · arrives " + eta)}${seg("ship", "pickup", "Collect from store", "Free · ready in about 2 hours")}</div>
           <div id="homeF" ${data.ship === "home" ? "" : "hidden"}>
            <div class="fld"><label for="coA">Address</label><input id="coA" name="addr" autocomplete="street-address" placeholder="House number and street" value="${esc(data.addr)}"></div>
            <div class="g2"><div class="fld"><label for="coC">City or town</label><input id="coC" name="city" autocomplete="address-level2" value="${esc(data.city)}"></div>
            <div class="fld"><label for="coD">District</label><select id="coD" name="dist">${DISTRICTS.map(d => `<option${d === data.dist ? " selected" : ""}>${d}</option>`).join("")}</select></div></div>
            <div class="fld"><label for="coNotes">Delivery notes <small>(optional)</small></label><input id="coNotes" name="notes" placeholder="e.g. Near the temple, call on arrival" value="${esc(data.notes)}"></div>
           </div>
           <div id="pickF" ${data.ship === "pickup" ? "" : "hidden"}><div class="opts">${STORES.map(s => seg("store", s.city, s.city, s.addr + " · " + s.hours)).join("")}</div></div>
          </fieldset>
          <div class="co-nav"><a class="link" href="/cart">${ICON.left}Back to bag</a><button class="btn btn-dark">Continue to payment</button></div></form>`;
        if (step === 2) main.innerHTML = `<form id="s2" novalidate>
          <h1 class="h2" tabindex="-1">Payment</h1><p class="sub">All transactions are secure and encrypted.</p>
          <fieldset><legend class="sr">Payment method</legend><div class="opts pays">
           ${seg("pay", "cod", "Cash on delivery", data.ship === "pickup" ? "Pay in store when you collect" : "Pay the courier when your shoes arrive")}
           ${seg("pay", "card", "Credit or debit card", "Visa · Mastercard · Amex")}
           ${seg("pay", "koko", "KOKO", "3 interest-free payments of " + fmt(inst(tot)))}
           ${seg("pay", "mintpay", "Mintpay", "3 interest-free payments of " + fmt(inst(tot)))}</div></fieldset>
          <div id="cardF" ${data.pay === "card" ? "" : "hidden"}>
           <div class="fld"><label for="coCard">Card number</label><input id="coCard" name="card" inputmode="numeric" autocomplete="cc-number" placeholder="1234 5678 9012 3456" value="${esc(data.card)}" maxlength="23"></div>
           <div class="g2"><div class="fld"><label for="coExp">Expiry date</label><input id="coExp" name="exp" placeholder="MM/YY" autocomplete="cc-exp" inputmode="numeric" maxlength="5" value="${esc(data.exp)}"></div><div class="fld"><label for="coCvc">Security code</label><input id="coCvc" name="cvc" inputmode="numeric" autocomplete="cc-csc" placeholder="3 or 4 digits" maxlength="4" value="${esc(data.cvc)}"></div></div>
           <p class="note">${ICON.lock} Prototype: no card is charged and card details are never saved.</p></div>
          ${data.pay === "koko" || data.pay === "mintpay" ? `<p class="note">You'll be taken to ${data.pay === "koko" ? "KOKO" : "Mintpay"} to approve your first payment.</p>` : ""}
          <label class="agree"><input type="checkbox" name="news" ${data.news ? "checked" : ""}> Send me new arrivals and members-only offers (optional)</label>
          <div class="co-nav"><button type="button" class="link" data-goto="1">${ICON.left}Back to details</button><button class="btn btn-dark">Review order</button></div></form>`;
        if (step === 3) {
          const payL = { cod: "Cash on delivery", card: "Card ending " + data.card.replace(/\D/g, "").slice(-4), koko: "KOKO · 3 payments", mintpay: "Mintpay · 3 payments" }[data.pay];
          main.innerHTML = `<form id="s3" novalidate><h1 class="h2" tabindex="-1">Review your order</h1>
           <div class="rvw"><div><h2 class="h3">Contact</h2><p>${esc(data.name)}<br>${esc(data.phone)}${data.email ? "<br>" + esc(data.email) : ""}</p><button type="button" class="link" data-goto="1">Change</button></div>
            <div><h2 class="h3">${data.ship === "home" ? "Delivery" : "Collection"}</h2><p>${data.ship === "home" ? `${esc(data.addr)}<br>${esc(data.city)}, ${esc(data.dist)}<br><b>Arrives ${eta}</b>` : `${esc(data.store)}<br><b>Ready in about 2 hours</b>`}</p><button type="button" class="link" data-goto="1">Change</button></div>
            <div><h2 class="h3">Payment</h2><p>${esc(payL)}</p><button type="button" class="link" data-goto="2">Change</button></div></div>
           <p class="note">By placing your order you agree to our <a class="link" href="/help/returns">exchange policy</a>.</p>
           <div class="co-nav"><button type="button" class="link" data-goto="2">${ICON.left}Back to payment</button><button class="btn btn-dark btn-xl" id="placeBtn">${data.pay === "cod" ? `Place order · ${fmt(tot)}` : data.pay === "card" ? `Pay ${fmt(tot)}` : `Pay ${fmt(inst(tot))} today`}</button></div></form>`;
        }
        if (focus) { const h = main.querySelector("h1"); h && h.focus({ preventScroll: true }); scrollTo({ top: 0, behavior: "smooth" }); }
      }
      const read = f => { new FormData(f).forEach((v, k) => data[k] = typeof v === "string" ? v : data[k]); if (f.news) data.news = f.news.checked; };
      const onInput = e => {
        const f = e.target.form; if (!f) return;
        if (e.target.name === "card") { const d = e.target.value.replace(/\D/g, "").slice(0, 19); e.target.value = d.replace(/(.{4})/g, "$1 ").trim(); }
        if (e.target.name === "exp") { let d = e.target.value.replace(/\D/g, "").slice(0, 4); if (d.length > 2) d = d.slice(0, 2) + "/" + d.slice(2); e.target.value = d; }
        read(f);
      };
      const onChange = e => {
        const f = e.target.form; if (!f) return; read(f);
        if (e.target.name === "ship") { $("#homeF", root).hidden = data.ship !== "home"; $("#pickF", root).hidden = data.ship !== "pickup"; renderSum(); }
        if (e.target.name === "dist") { setDistrict(data.dist); renderSum(); render(false); }
        if (e.target.name === "pay") render(false), $(`input[name=pay][value=${data.pay}]`, root).focus();
      };
      const promo = bindPromo(root, () => renderSum());
      const onClick = e => {
        if (promo(e)) return;
        const g = e.target.closest("[data-goto]"); if (g) { const f = main.querySelector("form"); f && read(f); step = +g.dataset.goto; render(); }
      };
      const onSubmit = e => {
        e.preventDefault(); const f = e.target; read(f);
        if (f.id === "s1") {
          let ok = fieldErr(f, "name", data.name.trim().length < 2 ? "Enter your full name" : "");
          ok = fieldErr(f, "phone", phoneOK(data.phone) ? "" : "Enter a Sri Lankan mobile number, e.g. 077 123 4567") && ok;
          ok = fieldErr(f, "email", !data.email || emailOK(data.email) ? "" : "Check your email address, e.g. name@example.com") && ok;
          if (data.ship === "home") {
            ok = fieldErr(f, "addr", data.addr.trim().length < 5 ? "Enter your house number and street" : "") && ok;
            ok = fieldErr(f, "city", data.city.trim() ? "" : "Enter your city or town") && ok;
          }
          if (!ok) return focusFirstError(f);
          step = 2; render();
        } else if (f.id === "s2") {
          if (data.pay === "card") {
            const n = data.card.replace(/\D/g, ""), [mm, yy] = data.exp.split("/").map(Number), now = new Date(), exp = new Date(2000 + (yy || 0), mm || 0, 1);
            let ok = fieldErr(f, "card", n.length >= 15 && luhn(n) ? "" : "Check your card number");
            ok = fieldErr(f, "exp", /^(0[1-9]|1[0-2])\/\d{2}$/.test(data.exp) && exp > now ? "" : "Enter a valid expiry date (MM/YY)") && ok;
            ok = fieldErr(f, "cvc", /^\d{3,4}$/.test(data.cvc) ? "" : "Enter the 3 or 4 digits on the back of your card") && ok;
            if (!ok) return focusFirstError(f);
          }
          step = 3; render();
        } else if (f.id === "s3") {
          const btn = $("#placeBtn", root); btn.disabled = true; btn.innerHTML = '<span class="spin" aria-hidden="true"></span>Placing your order…';
          setTimeout(place, 900);
        }
      };
      function place() {
        const { tot, del, disc, sub } = r(), di = delInfo(data.dist);
        const no = "SC-" + String(Date.now()).slice(-6);
        const order = { no, phone: data.phone.replace(/\D/g, "").slice(-9), name: data.name.trim(), email: data.email.trim(), items: state.bag.map(x => ({ ...x, n: byId[x.id].n, p: byId[x.id].p })), sub, disc, del, tot, pay: data.pay, ship: data.ship, addr: data.addr, city: data.city, dist: data.dist, store: data.store, at: Date.now(), eta: data.ship === "home" ? di.max : 0, etaMin: di.min };
        addOrder(order);
        setProfile({ ...state.profile, name: order.name, phone: data.phone, email: data.email, addr: data.addr, city: data.city, dist: data.dist });
        if (data.news && data.email) LS.set("news", 1);
        clearBag();
        window.__nav("/order/" + no, { replace: true });
      }
      root.addEventListener("input", onInput); root.addEventListener("change", onChange); root.addEventListener("click", onClick); root.addEventListener("submit", onSubmit);
      render(false);
      const off = on("bag", () => { if (!state.bag.length) window.__nav("/cart", { replace: true }); else renderSum(); });
      return () => off();
    },
  };
}
const luhn = n => { let s = 0, alt = false; for (let i = n.length - 1; i >= 0; i--) { let d = +n[i]; if (alt) { d *= 2; if (d > 9) d -= 9; } s += d; alt = !alt; } return s % 10 === 0; };

/* ================= ORDER CONFIRMATION ================= */
export function orderView({ parts }) {
  const o = state.orders.find(x => x.no === parts[1]);
  if (!o) return null;
  const etaTxt = o.ship === "home" ? `${fdate(addDays(o.etaMin || 1))}${o.eta > (o.etaMin || 1) ? " – " + fdate(addDays(o.eta)) : ""}` : "";
  const payL = { cod: "Cash on delivery", card: "Card", koko: "KOKO", mintpay: "Mintpay" }[o.pay];
  return {
    title: "Order " + o.no, desc: "Order confirmation",
    html: `<div class="wrap page narrow order">
     <div class="done big"><div class="tick">${ICON.check}</div><h1 class="h1" tabindex="-1">Thank you, ${esc(o.name.split(" ")[0])}!</h1>
      <p class="lead">Your order <b>${esc(o.no)}</b> is confirmed. ${o.ship === "home" ? `It will arrive <b>${etaTxt}</b>.` : `It will be ready at <b>${esc(o.store)}</b> in about 2 hours.`}</p>
      <p class="note">We've sent a confirmation SMS to ${esc(o.phone.replace(/^(\d{2})(\d{3})/, "0$1 $2 "))}${o.email ? " and an email receipt to " + esc(o.email) : ""}. (Prototype: nothing is actually sent.)</p></div>
     ${trackHTML(o)}
     <section class="osum"><h2 class="h3">Order summary</h2>
      ${o.items.map(x => { const p = byId[x.id]; return `<div class="ci"><span class="cimg">${imgTag(p.img, "")}<em>${x.q}</em></span><div><b>${esc(p.n)}</b><small>${esc(p.c)} · UK ${x.s}</small></div><span>${fmt((x.p || p.p) * x.q)}</span></div>`; }).join("")}
      <div class="row"><span>Subtotal</span><span>${fmt(o.sub ?? o.tot)}</span></div>${o.disc ? `<div class="row ok"><span>Discount</span><span>− ${fmt(o.disc)}</span></div>` : ""}<div class="row"><span>Delivery</span><span>${o.del ? fmt(o.del) : "Free"}</span></div><div class="row tot"><span>Total</span><span>${fmt(o.tot)}</span></div>
      <dl class="odl"><dt>Payment</dt><dd>${payL}</dd><dt>${o.ship === "home" ? "Delivering to" : "Collect from"}</dt><dd>${o.ship === "home" ? `${esc(o.addr)}, ${esc(o.city)}, ${esc(o.dist)}` : esc(o.store)}</dd></dl>
     </section>
     <div class="next"><h2 class="h3">What happens next</h2><ol class="ul"><li>We check and pack your shoes, usually within 2 hours.</li><li>You'll get an SMS with a tracking link when they're dispatched.</li><li>Wrong size? Exchange free within 14 days.</li></ol></div>
     ${!state.profile.signed ? `<div class="helpcta"><div><b>Save your details for next time</b><p>Create an account to track orders and check out faster.</p></div><a class="btn btn-dark" href="/account">Create account</a></div>` : ""}
     <div class="done-b"><a class="btn btn-dark" href="/shop">Continue shopping</a><a class="btn btn-line" href="https://wa.me/${WA}?text=${encodeURIComponent("Hi Sencrea, a question about my order " + o.no)}" target="_blank" rel="noopener">${ICON.chat}Questions? WhatsApp us</a></div>
    </div>`,
  };
}
