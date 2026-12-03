/* Help centre, about, stores, contact, raffle and order tracking pages. */
import { $, $$, esc, fmt, state, fieldErr, focusFirstError, phoneOK, emailOK, toast, LS, fdate, addDays } from "../core.js";
import { SIZE_M, SIZE_W, FAQ, STORES, FREE_DELIVERY, byId, MEN_SIZES, WA, PHONE, hash } from "../data.js";
import { crumbs, ICON, imgTag } from "../ui.js";

const tbl = (rows, us) => `<div class="tscroll"><table class="stbl"><caption class="sr">Size conversion</caption><thead><tr><th scope="col">UK</th><th scope="col">EU</th><th scope="col">${us}</th><th scope="col">Foot length (cm)</th></tr></thead><tbody>${rows.map(r => `<tr><th scope="row">${r[0]}</th><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td></tr>`).join("")}</tbody></table></div>`;

export function sizeGuideHTML(sys = "men", page = false) {
  return `${page ? "" : "<h2>Size guide</h2>"}
  <div class="howto"><div class="hstep"><b>1</b><p>Stand on a sheet of paper with your heel against a wall.</p></div><div class="hstep"><b>2</b><p>Mark the tip of your longest toe and measure the length in cm.</p></div><div class="hstep"><b>3</b><p>Find that length below. Between sizes? Go half a size up.</p></div></div>
  <div class="sizecalc"><label for="footCm">Your foot length (cm)</label><input id="footCm" type="number" inputmode="decimal" min="20" max="32" step="0.1" placeholder="e.g. 26.4"><output id="footOut" aria-live="polite"></output></div>
  <div class="stabs" role="tablist" aria-label="Size chart"><button role="tab" aria-selected="${sys !== "women"}" class="${sys !== "women" ? "on" : ""}" data-st="m">Men / Unisex</button><button role="tab" aria-selected="${sys === "women"}" class="${sys === "women" ? "on" : ""}" data-st="w">Women</button></div>
  <div data-tab="m" ${sys === "women" ? "hidden" : ""}>${tbl(SIZE_M, "US men")}</div><div data-tab="w" ${sys === "women" ? "" : "hidden"}>${tbl(SIZE_W, "US women")}</div>
  <p class="note">Sizes are a general guide. Converse usually run half a size large. Still unsure? <a class="link" href="https://wa.me/${WA}" target="_blank" rel="noopener">Ask us on WhatsApp</a>.</p>`;
}
// size-guide widgets work anywhere (page or modal)
document.addEventListener("click", e => {
  const t = e.target.closest("[data-st]"); if (!t) return;
  const box = t.closest(".mbody,.help-body") || document;
  $$("[data-st]", box).forEach(b => { const o = b === t; b.classList.toggle("on", o); b.setAttribute("aria-selected", o); });
  $$("[data-tab]", box).forEach(x => x.hidden = x.dataset.tab !== t.dataset.st);
});
document.addEventListener("input", e => {
  if (e.target.id !== "footCm") return;
  const v = parseFloat(e.target.value), out = e.target.parentNode.querySelector("output");
  if (!v || v < 20 || v > 32) { out.textContent = ""; return; }
  const pick = rows => (rows.find(r => r[3] >= v) || rows[rows.length - 1]);
  const m = pick(SIZE_M), w = pick(SIZE_W);
  out.innerHTML = `Recommended: <b>UK ${m[0]}</b> (men/unisex) · <b>UK ${w[0]}</b> (women)`;
});

