/* Account (/account), wishlist (/wishlist). Accounts are stored on this device only (prototype). */
import { $, $$, esc, fmt, state, on, setProfile, fieldErr, focusFirstError, emailOK, phoneOK, toast, LS } from "../core.js";
import { byId, PRODUCTS, MEN_SIZES, WOMEN_SIZES, DISTRICTS, soldOut } from "../data.js";
import { crumbs, ICON, cardHTML, imgTag, railHTML } from "../ui.js";
import { orderStage } from "./info.js";

const STAGE = ["Placed", "Packed", "Dispatched", "Out for delivery", "Delivered"];

export function accountView({ query }) {
  const next = query.get("next");
  const tab = query.get("tab") || "orders";
  return {
    title: "My account", desc: "Sign in to track orders and save your sizes.",
    html: `<div class="wrap page">${crumbs([["Home", "/"], ["My account", ""]])}<div id="acct"></div></div>`,
    mount(root) {
      const box = $("#acct", root);
      let mode = "signin", cur = tab;
      function render(focus) {
        const p = state.profile;
        if (!p.signed) {
          box.innerHTML = `<div class="auth">
           <div class="auth-card"><h1 class="h1" tabindex="-1">${mode === "signin" ? "Sign in" : "Create your account"}</h1>
            <div class="stabs" role="tablist" aria-label="Account"><button role="tab" aria-selected="${mode === "signin"}" class="${mode === "signin" ? "on" : ""}" data-mode="signin">Sign in</button><button role="tab" aria-selected="${mode === "join"}" class="${mode === "join" ? "on" : ""}" data-mode="join">Create account</button></div>
            <form id="authForm" novalidate>
             ${mode === "join" ? `<div class="fld"><label for="aN">Full name</label><input id="aN" name="name" autocomplete="name" value="${esc(p.name || "")}"></div>` : ""}
             <div class="fld"><label for="aE">Email</label><input id="aE" name="email" type="email" autocomplete="email" value="${esc(p.email || "")}"></div>
             ${mode === "join" ? `<div class="fld"><label for="aP">Mobile number</label><input id="aP" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="07X XXX XXXX" value="${esc(p.phone || "")}"></div>` : ""}
             <div class="fld"><label for="aPw">Password</label><div class="pw"><input id="aPw" name="pw" type="password" autocomplete="${mode === "join" ? "new-password" : "current-password"}"><button type="button" class="link" data-showpw aria-pressed="false">Show</button></div>${mode === "join" ? '<small class="hint">At least 8 characters</small>' : ""}</div>
             <button class="btn btn-dark btn-block">${mode === "signin" ? "Sign in" : "Create account"}</button>
             <p class="note">Prototype: your details stay on this device only. Any email and password will work.</p>
            </form></div>
           <div class="auth-perks"><h2 class="h3">Why create an account?</h2><ul>
            <li>${ICON.truck}<div><b>Track every order</b><span>See delivery status in one place</span></div></li>
            <li>${ICON.ruler}<div><b>Save your size</b><span>We'll pre-select it on every product</span></div></li>
            <li>${ICON.heart}<div><b>Wishlist on any device</b><span>Keep the pairs you love</span></div></li>
            <li>${ICON.card}<div><b>Faster checkout</b><span>Your address, ready to go</span></div></li>
            <li>${ICON.bell}<div><b>Early access</b><span>Members hear about drops and raffles first</span></div></li></ul></div></div>`;
        } else {
          const tabs = [["orders", "Orders"], ["wishlist", "Wishlist"], ["details", "Details & sizes"]];
          box.innerHTML = `<div class="acct-head"><div><h1 class="h1" tabindex="-1">Hi, ${esc(p.name.split(" ")[0])}</h1><p class="sub">${esc(p.email || p.phone || "")}</p></div><button class="btn btn-line" id="signOut">Sign out</button></div>
           <div class="acct-tabs" role="tablist" aria-label="Account sections">${tabs.map(([k, l]) => `<button role="tab" id="t-${k}" aria-controls="p-${k}" aria-selected="${cur === k}" class="${cur === k ? "on" : ""}" data-tab2="${k}" tabindex="${cur === k ? 0 : -1}">${l}</button>`).join("")}</div>
           <div role="tabpanel" id="p-${cur}" aria-labelledby="t-${cur}">${panel(cur)}</div>`;
        }
        if (focus !== false) { const h = box.querySelector("h1"); h && h.focus({ preventScroll: true }); }
      }
      function panel(k) {
        const p = state.profile;
        if (k === "orders") return state.orders.length ? `<div class="olist">${state.orders.map(o => { const s = orderStage(o); return `<a class="orow" href="/order/${o.no}"><div class="othumbs">${o.items.slice(0, 3).map(x => imgTag(byId[x.id].img, "")).join("")}</div><div><b>${esc(o.no)}</b><span>${new Date(o.at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })} · ${o.items.reduce((s, x) => s + x.q, 0)} item(s) · ${fmt(o.tot)}</span></div><em class="ost s${s}">${o.ship === "pickup" && s >= 2 ? "Ready for pickup" : STAGE[s]}</em></a>`; }).join("")}</div>`
          : `<div class="empty">${ICON.bag}<p><b>No orders yet</b></p><p>When you place an order it will show up here.</p><a class="btn btn-dark" href="/shop">Start shopping</a></div>`;
        if (k === "wishlist") { const w = [...state.wish].map(id => byId[id]); return w.length ? `<div class="grid four">${w.map(x => cardHTML(x)).join("")}</div>` : `<div class="empty">${ICON.heart}<p><b>Your wishlist is empty</b></p><p>Tap the heart on any shoe to save it.</p><a class="btn btn-dark" href="/shop">Browse shoes</a></div>`; }
        return `<form id="detForm" class="card-form" novalidate><h2 class="h3">Personal details</h2>
          <div class="g2"><div class="fld"><label for="dN">Full name</label><input id="dN" name="name" autocomplete="name" value="${esc(p.name || "")}"></div><div class="fld"><label for="dP">Mobile number</label><input id="dP" name="phone" type="tel" autocomplete="tel" value="${esc(p.phone || "")}"></div></div>
          <div class="fld"><label for="dE">Email</label><input id="dE" name="email" type="email" autocomplete="email" value="${esc(p.email || "")}"></div>
          <h2 class="h3">Default address</h2>
          <div class="fld"><label for="dA">Address</label><input id="dA" name="addr" autocomplete="street-address" value="${esc(p.addr || "")}"></div>
          <div class="g2"><div class="fld"><label for="dC">City or town</label><input id="dC" name="city" value="${esc(p.city || "")}"></div><div class="fld"><label for="dD">District</label><select id="dD" name="dist">${DISTRICTS.map(d => `<option${d === (p.dist || state.district) ? " selected" : ""}>${d}</option>`).join("")}</select></div></div>
          <h2 class="h3">My shoe sizes</h2><p class="note">We'll highlight these sizes on every product page.</p>
          <div class="g2"><div class="fld"><label for="dSm">Men's / unisex (UK)</label><select id="dSm" name="sm"><option value="">Not set</option>${MEN_SIZES.map(s => `<option${s === state.sizes.men ? " selected" : ""}>${s}</option>`).join("")}</select></div>
          <div class="fld"><label for="dSw">Women's (UK)</label><select id="dSw" name="sw"><option value="">Not set</option>${WOMEN_SIZES.map(s => `<option${s === state.sizes.women ? " selected" : ""}>${s}</option>`).join("")}</select></div></div>
          <button class="btn btn-dark">Save changes</button></form>`;
      }
      const onClick = e => {
        let t;
        if ((t = e.target.closest("[data-mode]"))) { mode = t.dataset.mode; render(false); $("#authForm input", box).focus(); return; }
        if ((t = e.target.closest("[data-tab2]"))) { cur = t.dataset.tab2; history.replaceState(history.state, "", "/account?tab=" + cur); render(false); $(`[data-tab2=${cur}]`, box).focus(); return; }
        if ((t = e.target.closest("[data-showpw]"))) { const i = $("#aPw", box), s = i.type === "password"; i.type = s ? "text" : "password"; t.textContent = s ? "Hide" : "Show"; t.setAttribute("aria-pressed", s); return; }
        if (e.target.id === "signOut") { setProfile({ ...state.profile, signed: false }); toast("You've signed out"); render(); }
      };
      const onKey = e => {
        const t = e.target.closest("[data-tab2]"); if (!t || !["ArrowLeft", "ArrowRight"].includes(e.key)) return;
        const all = $$("[data-tab2]", box), i = all.indexOf(t), n = all[(i + (e.key === "ArrowRight" ? 1 : -1) + all.length) % all.length]; n.click();
      };
      const onSubmit = e => {
        e.preventDefault(); const f = e.target;
        if (f.id === "authForm") {
          let ok = true;
          if (mode === "join") ok = fieldErr(f, "name", f.name.value.trim().length > 1 ? "" : "Enter your full name");
          ok = fieldErr(f, "email", emailOK(f.email.value) ? "" : "Enter a valid email address, e.g. name@example.com") && ok;
          if (mode === "join") ok = fieldErr(f, "phone", phoneOK(f.phone.value) ? "" : "Enter a Sri Lankan mobile number, e.g. 077 123 4567") && ok;
          ok = fieldErr(f, "pw", f.pw.value.length >= (mode === "join" ? 8 : 1) ? "" : mode === "join" ? "Use at least 8 characters" : "Enter your password") && ok;
          if (!ok) return focusFirstError(f);
          const prev = state.profile;
          setProfile({ ...prev, name: mode === "join" ? f.name.value.trim() : prev.name || f.email.value.split("@")[0], email: f.email.value.trim(), phone: mode === "join" ? f.phone.value.trim() : prev.phone || "", signed: true });
          toast(mode === "join" ? "Welcome to Sencrea! Your account is ready" : `Welcome back, ${state.profile.name.split(" ")[0]}`);
          if (next) return window.__nav(next);
          render();
        }
        if (f.id === "detForm") {
          let ok = fieldErr(f, "name", f.name.value.trim().length > 1 ? "" : "Enter your full name");
          ok = fieldErr(f, "email", emailOK(f.email.value) ? "" : "Enter a valid email address") && ok;
          ok = fieldErr(f, "phone", !f.phone.value || phoneOK(f.phone.value) ? "" : "Enter a valid Sri Lankan mobile") && ok;
          if (!ok) return focusFirstError(f);
          setProfile({ ...state.profile, name: f.name.value.trim(), email: f.email.value.trim(), phone: f.phone.value.trim(), addr: f.addr.value.trim(), city: f.city.value.trim(), dist: f.dist.value });
          state.sizes.men = f.sm.value ? +f.sm.value : undefined; state.sizes.women = f.sw.value ? +f.sw.value : undefined; LS.set("sizes", state.sizes);
          toast("Your details have been saved");
        }
      };
      box.addEventListener("click", onClick); box.addEventListener("submit", onSubmit); box.addEventListener("keydown", onKey);
      render(false);
      const off = on("wish", () => { if (cur === "wishlist" && state.profile.signed) render(false); });
      return () => off();
    },
  };
}

