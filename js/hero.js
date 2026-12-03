/* Cinematic hero: a floating Nike shoe with parallax, light beam and auto-advancing slides. */
import { fmt, reduceMotion } from "./core.js";

export const SHOES = [
  { id: "vomero-lateral", pid: "vomero", k: "Nike · Running", n: "Nike Vomero", c: "White / Obsidian", p: 58900, big: "VOMERO", st1: "#eef1f5", st2: "#a9b8cf", rot: -5, scale: .92 },
  { id: "airmax1", pid: "am1", k: "Nike · Air Max", n: "Nike Air Max 1", c: "Sail / Crimson", p: 46500, big: "AIR MAX 1", st1: "#f6e4d9", st2: "#f0a47f", rot: -4, scale: .8 },
  { id: "jordan1", pid: "aj1high", k: "Jordan · Retro High OG", n: "Air Jordan 1 High OG", c: "Yellow Ochre", p: 64900, big: "JORDAN 1", st1: "#f5ead0", st2: "#e2b23c", rot: -6, scale: .94 },
  { id: "superrep", pid: "superrep", k: "Nike · Training", n: "Nike SuperRep Go", c: "Volt / Black", p: 29900, big: "SUPERREP", st1: "#eef5d6", st2: "#bcdc3a", rot: -8, scale: 1.02 },
];

export const heroHTML = () => `
<section class="hero" aria-label="Featured shoes"><div class="wrap hero-grid">
  <div class="hero-text">
    <span class="eyebrow"><i></i>New season now in store</span>
    <h1>Premium shoes, delivered across Sri Lanka.</h1>
    <p>Authentic Nike, Jordan, New Balance, Converse and more, plus handmade leather from our own Kandy workshop.</p>
    <div class="ctas"><a href="/shop/new" class="btn btn-dark">Shop new arrivals</a><a href="/shop" class="btn btn-line">Shop all shoes</a></div>
    <div class="trust">
      <span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/><path d="M9 12l2 2 4-4"/></svg>100% authentic</span>
      <span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/></svg>1–3 day delivery</span>
      <span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.3-5.6"/><path d="M4 4v4h4"/></svg>14-day exchanges</span>
    </div>
  </div>
  <div class="stage" id="stage">
    <div class="light"></div>
    <div class="bigname" id="bigname" aria-hidden="true"><span>VOMERO</span></div>
    <div class="dust" id="dust"></div>
    <div class="ground" id="ground"></div>
    <div class="scene3d"><div class="floater" id="floater"></div></div>
    <div class="stage-top"><span class="tag">Nike at Sencrea</span><div class="bars" id="bars"></div></div>
    <div class="stage-card" aria-live="polite">
      <div class="txt"><div class="k" id="sKick">Nike · Running</div><h2 id="sName" class="sname">Nike Vomero</h2><div class="meta"><b id="sPrice">LKR 58,900</b> · <span id="sCol">White / Obsidian</span></div></div>
      <div class="thumbs" id="thumbs"></div>
      <a class="btn btn-dark" id="addHero" href="/product/vomero">Shop now</a>
    </div>
  </div>
</div></section>`;

