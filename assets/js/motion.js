"use strict";
(() => {
  const { $, $$, animate } = window.FH;
  if (!animate || !window.ScrollTrigger) return;

  if (window.Lenis) {
    const lenis = window.lenis = new Lenis({ anchors: true, lerp: .09 });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  // signature dishes travel sideways while the page scrolls
  gsap.matchMedia().add("(min-width: 900px) and (min-height: 640px)", () => {
    const section = $("#signatures"), track = $("#rail-track");
    if (!section) return;
    section.classList.add("pinned");
    const distance = () => Math.max(0, track.scrollWidth - document.documentElement.clientWidth);
    const move = gsap.to(track, {
      x: () => -distance(), ease: "none",
      scrollTrigger: { trigger: section, start: "top top", end: () => "+=" + distance(), pin: true, scrub: .8, invalidateOnRefresh: true, refreshPriority: 1 }
    });
    $$(".dish-photo img", track).forEach(img => gsap.fromTo(img, { xPercent: -7, scale: 1.18 }, {
      xPercent: 7, scale: 1.18, ease: "none",
      scrollTrigger: { trigger: img.closest(".dish"), containerAnimation: move, start: "left right", end: "right left", scrub: true }
    }));
    return () => section.classList.remove("pinned");
  });

  // marquee that leans into the scroll direction
  const strip = $(".marquee-track");
  if (strip) {
    const loop = gsap.to(strip, { xPercent: -50, duration: 28, ease: "none", repeat: -1 });
    const skew = gsap.quickTo(strip, "skewX", { duration: .4 });
    let settle;
    ScrollTrigger.create({
      onUpdate: self => {
        const v = gsap.utils.clamp(-6, 6, self.getVelocity() / 250);
        loop.timeScale(1 + Math.abs(v));
        skew(-v * 1.5);
        clearTimeout(settle);
        settle = setTimeout(() => { gsap.to(loop, { timeScale: 1, duration: .8 }); skew(0); }, 140);
      }
    });
  }

  const photo = $(".story-photo");
  if (photo) {
    gsap.fromTo(photo, { clipPath: "circle(18% at 50% 50%)" }, { clipPath: "circle(75% at 50% 50%)", ease: "none", scrollTrigger: { trigger: photo, start: "top 90%", end: "center 55%", scrub: true } });
    gsap.fromTo($("img", photo), { yPercent: -6 }, { yPercent: 6, ease: "none", scrollTrigger: { trigger: photo, start: "top bottom", end: "bottom top", scrub: true } });
  }

  $$("[data-count]").forEach(el => {
    const end = parseFloat(el.dataset.count), decimals = (el.dataset.count.split(".")[1] || "").length;
    const n = { v: 0 };
    gsap.to(n, {
      v: end, duration: 1.6, ease: "power2.out",
      scrollTrigger: { trigger: el, start: "top 90%", once: true },
      onUpdate: () => el.textContent = n.v.toFixed(decimals)
    });
  });

  document.fonts.ready.then(() => {
    // one orchestrated entrance
    const title = $(".hero-title");
    if (title && window.SplitText) {
      const split = SplitText.create(title, { type: "words,chars", mask: "words" });
      gsap.timeline()
        .from(split.chars, { yPercent: 115, rotate: 8, duration: .9, stagger: .025, ease: "power4.out" })
        .from("[data-intro]", { opacity: 0, y: 24, duration: .7, stagger: .1 }, "-=.5");
    }
    ScrollTrigger.sort();
    ScrollTrigger.refresh();
  });

  // cards tilt toward the pointer
  if (matchMedia("(hover: hover)").matches) {
    let active;
    addEventListener("pointermove", e => {
      const el = e.target.closest?.(".dish");
      if (active && el !== active) gsap.to(active, { rotateX: 0, rotateY: 0, duration: .5 });
      active = el;
      if (!el) return;
      const r = el.getBoundingClientRect();
      gsap.to(el, { rotateY: ((e.clientX - r.left) / r.width - .5) * 9, rotateX: -((e.clientY - r.top) / r.height - .5) * 9, transformPerspective: 800, duration: .3 });
    }, { passive: true });
  }
})();
