// All the movement on the page. Everything still works with animations turned off.
{
  const $ = (id) => document.getElementById(id);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hero = $("hero"), top = document.querySelector(".top"), make = $("make");
  const clamp = (n) => Math.min(1, Math.max(0, n)), part = (p, a, b) => clamp((p - a) / (b - a));

  // Things that rise into view
  const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { threshold: 0.15 });
  const watch = () => document.querySelectorAll(".rise,.item,.word").forEach((el) => {
    if (el.classList.contains("item")) el.style.setProperty("--n", [...el.parentNode.children].indexOf(el) % 3);
    seen.observe(el);
  });
  document.addEventListener("listed", watch); watch();

  const steps = [...document.querySelectorAll("#steps li")]; let step = -1;
  // The pizza slides into the fire, bakes and comes back out
  const mix = (a, b, t) => `color-mix(in srgb, ${b} ${Math.round(t * 100)}%, ${a})`, flames = [...document.querySelectorAll(".fl")];
  function scene(p) {
    const go = part(p, 0.18, 0.3), out = part(p, 0.76, 0.88), at = go - out, bake = part(p, 0.32, 0.74), y = 500 - at * 88, s = 1.12 - at * 0.34;
    $("pz").setAttribute("transform", `translate(300 ${y}) scale(${s})`); $("tops").setAttribute("transform", `scale(${Math.cos(part(p, 0.5, 0.6) * Math.PI * 2) * 0.5 + 0.5 || 0.01} 1)`);
    $("crust").style.fill = mix("#f0d9ae", "#b9702c", bake); $("cheese").style.fill = mix("#f6e7c4", "#ffb52e", bake); $("basil").style.opacity = part(p, 0.88, 0.93);
    const peel = part(p, 0.28, 0.36) - part(p, 0.7, 0.76); $("peel").setAttribute("transform", `translate(300 ${y + 14 + peel * 260})`);
    const hot = part(p, 0.02, 0.3); $("hot").style.opacity = 0.35 + hot * 0.65; flames.forEach((f, i) => { f.style.transformOrigin = "50% 430px"; f.style.transform = `scaleY(${(0.35 + hot * 0.6) * (1 + Math.sin(p * 90 + i * 2) * 0.14)})`; });
    $("steam").style.opacity = part(p, 0.88, 0.96) * 0.85; $("steam").setAttribute("transform", `translate(0 ${-part(p, 0.86, 1) * 40})`); $("sec").textContent = `${Math.round(part(p, 0.3, 0.76) * 90)} s`;
  }
  const AT = [0, 0.26, 0.52, 0.78]; // where each step starts, from 0 to 1
  function play(p) {
    scene(p);
    const n = AT.filter((a) => p >= a).length - 1;
    if (n !== step) { step = n; steps.forEach((s, i) => s.classList.toggle("on", i === n)); make.dataset.step = n; }
  }
  function scrolled() {
    if (!still) hero.style.setProperty("--p", clamp(scrollY / (hero.offsetHeight - innerHeight > 9 ? hero.offsetHeight - innerHeight : innerHeight)).toFixed(3));
    top.classList.toggle("solid", scrollY > hero.offsetHeight - 80);
    const r = make.getBoundingClientRect(); play(clamp(-r.top / (r.height - innerHeight)));
  }
  addEventListener("scroll", scrolled, { passive: true }); addEventListener("resize", scrolled); scrolled();

  // Small things follow the pointer a little
  if (!still) hero.addEventListener("pointermove", (e) => {
    hero.style.setProperty("--mx", (e.clientX / innerWidth - 0.5).toFixed(3));
    hero.style.setProperty("--my", (e.clientY / innerHeight - 0.5).toFixed(3));
  });

  // The product flies to the order
  document.addEventListener("added", ({ detail: img }) => {
    const open = $("open");
    open.classList.remove("bump"); void open.offsetWidth; open.classList.add("bump");
    if (still || !img) return;
    const a = img.getBoundingClientRect(), b = open.getBoundingClientRect(), f = img.cloneNode();
    f.className = "fly"; f.removeAttribute("loading");
    f.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
    document.body.append(f);
    const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
    f.animate([{ transform: "none" }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 120}px) rotate(180deg) scale(.7)`, offset: 0.5 }, { transform: `translate(${dx}px,${dy}px) rotate(360deg) scale(.1)`, opacity: 0.4 }], { duration: 750, easing: "ease-in-out" }).onfinish = () => f.remove();
  });
}