export function wishlistView() {
  return {
    title: "Wishlist", desc: "Shoes you've saved.",
    html: `<div class="wrap page">${crumbs([["Home", "/"], ["Wishlist", ""]])}<div id="wl"></div></div><div id="wlRecs"></div>`,
    mount(root) {
      function render() {
        const w = [...state.wish].map(id => byId[id]);
        $("#wl", root).innerHTML = `<div class="plp-head"><div><h1 class="h1" tabindex="-1">Wishlist <span class="count2">(${w.length})</span></h1>
          ${w.length ? `<p class="sub">${state.profile.signed ? "Saved to your account." : `Saved on this device. <a class="link" href="/account?next=/wishlist">Sign in</a> to keep them safe.`}</p>` : ""}</div>
          ${w.length ? `<button class="btn btn-line" data-sharewl>${ICON.share}Share list</button>` : ""}</div>
          ${w.length ? `<div class="grid four">${w.map(p => cardHTML(p)).join("")}</div>` : `<div class="empty big">${ICON.heart}<h2>Save shoes you love</h2><p>Tap the heart on any product and it'll appear here.</p><a class="btn btn-dark" href="/shop">Browse shoes</a></div>`}`;
      }
      render();
      $("#wlRecs", root).innerHTML = railHTML("Trending now", PRODUCTS.filter(p => !soldOut(p)).sort((a, b) => b.sold - a.sold).slice(0, 8));
      root.addEventListener("click", e => {
        if (!e.target.closest("[data-sharewl]")) return;
        const txt = "My Sencrea wishlist:\n" + [...state.wish].map(id => `${byId[id].n} – ${location.origin}/product/${id}`).join("\n");
        if (navigator.share) navigator.share({ title: "My Sencrea wishlist", text: txt }).catch(() => { });
        else navigator.clipboard?.writeText(txt).then(() => toast("Wishlist copied to clipboard"));
      });
      return on("wish", render);
    },
  };
}