export function mountHero(root, autoStart) {
  const q = s => root.querySelector(s), qq = s => [...root.querySelectorAll(s)];
  const stage = q("#stage"); if (!stage) return () => { };
  const floater = q("#floater"), big = q("#bigname"), ground = q("#ground");
  const reduce = reduceMotion();
  let alive = true;
  SHOES.forEach((sh, i) => {
    const d = document.createElement("div"); d.className = "shoe"; d.style.opacity = 0;
    d.innerHTML = `<img src="/hero/${sh.id}.webp" alt="${sh.n} in ${sh.c}" draggable="false"><span class="sheen" style="-webkit-mask-image:url(/hero/${sh.id}.webp);mask-image:url(/hero/${sh.id}.webp)"></span>`;
    floater.appendChild(d); sh.el = d;
    q("#thumbs").insertAdjacentHTML("beforeend", `<button data-i="${i}" class="${i ? "" : "on"}" aria-label="Show ${sh.n}" aria-pressed="${!i}"><img src="/hero/${sh.id}.webp" alt=""></button>`);
    q("#bars").insertAdjacentHTML("beforeend", `<button data-i="${i}" aria-label="Slide ${i + 1} of ${SHOES.length}: ${sh.n}"><i></i></button>`);
  });
  for (let i = 0; i < 18; i++) { const m = document.createElement("i"); const sz = 2 + Math.random() * 4; m.style.cssText = `left:${Math.random() * 100}%;bottom:${Math.random() * 40}%;width:${sz}px;height:${sz}px;animation-duration:${7 + Math.random() * 9}s;animation-delay:${-Math.random() * 12}s`; q("#dust").appendChild(m); }

  let cur = 0, busy = false, timer = null; const DUR = 6500;
  function info(i) {
    const sh = SHOES[i];
    q("#sKick").textContent = sh.k; q("#sName").textContent = sh.n; q("#sPrice").textContent = fmt(sh.p); q("#sCol").textContent = sh.c;
    q("#addHero").href = "/product/" + sh.pid; q("#addHero").setAttribute("aria-label", "Shop now: " + sh.n);
    stage.style.setProperty("--st1", sh.st1); stage.style.setProperty("--st2", sh.st2);
    qq("#thumbs button").forEach(b => { const on = +b.dataset.i === i; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
  }
  const enter = (el, sh, delay = 0) => el.animate([
    { opacity: 0, transform: `translate3d(26%,32%,-200px) rotate(${sh.rot + 22}deg) scale(.7)`, filter: "blur(14px)" },
    { opacity: 1, transform: `translate3d(0,0,0) rotate(${sh.rot}deg) scale(${sh.scale})`, filter: "blur(0)" }],
    { duration: reduce ? 1 : 1500, delay, easing: "cubic-bezier(.16,1,.3,1)", fill: "both" });
  const leave = (el, sh) => el.animate([
    { opacity: 1, transform: `translate3d(0,0,0) rotate(${sh.rot}deg) scale(${sh.scale})`, filter: "blur(0)" },
    { opacity: 0, transform: `translate3d(-34%,-30%,120px) rotate(${sh.rot - 26}deg) scale(1.08)`, filter: "blur(12px)" }],
    { duration: reduce ? 1 : 900, easing: "cubic-bezier(.7,0,.84,0)", fill: "both" });
  function swapName(txt) {
    const sp = big.querySelector("span");
    sp.animate([{ transform: "translateY(0)", opacity: 1 }, { transform: "translateY(-40%)", opacity: 0 }], { duration: reduce ? 1 : 450, easing: "ease-in", fill: "forwards" }).onfinish = () => {
      sp.textContent = txt; sp.animate([{ transform: "translateY(40%)", opacity: 0 }, { transform: "translateY(0)", opacity: 1 }], { duration: reduce ? 1 : 900, easing: "cubic-bezier(.16,1,.3,1)", fill: "forwards" });
    };
  }
  function bars() {
    qq("#bars button").forEach((b, i) => {
      const bar = b.firstElementChild; bar.getAnimations().forEach(a => a.cancel());
      bar.style.transform = i < cur ? "scaleX(1)" : "scaleX(0)";
      if (i === cur && !reduce) bar.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], { duration: DUR, easing: "linear", fill: "forwards" });
    });
  }
  function go(n) {
    if (busy || n === cur || !alive) return; busy = true; const a = SHOES[cur], b = SHOES[n];
    leave(a.el, a); swapName(b.big); info(n); cur = n; bars();
    enter(b.el, b, 350).onfinish = () => busy = false; schedule();
  }
  function schedule() { clearTimeout(timer); if (!reduce && alive) timer = setTimeout(() => go((cur + 1) % SHOES.length), DUR); }
  q("#thumbs").addEventListener("click", e => { const b = e.target.closest("button"); if (b) go(+b.dataset.i); });
  q("#bars").addEventListener("click", e => { const b = e.target.closest("button"); if (b) go(+b.dataset.i); });
  stage.addEventListener("pointerenter", () => clearTimeout(timer)); stage.addEventListener("pointerleave", schedule);
  stage.addEventListener("focusin", () => clearTimeout(timer)); stage.addEventListener("focusout", schedule);

  let tx = 0, ty = 0, cx = 0, cy = 0, vis = true, raf;
  const io = new IntersectionObserver(([e]) => vis = e.isIntersecting); io.observe(stage);
  stage.addEventListener("pointermove", e => { const r = stage.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width - .5; ty = (e.clientY - r.top) / r.height - .5; });
  stage.addEventListener("pointerleave", () => { tx = 0; ty = 0; });
  const t0 = performance.now();
  (function loop(now) {
    if (!alive) return; raf = requestAnimationFrame(loop); if (!vis) return; const t = (now - t0) / 1000;
    cx += (tx - cx) * .06; cy += (ty - cy) * .06;
    const f = reduce ? 0 : Math.sin(t * 1.05), f2 = reduce ? 0 : Math.sin(t * .6 + 1);
    floater.style.transform = `translate3d(${cx * 26}px,${f * 16 + cy * 18}px,0) rotateX(${-cy * 10}deg) rotateY(${cx * 16}deg) rotateZ(${f2 * 2.2}deg)`;
    const lift = (f + 1) / 2; ground.style.transform = `translateX(calc(-50% + ${cx * 16}px)) scale(${1 - lift * .22},${1 - lift * .3})`; ground.style.opacity = (.95 - lift * .4).toFixed(3);
    big.style.transform = `translate(${-cx * 40}px,calc(-50% + ${-cy * 20}px))`;
  })(t0);

  info(0);
  let started = false;
  const start = () => { if (started || !alive) return; started = true; enter(SHOES[0].el, SHOES[0], 150); bars(); schedule(); };
  if (autoStart) start();
  return { start, destroy() { alive = false; clearTimeout(timer); cancelAnimationFrame(raf); io.disconnect(); } };
}