const TOPICS = {
  "size-guide": ["Size guide", () => sizeGuideHTML("men", true)],
  delivery: ["Delivery", () => `<div class="tscroll"><table class="stbl"><caption class="sr">Delivery times and fees</caption><thead><tr><th scope="col">Area</th><th scope="col">Time</th><th scope="col">Fee</th></tr></thead><tbody>
    <tr><th scope="row">Colombo</th><td>Next working day</td><td>LKR 350</td></tr><tr><th scope="row">Gampaha, Kalutara</th><td>1–2 working days</td><td>LKR 400</td></tr><tr><th scope="row">Other districts</th><td>2–3 working days</td><td>LKR 450</td></tr><tr><th scope="row">Northern & Eastern Provinces</th><td>3–4 working days</td><td>LKR 500</td></tr></tbody></table></div>
    <ul class="ul"><li>Free island-wide delivery on orders over <b>${fmt(FREE_DELIVERY)}</b>.</li><li>Order before 2pm for next-day delivery in Colombo.</li><li>Cash on delivery is available in every district.</li><li>Free click & collect from our Colombo 07, Kandy and Galle Fort stores, usually ready in 2 hours.</li><li>We deliver Monday to Saturday. Orders placed on Sunday ship on Monday.</li></ul>`],
  returns: ["Returns & exchanges", () => `<ul class="ul"><li>Free size exchange within <b>14 days</b> of delivery.</li><li>Shoes must be unworn, in the original box with tags.</li><li>Exchange in any store, or book a free courier pickup on WhatsApp.</li><li>Refunds to card within 7 working days. Cash on delivery orders are refunded by bank transfer.</li><li>Sale and raffle items can be exchanged, but not refunded.</li></ul>
    <h3>How to exchange</h3><ol class="ul"><li>Message us on WhatsApp with your order number and the new size.</li><li>We'll reserve the new size and book a courier pickup.</li><li>Hand over the box. Your new pair arrives in 1–3 working days.</li></ol>
    <a class="btn btn-dark" href="https://wa.me/${WA}?text=${encodeURIComponent("Hi Sencrea, I'd like to exchange my order.")}" target="_blank" rel="noopener">${ICON.chat}Start an exchange on WhatsApp</a>`],
  payment: ["Payment options", () => `<div class="paygrid"><div><h3>Cash on delivery</h3><p>Pay the courier in cash when your shoes arrive. Available everywhere in Sri Lanka.</p></div><div><h3>Credit & debit cards</h3><p>Visa, Mastercard and American Express, processed securely by a PCI-DSS certified provider.</p></div><div><h3>KOKO</h3><p>Split your order into 3 interest-free payments. First payment at checkout.</p></div><div><h3>Mintpay</h3><p>3 interest-free monthly payments with no extra fees for on-time payment.</p></div></div>`],
  faq: ["Frequently asked questions", () => `<div class="faqsearch"><label class="search">${ICON.search}<input type="search" id="faqQ" placeholder="Search questions" aria-label="Search frequently asked questions"></label></div>
    ${FAQ.map(([g, qs]) => `<section class="faqg"><h3>${g}</h3>${qs.map(([q, a]) => `<details class="acc faq"><summary>${q}</summary><p>${a}</p></details>`).join("")}</section>`).join("")}
    <p id="faqNone" class="note" hidden>No questions match. <a class="link" href="/contact">Contact us</a> and we'll help.</p>`],
};

export function helpView({ parts }) {
  const key = parts[1] || "faq", t = TOPICS[key];
  if (!t) return null;
  return {
    title: t[0], desc: "Sencrea customer help: " + t[0].toLowerCase(),
    html: `<div class="wrap page">${crumbs([["Home", "/"], ["Help", "/help"], [t[0], ""]])}
     <div class="help">
      <nav class="help-nav" aria-label="Help topics"><ul>${Object.entries(TOPICS).map(([k, v]) => `<li><a href="/help/${k}"${k === key ? ' aria-current="page"' : ""}>${v[0]}</a></li>`).join("")}<li><a href="/track">Track your order</a></li><li><a href="/contact">Contact us</a></li></ul></nav>
      <div class="help-body"><h1 class="h1" tabindex="-1">${t[0]}</h1>${t[1]()}
       <div class="helpcta"><div><b>Still need help?</b><p>Our team replies within 15 minutes, daily 10:00–21:00.</p></div><a class="btn btn-dark" href="https://wa.me/${WA}" target="_blank" rel="noopener">${ICON.chat}Chat on WhatsApp</a><a class="btn btn-line" href="tel:${PHONE.replace(/\s/g, "")}">Call ${PHONE}</a></div>
      </div></div></div>`,
    mount(root) {
      const q = $("#faqQ", root); if (!q) return;
      q.addEventListener("input", () => {
        const v = q.value.trim().toLowerCase(); let any = false;
        $$(".faq", root).forEach(d => { const m = !v || d.textContent.toLowerCase().includes(v); d.hidden = !m; if (m) any = true; if (v && m) d.open = true; });
        $$(".faqg", root).forEach(g => g.hidden = !$$(".faq", g).some(d => !d.hidden));
        $("#faqNone", root).hidden = any;
      });
    },
  };
}

