"use strict";
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const gsap = window.gsap;
  const animate = !!gsap && !reduced;
  if (gsap) gsap.registerPlugin(...[window.ScrollTrigger, window.SplitText, window.Flip].filter(Boolean));

  const money = n => "Rs " + n.toLocaleString("en-PK");
  const dishes = window.DISHES;
  const byId = new Map(dishes.map(d => [d.id, d]));
  const TAGS = { veg: "Vegetarian", spicy: "Spicy", seafood: "Seafood" };

  /* ---------- menu rendering ---------- */
  const card = d => `
    <article class="dish" data-id="${d.id}" data-flip-id="${d.id}">
      <div class="dish-photo ${d.image.endsWith(".png") ? "is-plate" : ""}">
        <img src="${d.image}" alt="${d.name}" loading="lazy" width="640" height="480">
      </div>
      <div class="dish-body">
        <h3>${d.name}</h3>
        <p class="dish-text">${d.text}</p>
        <p class="dish-meta"><span class="star" aria-hidden="true">★</span> ${d.rating.toFixed(1)}${d.tags.map(t => `<span class="tag tag-${t}">${TAGS[t]}</span>`).join("")}</p>
        <div class="dish-buy">
          <strong>${money(d.price)}</strong>
          <button type="button" class="btn btn-small" data-add="${d.id}" aria-label="Add ${d.name} to your order">Add</button>
        </div>
      </div>
    </article>`;

  const rail = $("#rail-track");
  if (rail) {
    const extras = ["smoked-beef-burger", "molten-lava-cake", "kulhar-chai"];
    rail.innerHTML = dishes.filter(d => d.signature).concat(extras.map(id => byId.get(id))).map(card).join("");
  }

  const grid = $("#menu-grid");
  if (grid) {
    const featured = d => Number(d.signature) * 2 + Number(!d.image.endsWith(".png"));
    grid.innerHTML = (grid.dataset.limit ? [...dishes].sort((a, b) => featured(b) - featured(a)) : dishes).map(card).join("");
    const limit = Number(grid.dataset.limit) || Infinity;
    const search = $("#menu-search");
    let filter = "all";
    const apply = withMotion => {
      const cards = $$(".dish", grid);
      const state = withMotion && animate && window.Flip ? Flip.getState(cards) : null;
      const q = (search?.value || "").trim().toLowerCase();
      let shown = 0, matched = 0;
      cards.forEach(el => {
        const d = byId.get(el.dataset.id);
        const match = (filter === "all" || d.category === filter || d.tags.includes(filter)) &&
          (!q || (d.name + " " + d.text).toLowerCase().includes(q));
        if (match) matched++;
        el.hidden = !(match && shown < limit);
        if (!el.hidden) shown++;
      });
      $("#menu-status").textContent = matched ? `Showing ${shown} of ${matched} dishes` : "No dishes match. Try another word or choose All.";
      const done = () => window.ScrollTrigger?.refresh();
      if (state) Flip.from(state, {
        duration: .55, ease: "power3.inOut", absolute: true, onComplete: done,
        onEnter: els => gsap.fromTo(els, { opacity: 0, scale: .85 }, { opacity: 1, scale: 1, duration: .45 })
      });
      else done();
    };
    $$("[data-filter]").forEach(btn => btn.addEventListener("click", () => {
      filter = btn.dataset.filter;
      $$("[data-filter]").forEach(b => b.setAttribute("aria-pressed", String(b === btn)));
      apply(true);
    }));
    search?.addEventListener("input", () => apply(false));
    apply(false);
  }

  /* ---------- order ---------- */
  const KEY = "foodhub-cart-v1";
  const cart = {};
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || "{}") || {};
    for (const [id, v] of Object.entries(saved)) if (byId.has(id) && v?.qty > 0) cart[id] = { qty: Math.floor(v.qty) };
  } catch { /* unreadable storage: start with an empty order */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch { /* private mode */ } };

  const drawer = $("#cart"), scrim = $("#scrim"), list = $("#cart-list"), cartBtn = $("#cart-open");
  function render() {
    let count = 0, total = 0;
    list.innerHTML = Object.entries(cart).map(([id, { qty }]) => {
      const d = byId.get(id);
      count += qty; total += qty * d.price;
      return `<li data-id="${id}"><img src="${d.image}" alt="">
        <div><p>${d.name}</p><small>${money(d.price)} each</small>
          <div class="qty">
            <button type="button" data-qty="-1" aria-label="One less ${d.name}">−</button><span>${qty}</span>
            <button type="button" data-qty="1" aria-label="One more ${d.name}">+</button>
            <button type="button" data-qty="0" class="link">Remove</button>
          </div></div></li>`;
    }).join("") || `<li class="empty">Your order is empty. Add a dish from the menu.</li>`;
    $("#cart-count").textContent = count;
    $("#cart-total").textContent = money(total);
    $("#cart-checkout").disabled = !count;
    $("#cart-note").textContent = "";
    cartBtn.setAttribute("aria-label", `Your order, ${count} items`);
  }
  function setCart(open) {
    drawer.classList.toggle("open", open);
    drawer.inert = !open;
    scrim.hidden = !open;
    cartBtn.setAttribute("aria-expanded", String(open));
    open ? window.lenis?.stop() : window.lenis?.start();
    setTimeout(() => (open ? $("#cart-close") : cartBtn).focus({ preventScroll: true }), 50);
  }
  list.addEventListener("click", e => {
    const b = e.target.closest("[data-qty]");
    if (!b) return;
    const id = b.closest("li").dataset.id, step = Number(b.dataset.qty);
    cart[id].qty = step ? cart[id].qty + step : 0;
    if (cart[id].qty < 1) delete cart[id];
    save(); render();
  });

  function fly(button) {
    if (!animate) return;
    const from = button.getBoundingClientRect(), to = cartBtn.getBoundingClientRect();
    const dot = new Image();
    dot.src = byId.get(button.dataset.add).image; dot.alt = ""; dot.className = "flyer";
    document.body.append(dot);
    gsap.set(dot, { x: from.left, y: from.top });
    gsap.timeline({ onComplete: () => dot.remove() })
      .to(dot, { x: to.right - 56, duration: .7, ease: "power1.in" }, 0)
      .to(dot, { y: to.top - 14, duration: .7, ease: "back.in(1.6)" }, 0)
      .to(dot, { scale: .25, rotation: 240, duration: .7 }, 0)
      .fromTo(cartBtn, { scale: 1.2 }, { scale: 1, duration: .5, ease: "elastic.out(1,.4)", immediateRender: false });
  }
  let toastTimer;
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-add]");
    if (!b) return;
    const id = b.dataset.add;
    cart[id] = { qty: (cart[id]?.qty || 0) + 1 };
    save(); render(); fly(b);
    const toast = $("#toast");
    toast.textContent = byId.get(id).name + " added to your order";
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 1800);
  });

  cartBtn.addEventListener("click", () => setCart(true));
  $("#cart-close").addEventListener("click", () => setCart(false));
  scrim.addEventListener("click", () => setCart(false));
  $("#cart-checkout").addEventListener("click", () => {
    $("#cart-note").textContent = "Online payment isn't available yet. Call +92 300 1234567 to place this order.";
  });

  /* ---------- navigation ---------- */
  const toggle = $("#nav-toggle"), links = $("#nav-links");
  const setNav = open => {
    links.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
  };
  toggle.addEventListener("click", () => setNav(toggle.getAttribute("aria-expanded") !== "true"));
  links.addEventListener("click", e => e.target.closest("a") && setNav(false));
  addEventListener("keydown", e => {
    if (e.key !== "Escape") return;
    if (drawer.classList.contains("open")) setCart(false);
    setNav(false);
  });
  const nav = $("#nav");
  const onScroll = () => nav.classList.toggle("solid", scrollY > 24);
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- forms (static site: nothing is sent) ---------- */
  const form = $("#reservation-form");
  if (form) {
    const date = form.elements.date;
    const today = () => { const n = new Date(); return new Date(n - n.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
    date.min = today();
    form.addEventListener("submit", e => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      $("#reservation-message").textContent = `Thanks, ${form.elements.name.value.trim()}. Online booking isn't connected yet, so nothing was sent. Call +92 300 1234567 to confirm your table.`;
      form.reset();
      date.min = today();
    });
  }
  const news = $("#news-form");
  news?.addEventListener("submit", e => {
    e.preventDefault();
    $("#news-message").textContent = "There is no mailing list yet, so your address was not saved.";
    news.reset();
  });

  const years = new Date().getFullYear() - 2007;
  $$("[data-year]").forEach(el => el.textContent = new Date().getFullYear());
  $$("[data-years-open]").forEach(el => el.dataset.count = el.textContent = years);
  render();
  window.FH = { $, $$, animate };
})();
