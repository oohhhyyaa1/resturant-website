"use strict";
// Things that answer the visitor: pointer, taps and form choices.
(() => {
  const { $, $$, animate } = window.FH;
  const el = (tag, className) => Object.assign(document.createElement(tag), { className });

  /* ---------- the booking table seats your party (works without motion too) ---------- */
  const form = $("#reservation-form");
  if (form) {
    const input = form.elements.partySize;
    const table = el("div", "table-plan");
    table.setAttribute("aria-hidden", "true");
    table.innerHTML = '<div class="table-top"><b></b><span></span></div>';
    $(".lede", form.parentElement).after(table);

    const stepper = el("span", "stepper");
    input.before(stepper);
    const step = (label, text, by) => {
      const b = el("button", "");
      b.type = "button";
      b.textContent = text;
      b.setAttribute("aria-label", label);
      b.addEventListener("click", () => {
        input.value = Math.min(20, Math.max(1, (Number(input.value) || 1) + by));
        input.dispatchEvent(new Event("input"));
      });
      return b;
    };
    stepper.append(step("One guest fewer", "−", -1), input, step("One guest more", "+", 1));

    const seat = () => {
      const n = Math.min(20, Math.max(1, Math.round(Number(input.value)) || 1));
      const chairs = $$(".chair", table);
      chairs.slice(n).forEach(c => c.remove());
      for (let i = chairs.length; i < n; i++) table.append(el("i", "chair"));
      $$(".chair", table).forEach((c, i) => c.style.setProperty("--a", `${i / n * 360}deg`));
      $(".table-top b", table).textContent = n;
      $(".table-top span", table).textContent = n === 1 ? "guest" : "guests";
      if (animate) gsap.fromTo($(".table-top", table), { scale: .9 }, { scale: 1, duration: .6, ease: "elastic.out(1,.4)" });
    };
    input.addEventListener("input", seat);
    form.addEventListener("reset", () => setTimeout(seat));
    seat();
  }

  if (!animate) return;

  /* ---------- reading progress ---------- */
  const bar = el("div", "progress");
  document.body.append(bar);
  gsap.to(bar, { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: .3 } });

  /* ---------- headings rise as they arrive ---------- */
  document.fonts.ready.then(() => {
    if (!window.SplitText) return;
    $$("main h2:not(.panel h2), .page-head h1").forEach(h => {
      const split = SplitText.create(h, { type: "words", mask: "words" });
      gsap.from(split.words, {
        yPercent: 110, rotate: 6, duration: .8, stagger: .07, ease: "power4.out",
        scrollTrigger: { trigger: h, start: "top 90%", once: true }
      });
    });
    ScrollTrigger.sort();
    ScrollTrigger.refresh();
  });

  /* ---------- cards, rows and quotes are dealt in ---------- */
  const dealt = new IntersectionObserver(entries => {
    entries.filter(e => e.isIntersecting).forEach((e, i) => {
      dealt.unobserve(e.target);
      gsap.to(e.target, { opacity: 1, y: 0, duration: .7, delay: i * .08, ease: "back.out(1.4)", clearProps: "opacity" });
    });
  }, { threshold: .12 });
  $$(".menu-grid .dish, .services li, .quotes figure").forEach(node => {
    gsap.set(node, { opacity: 0, y: 56 });
    dealt.observe(node);
  });

  /* ---------- a burst of saffron on every "Add" ---------- */
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-add]");
    if (!b) return;
    const r = b.getBoundingClientRect();
    const x = e.clientX || r.left + r.width / 2, y = e.clientY || r.top + r.height / 2;
    for (let i = 0; i < 14; i++) {
      const bit = el("i", "spark");
      document.body.append(bit);
      const a = i / 14 * Math.PI * 2, d = 40 + Math.random() * 50;
      gsap.fromTo(bit, { x, y, scale: 1 }, {
        x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, scale: 0, rotation: 200,
        duration: .7, ease: "power2.out", onComplete: () => bit.remove()
      });
    }
  });

  if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;

  /* ---------- a ring that trails the pointer and swells over things you can press ---------- */
  const ring = el("div", "cursor");
  document.body.append(ring);
  const rx = gsap.quickTo(ring, "x", { duration: .25, ease: "power3" });
  const ry = gsap.quickTo(ring, "y", { duration: .25, ease: "power3" });
  addEventListener("pointermove", e => {
    rx(e.clientX);
    ry(e.clientY);
    ring.classList.add("on");
    ring.classList.toggle("big", !!e.target.closest("a, button, input, .dish, .services li"));
  }, { passive: true });
  document.documentElement.addEventListener("pointerleave", () => ring.classList.remove("on"));

  /* ---------- buttons lean toward the pointer ---------- */
  $$(".btn:not(.btn-small), .cart-open, .logo").forEach(b => {
    b.addEventListener("pointermove", e => {
      const r = b.getBoundingClientRect();
      gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * .25, y: (e.clientY - r.top - r.height / 2) * .35, duration: .3 });
    });
    b.addEventListener("pointerleave", () => gsap.to(b, { x: 0, y: 0, duration: .7, ease: "elastic.out(1,.35)" }));
  });

  /* ---------- a photo follows you down the list of services ---------- */
  const services = $(".services");
  if (services) {
    const wanted = ["mixed-grill-platter", "mediterranean-bowl", "chicken-biryani", "angus-ribeye-steak", "molten-lava-cake", "sushi-platter"];
    const images = wanted.map(id => window.DISHES.find(d => d.id === id).image);
    const peek = el("img", "peek");
    peek.alt = "";
    document.body.append(peek);
    const px = gsap.quickTo(peek, "x", { duration: .45, ease: "power3" });
    const py = gsap.quickTo(peek, "y", { duration: .45, ease: "power3" });
    $$("li", services).forEach((li, i) => li.addEventListener("pointerenter", () => {
      peek.src = images[i];
      peek.classList.add("on");
      gsap.fromTo(peek, { rotation: i % 2 ? -14 : 14 }, { rotation: i % 2 ? 4 : -4, duration: .6, ease: "back.out(2)" });
    }));
    services.addEventListener("pointermove", e => { px(e.clientX + 28); py(e.clientY - 90); });
    services.addEventListener("pointerleave", () => peek.classList.remove("on"));
    addEventListener("scroll", () => peek.classList.remove("on"), { passive: true });
  }

  /* ---------- giant footer name that jumps under the pointer ---------- */
  const footer = $(".footer");
  if (footer) {
    const word = el("p", "wordmark");
    word.setAttribute("aria-hidden", "true");
    word.innerHTML = [..."FoodHub"].map(c => `<span>${c}</span>`).join("");
    footer.append(word);
    $$("span", word).forEach(s => s.addEventListener("pointerenter", () => {
      gsap.timeline()
        .to(s, { yPercent: -18, rotation: gsap.utils.random(-10, 10), color: "#f5c231", duration: .2, overwrite: true })
        .to(s, { yPercent: 0, rotation: 0, duration: .8, ease: "elastic.out(1,.35)" })
        .to(s, { clearProps: "color", duration: .1 });
    }));
  }
})();