export function storesView() {
  return {
    title: "Our stores", desc: "Visit Sencrea in Colombo 07, Kandy and Galle Fort.",
    html: `<div class="wrap page">${crumbs([["Home", "/"], ["Stores", ""]])}<h1 class="h1" tabindex="-1">Visit our stores</h1><p class="sub">Try on in person, get expert fitting advice and collect online orders for free.</p>
    <div class="stores big">${STORES.map(s => `<article class="store"><div class="simg">${imgTag(s.img, "", 'loading="lazy"')}</div><div class="city"><h2>${s.city}</h2><span class="sbadge">${s.tag}</span></div><p>${s.addr}</p><dl><dt>Hours</dt><dd>${s.hours}</dd><dt>Phone</dt><dd><a href="tel:${s.phone.replace(/\s/g, "")}">${s.phone}</a></dd></dl>
     <ul class="sserv"><li>${ICON.check}Click & collect</li><li>${ICON.check}Free size exchanges</li>${s.id === "kandy" ? `<li>${ICON.check}Made-to-measure leather</li>` : ""}</ul>
     <div class="acts"><a href="https://www.google.com/maps/search/?api=1&query=${s.q}" target="_blank" rel="noopener">${ICON.pin}Get directions</a><a href="tel:${s.phone.replace(/\s/g, "")}">Call store</a></div></article>`).join("")}</div></div>`,
  };
}

export function aboutView() {
  return {
    title: "About us", desc: "Sencrea curates authentic sneakers and handmade Ceylon leather shoes in Sri Lanka.",
    html: `<div class="wrap page about">${crumbs([["Home", "/"], ["About us", ""]])}
     <div class="about-hero"><div><h1 class="h1" tabindex="-1">Good shoes, honestly sold.</h1><p class="lead">Sencrea brings authentic global sneakers to Sri Lanka alongside handmade leather shoes from a family workshop in Kandy.</p></div>${imgTag("1533867617858-e7b97e060509", "Handmade double monk strap shoes on a workbench")}</div>
     <div class="stats"><div><b>27</b><span>styles in store</span></div><div><b>3</b><span>stores island-wide</span></div><div><b>25</b><span>districts delivered to</span></div><div><b>14</b><span>day free exchanges</span></div></div>
     <div class="about-cols"><section><h2>Authentic, always</h2><p>Every pair comes from authorised distributors and is checked by our team before it ships. If it isn't real, we don't sell it.</p></section>
     <section><h2>Made in Kandy</h2><p>Our Atelier shoes are hand-stitched from full-grain Ceylon leather by a small family workshop, in batches of a few dozen pairs.</p></section>
     <section><h2>Service that fits</h2><p>Free size exchanges, cash on delivery in every district and a real person on WhatsApp when you need help.</p></section></div>
     <p class="note">Sencrea is a design prototype. Products, prices, stores and reviews are illustrative.</p></div>`,
  };
}

export function contactView() {
  return {
    title: "Contact us", desc: "Contact Sencrea by WhatsApp, phone or email.",
    html: `<div class="wrap page">${crumbs([["Home", "/"], ["Contact", ""]])}<h1 class="h1" tabindex="-1">Contact us</h1><p class="sub">We usually reply within 15 minutes, daily 10:00–21:00.</p>
     <div class="contact"><div class="cways">
      <a class="cway" href="https://wa.me/${WA}" target="_blank" rel="noopener">${ICON.chat}<div><b>WhatsApp</b><span>Fastest reply</span></div></a>
      <a class="cway" href="tel:${PHONE.replace(/\s/g, "")}">${ICON.card}<div><b>${PHONE}</b><span>Daily 10:00–21:00</span></div></a>
      <a class="cway" href="mailto:hello@sencrea.lk">${ICON.user}<div><b>hello@sencrea.lk</b><span>Replies within 1 working day</span></div></a>
      <a class="cway" href="/stores">${ICON.store}<div><b>Visit a store</b><span>Colombo 07 · Kandy · Galle Fort</span></div></a></div>
     <form id="contactForm" class="cform" novalidate><h2>Send us a message</h2>
      <div class="g2"><div class="fld"><label for="cN">Full name</label><input id="cN" name="name" autocomplete="name" value="${esc(state.profile.name || "")}"></div><div class="fld"><label for="cE">Email</label><input id="cE" name="email" type="email" autocomplete="email" value="${esc(state.profile.email || "")}"></div></div>
      <div class="g2"><div class="fld"><label for="cT">Topic</label><select id="cT" name="topic"><option>Order question</option><option>Sizing advice</option><option>Exchange or return</option><option>Product question</option><option>Something else</option></select></div><div class="fld"><label for="cO">Order number <small>(optional)</small></label><input id="cO" name="order" placeholder="SC-123456"></div></div>
      <div class="fld"><label for="cM">Message</label><textarea id="cM" name="msg" rows="5"></textarea></div>
      <button class="btn btn-dark">Send message</button></form></div></div>`,
    mount(root) {
      $("#contactForm", root).addEventListener("submit", e => {
        e.preventDefault(); const f = e.target;
        let ok = fieldErr(f, "name", f.name.value.trim().length > 1 ? "" : "Enter your name");
        ok = fieldErr(f, "email", emailOK(f.email.value) ? "" : "Enter a valid email address") && ok;
        ok = fieldErr(f, "msg", f.msg.value.trim().length >= 10 ? "" : "Tell us a little more (at least 10 characters)") && ok;
        if (!ok) return focusFirstError(f);
        f.innerHTML = `<div class="done"><div class="tick">${ICON.check}</div><h2>Message sent</h2><p>Thanks, ${esc(f.name.value.trim().split(" ")[0])}. We'll reply to ${esc(f.email.value.trim())} within 1 working day.</p><p class="note">Prototype: no message is actually sent.</p></div>`;
        f.querySelector("h2").setAttribute("tabindex", "-1"); f.querySelector("h2").focus();
      });
    },
  };
}

