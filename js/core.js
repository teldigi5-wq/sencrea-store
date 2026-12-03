/* Shared helpers and persistent store state (bag, wishlist, account, orders). */
import { byId, PROMOS, FREE_DELIVERY } from "./data.js";

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const fmt = n => "LKR " + Math.round(n).toLocaleString("en-US");
export const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const inst = p => Math.ceil(p / 3);
export const sizeLbl = s => "UK " + s;
export const reduceMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
export const addDays = n => { const d = new Date(); let k = 0; while (k < n) { d.setDate(d.getDate() + 1); if (d.getDay() !== 0) k++; } return d; };
export const fdate = d => d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
export const phoneOK = v => /^(?:\+?94|0)?7\d{8}$/.test(String(v).replace(/[\s-]/g, ""));
export const emailOK = v => /^\S+@\S+\.\S+$/.test(String(v).trim());

export const LS = {
  get(k, d) { try { const v = localStorage.getItem("sencrea." + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem("sencrea." + k, JSON.stringify(v)); } catch (e) { } },
};

/* --- tiny event bus so views can re-render when the bag or wishlist changes --- */
const subs = {};
export const on = (ev, fn) => { (subs[ev] ||= new Set()).add(fn); return () => subs[ev].delete(fn); };
export const emit = (ev, d) => (subs[ev] || []).forEach(fn => fn(d));

/* --- toast + screen-reader announcements --- */
let tt;
export function toast(msg, action) {
  const t = $("#toast");
  $("#toastMsg").textContent = msg;
  const a = $("#toastAct");
  a.hidden = !action;
  if (action) { a.textContent = action.label; a.onclick = () => { action.fn(); t.classList.remove("show"); }; }
  t.classList.add("show");
  clearTimeout(tt); tt = setTimeout(() => t.classList.remove("show"), action ? 5000 : 2600);
  announce(msg);
}
export function announce(msg) { const l = $("#live"); l.textContent = ""; setTimeout(() => l.textContent = msg, 30); }

/* --- form helpers --- */
export function fieldErr(form, name, msg) {
  const f = form.querySelector(`[name="${name}"]`); if (!f) return true;
  const w = f.closest(".fld");
  w.classList.toggle("bad", !!msg);
  let s = w.querySelector(".ferr");
  if (!s) { s = document.createElement("span"); s.className = "ferr"; s.id = "err-" + name + "-" + Math.random().toString(36).slice(2, 6); w.appendChild(s); }
  s.textContent = msg || "";
  if (msg) { f.setAttribute("aria-invalid", "true"); f.setAttribute("aria-describedby", s.id); }
  else { f.removeAttribute("aria-invalid"); f.removeAttribute("aria-describedby"); }
  return !msg;
}
export const focusFirstError = form => { const f = form.querySelector(".fld.bad input,.fld.bad select,.fld.bad textarea"); f && f.focus(); };

/* ================= STATE ================= */
export const state = {
  bag: LS.get("bag", []).filter(x => byId[x.id] && byId[x.id].stock[x.s] !== undefined),
  wish: new Set(LS.get("wish", []).filter(id => byId[id])),
  recent: LS.get("recent", []).filter(id => byId[id]),
  promo: LS.get("promo", null),
  district: LS.get("district", "Colombo"),
  profile: LS.get("profile", {}),
  orders: LS.get("orders", []),
  sizes: LS.get("sizes", {}),            // remembered size per size-system: {men: 9, women: 5}
  searches: LS.get("searches", []),
  reviews: LS.get("reviews", {}),        // reviews written on this device
  alerts: LS.get("alerts", []),          // back-in-stock requests
};

const save = k => LS.set(k, k === "wish" ? [...state.wish] : state[k]);

export function totals(district = state.district, ship = "home") {
  const sub = state.bag.reduce((s, x) => s + byId[x.id].p * x.q, 0);
  const qty = state.bag.reduce((s, x) => s + x.q, 0);
  const disc = state.promo ? Math.round(sub * state.promo.pct / 100) : 0;
  return { sub, qty, disc, free: sub >= FREE_DELIVERY, left: Math.max(0, FREE_DELIVERY - sub) };
}

export function addToBag(id, s, q = 1) {
  const p = byId[id], have = state.bag.find(x => x.id === id && x.s === s), left = p.stock[s] || 0, cur = have ? have.q : 0;
  if (cur + q > left) { toast(left ? `Only ${left} left in ${sizeLbl(s)}` : `${sizeLbl(s)} is sold out`); return false; }
  have ? have.q += q : state.bag.push({ id, s, q });
  rememberSize(p, s);
  save("bag"); emit("bag", { added: { id, s, q } });
  return true;
}
export function setQty(i, q) {
  const x = state.bag[i]; if (!x) return;
  const max = byId[x.id].stock[x.s];
  if (q > max) { toast(`Only ${max} left in ${sizeLbl(x.s)}`); return; }
  if (q < 1) return removeLine(i);
  x.q = q; save("bag"); emit("bag");
}
export function changeSize(i, s) {
  const x = state.bag[i]; if (!x || x.s === s) return;
  const other = state.bag.findIndex((y, j) => j !== i && y.id === x.id && y.s === s);
  if (other > -1) { state.bag[other].q += x.q; state.bag.splice(i, 1); } else { x.s = s; x.q = Math.min(x.q, byId[x.id].stock[s] || 1); }
  save("bag"); emit("bag");
}
export function removeLine(i) {
  const [x] = state.bag.splice(i, 1); save("bag"); emit("bag");
  if (x) toast(`${byId[x.id].n} removed`, { label: "Undo", fn: () => { state.bag.splice(i, 0, x); save("bag"); emit("bag"); } });
}
export function clearBag() { state.bag = []; state.promo = null; save("bag"); save("promo"); emit("bag"); }

export function toggleWish(id) {
  const had = state.wish.has(id);
  had ? state.wish.delete(id) : state.wish.add(id);
  save("wish"); emit("wish");
  toast(had ? "Removed from wishlist" : "Saved to wishlist", had ? null : { label: "View", fn: () => window.__nav("/wishlist") });
  return !had;
}
export function applyPromo(code) {
  const c = String(code || "").trim().toUpperCase();
  if (PROMOS[c]) { state.promo = { code: c, pct: PROMOS[c] }; save("promo"); emit("bag"); return true; }
  return false;
}
export function removePromo() { state.promo = null; save("promo"); emit("bag"); }
export function setDistrict(d) { state.district = d; save("district"); emit("district"); }
export function addRecent(id) { state.recent = [id, ...state.recent.filter(x => x !== id)].slice(0, 10); save("recent"); }
export function sizeSystem(p) { return p.sizes[0] === 3 ? "women" : "men"; }
export function rememberSize(p, s) { state.sizes[sizeSystem(p)] = s; save("sizes"); }
export function setProfile(p) { state.profile = p; save("profile"); emit("profile"); }
export function addOrder(o) { state.orders.unshift(o); save("orders"); }
export function addSearch(q) { q = q.trim(); if (!q) return; state.searches = [q, ...state.searches.filter(x => x.toLowerCase() !== q.toLowerCase())].slice(0, 5); save("searches"); }
export function clearSearches() { state.searches = []; save("searches"); }
export function addReview(id, r) { (state.reviews[id] ||= []).unshift(r); save("reviews"); }
export function addAlert(a) { state.alerts.push(a); save("alerts"); }