/* ---------- order tracking ---------- */
const STEPS = ["Order placed", "Confirmed & packed", "Dispatched", "Out for delivery", "Delivered"];
export function orderStage(o) { const h = (Date.now() - o.at) / 3600000; return o.demo ? 3 : h < .05 ? 0 : h < 2 ? 1 : h < 24 ? 2 : h < 24 * Math.max(1, o.eta) ? 3 : 4; }
export function trackHTML(o) {
  const stage = orderStage(o);
  const steps = o.ship === "pickup" ? ["Order placed", "Being prepared", "Ready for pickup", "Collected"] : STEPS;
  const st = Math.min(stage, steps.length - 1);
  return `<div class="trk"><div class="trk-h"><b>${esc(o.no)}</b><span>${o.items.map(i => esc(i.n)).join(", ")}</span></div>
   <ol class="steps">${steps.map((s, i) => `<li class="${i < st ? "done" : i === st ? "now" : ""}"><i aria-hidden="true"></i><div><b>${s}</b>${i === st ? `<small>${i === steps.length - 1 ? "Enjoy your new shoes!" : "Current status"}</small>` : ""}${i < st ? '<span class="sr"> (completed)</span>' : ""}</div></li>`).join("")}</ol>
   ${o.demo ? '<p class="note">Sample order shown for the prototype.</p>' : ""}</div>`;
}
export function trackView({ query }) {
  const prefill = query.get("no") || state.orders[0]?.no || "";
  return {
    title: "Track your order", desc: "Track a Sencrea order with your order number and mobile number.",
    html: `<div class="wrap page narrow">${crumbs([["Home", "/"], ["Track order", ""]])}<h1 class="h1" tabindex="-1">Track your order</h1><p class="sub">Enter the order number from your confirmation SMS and the mobile number you used.</p>
     <form id="trkForm" class="card-form" novalidate><div class="g2"><div class="fld"><label for="tNo">Order number</label><input id="tNo" name="no" placeholder="SC-123456" value="${esc(prefill)}" autocapitalize="characters"></div>
     <div class="fld"><label for="tPh">Mobile number</label><input id="tPh" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="07X XXX XXXX" value="${esc(prefill && state.orders[0] ? state.profile.phone || "" : "")}"></div></div>
     <button class="btn btn-dark">Track order</button></form>
     <div id="trkOut" aria-live="polite">${state.orders.length ? "" : '<p class="note">No orders on this device yet. Try <b>SC-DEMO1</b> with any mobile number to see a sample.</p>'}</div></div>`,
    mount(root) {
      const f = $("#trkForm", root);
      f.addEventListener("submit", e => {
        e.preventDefault();
        const no = f.no.value.trim().toUpperCase(), ph = f.phone.value.replace(/\D/g, "").slice(-9);
        let ok = fieldErr(f, "no", no ? "" : "Enter your order number");
        ok = fieldErr(f, "phone", phoneOK(f.phone.value) ? "" : "Enter the mobile number used for the order, e.g. 077 123 4567") && ok;
        if (!ok) return focusFirstError(f);
        const out = $("#trkOut", root);
        if (no === "SC-DEMO1") { out.innerHTML = trackHTML({ no, items: [{ n: "Nike Vomero" }], at: Date.now() - 30 * 3600000, eta: 3, demo: true }); return; }
        const o = state.orders.find(x => x.no === no && x.phone === ph);
        out.innerHTML = o ? trackHTML(o) + `<a class="link" href="/order/${o.no}">View order details</a>` : `<p class="ferr" role="alert">We couldn't find that order. Check the order number and mobile number, or <a class="link" href="https://wa.me/${WA}" target="_blank" rel="noopener">message us on WhatsApp</a>.</p>`;
      });
      if (query.get("no") && f.phone.value) f.requestSubmit();
    },
  };
}

/* ---------- raffle ---------- */
export function raffleView() {
  const p = byId.aj12, entered = LS.get("raffle", null);
  return {
    title: "Air Jordan 12 raffle", desc: "Enter the Air Jordan 12 Gym Red raffle at Sencrea.",
    html: `<div class="wrap page">${crumbs([["Home", "/"], ["Launches", ""], ["Air Jordan 12 raffle", ""]])}
     <div class="raffle"><div class="rimg">${imgTag(p.img, "Air Jordan 12 Gym Red")}</div>
     <div><span class="kick dark">Coming soon · 60 pairs only</span><h1 class="h1" tabindex="-1">Air Jordan 12 “Gym Red”</h1><p class="lead">${fmt(p.p)} · winners are picked at random and notified by SMS on release day. One entry per person.</p>
      <div class="timer dark" aria-label="Time until the raffle closes"><div><b data-t="d">06</b><span>days</span></div><div><b data-t="h">14</b><span>hrs</span></div><div><b data-t="m">32</b><span>min</span></div><div><b data-t="s">09</b><span>sec</span></div></div>
      ${entered ? `<div class="done mini-done">${ICON.check} You're in! Entry <b>${esc(entered.id)}</b> for UK ${esc(entered.size)}. We'll text you if you win.</div>` :
      `<form id="rafForm" class="card-form" novalidate><div class="g2"><div class="fld"><label for="rN">Full name</label><input id="rN" name="name" autocomplete="name" value="${esc(state.profile.name || "")}"></div><div class="fld"><label for="rP">Mobile number</label><input id="rP" name="phone" type="tel" inputmode="tel" placeholder="07X XXX XXXX" value="${esc(state.profile.phone || "")}"></div></div>
      <div class="g2"><div class="fld"><label for="rS">Size (UK)</label><select id="rS" name="size"><option value="">Choose size</option>${MEN_SIZES.map(s => `<option${s === state.sizes.men ? " selected" : ""}>${s}</option>`).join("")}</select></div><div class="fld"><label for="rC">Collect from</label><select id="rC" name="store"><option>Colombo 07</option><option>Kandy</option><option>Galle Fort</option><option>Home delivery</option></select></div></div>
      <div class="fld"><label class="agree"><input type="checkbox" name="agree"> I agree to the raffle terms: one entry per person, winners must pay within 24 hours.</label></div><button class="btn btn-dark">Enter raffle</button></form>`}
     </div></div></div>`,
    mount(root) {
      const end = LS.get("raffleEnd", 0) > Date.now() ? LS.get("raffleEnd", 0) : Date.now() + ((6 * 24 + 14) * 3600 + 32 * 60 + 9) * 1000;
      LS.set("raffleEnd", end);
      const z = v => String(v).padStart(2, "0");
      const cd = () => { const s = Math.max(0, (end - Date.now()) / 1000 | 0); const T = { d: s / 86400 | 0, h: s % 86400 / 3600 | 0, m: s % 3600 / 60 | 0, s: s % 60 }; $$("[data-t]", root).forEach(b => b.textContent = z(T[b.dataset.t])); };
      cd(); const iv = setInterval(cd, 1000);
      const f = $("#rafForm", root);
      f && f.addEventListener("submit", e => {
        e.preventDefault();
        let ok = fieldErr(f, "name", f.name.value.trim().length < 2 ? "Enter your name" : "");
        ok = fieldErr(f, "phone", phoneOK(f.phone.value) ? "" : "Enter a valid Sri Lankan mobile, e.g. 077 123 4567") && ok;
        ok = fieldErr(f, "size", f.size.value ? "" : "Choose your size") && ok;
        ok = fieldErr(f, "agree", f.agree.checked ? "" : "Please accept the raffle terms") && ok;
        if (!ok) return focusFirstError(f);
        const id = "R-" + (hash(f.phone.value + Date.now()) % 90000 + 10000);
        LS.set("raffle", { id, size: f.size.value });
        f.outerHTML = `<div class="done mini-done" tabindex="-1" id="rafDone">${ICON.check} You're in! Entry <b>${id}</b> for UK ${esc(f.size.value)}, collect from ${esc(f.store.value)}. We'll text you if you win.</div>`;
        $("#rafDone", root).focus(); toast("Raffle entry confirmed");
      });
      return () => clearInterval(iv);
    },
  };
}
