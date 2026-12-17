// The hero plate: a three.js scene driven by how far you've scrolled through #home.
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, TextureLoader, SRGBColorSpace,
  CircleGeometry, LatheGeometry, SphereGeometry, TorusGeometry, BoxGeometry, ConeGeometry,
  CylinderGeometry, ExtrudeGeometry, TubeGeometry, BufferGeometry, BufferAttribute, Shape,
  CatmullRomCurve3, Vector2, Vector3, MeshBasicMaterial, MeshStandardMaterial, Points,
  PointsMaterial, RingGeometry, HemisphereLight, DirectionalLight, CanvasTexture, DoubleSide
} from "three";

const SAFFRON = 0xf5c231, GOLD = 0xc99a22, CREAM = 0xfff3cf, INDIGO = 0x6a63b8, INK = 0x1b1838;

const home = document.getElementById("home");
const canvas = document.getElementById("plate-canvas");
if (home && canvas) start();

function start() {
  let renderer;
  try { renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true }); }
  catch { return; } // no WebGL: the still photo stays
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const scene = new Scene();
  const camera = new PerspectiveCamera(32, 1, .1, 100);
  camera.position.z = 12;
  scene.add(new HemisphereLight(0xffffff, INK, 1.6));
  const sun = new DirectionalLight(CREAM, 2.2);
  sun.position.set(-4, 5, 6);
  scene.add(sun);

  const mat = (color, roughness = .45) => new MeshStandardMaterial({ color, roughness });

  /* ---- plate ---- */
  // size: photo width; cx, cy, r: the circle to show; rim: ceramic edge for photos that need one
  const photo = id => `https://images.unsplash.com/photo-${id}?w=900&h=900&fit=crop&q=75&auto=format`;
  const local = file => `./assets/images/${file}`;
  const whole = { size: 900, cx: 450, cy: 450, r: 430 };
  const plates = [
    { src: local("food2.png"), size: 900, cx: 449, cy: 444, r: 374, body: INK },
    { src: photo("1589302168068-964664d93dc0"), ...whole, body: INK, rim: true },
    { src: photo("1694579740719-0e601c5d2437"), ...whole, body: INK, rim: true },
    { src: photo("1772730064970-a7b2735c93b9"), ...whole, body: 0xffffff, rim: true },
    { src: photo("1708782341231-426344114ace"), ...whole, body: INK, rim: true },
    { src: local("menu3.jpg"), size: 600, cx: 302, cy: 303, r: 250, body: INK },
    { src: photo("1598023696416-0193a0bcd302"), ...whole, body: INK, rim: true },
    { src: local("menu2.jpg"), size: 600, cx: 307, cy: 301, r: 253, body: 0xffffff },
    { src: local("menu5.jpg"), size: 600, cx: 292, cy: 307, r: 276, body: 0xffffff },
    { src: local("food3.png"), size: 900, cx: 451, cy: 449, r: 373, body: 0xa9dccb },
    { src: photo("1617305855058-336d24456869"), ...whole, body: 0xffffff, rim: true },
    { src: photo("1665529555367-8a4672d97641"), ...whole, body: INK, rim: true }
  ];
  const loader = new TextureLoader();
  const textures = plates.map((p, i) => {
    const t = loader.load(p.src, () => { if (i === 0) home.classList.add("has-3d"); });
    t.colorSpace = SRGBColorSpace;
    t.anisotropy = 8;
    const size = 2 * p.r / p.size;
    t.repeat.set(size, size);
    t.offset.set((p.cx - p.r) / p.size, 1 - (p.cy + p.r) / p.size);
    return t;
  });

  const R = 2.5;
  const rig = new Group(), flip = new Group(), spin = new Group();
  const top = new Mesh(new CircleGeometry(R, 128), new MeshBasicMaterial({ map: textures[0] }));
  top.position.z = .04;
  const bodyMat = mat(plates[0].body, .3);
  bodyMat.side = DoubleSide;
  const profile = [[0, -.42], [R * .62, -.42], [R * .68, -.34], [R * .99, -.02], [R * 1.005, .03], [R * .99, .03]]
    .map(([x, y]) => new Vector2(x, y));
  const bodyGeo = new LatheGeometry(profile, 128);
  bodyGeo.rotateX(Math.PI / 2);
  const rim = new Mesh(new RingGeometry(R * .9, R * .995, 128), bodyMat);
  rim.position.z = .05;
  rim.visible = false;
  spin.add(new Mesh(bodyGeo, bodyMat), top, rim);
  flip.add(spin);
  rig.add(flip);
  scene.add(rig);

  /* ---- ingredients, all modelled in code ---- */
  const chili = () => {
    const curve = new CatmullRomCurve3([new Vector3(-.5, .12, 0), new Vector3(-.15, -.05, 0), new Vector3(.2, -.05, .02), new Vector3(.55, .18, 0)]);
    const geo = new TubeGeometry(curve, 40, .13, 16);
    const pos = geo.attributes.position, c = new Vector3();
    for (let i = 0; i <= 40; i++) {
      curve.getPointAt(i / 40, c);
      const k = Math.max(.04, 1 - Math.pow(i / 40, 2.2));
      for (let j = 0; j <= 16; j++) {
        const n = i * 17 + j;
        pos.setXYZ(n, c.x + (pos.getX(n) - c.x) * k, c.y + (pos.getY(n) - c.y) * k, c.z + (pos.getZ(n) - c.z) * k);
      }
    }
    geo.computeVertexNormals();
    const stem = new Mesh(new CylinderGeometry(.04, .09, .22, 10), mat(INDIGO));
    stem.position.set(-.57, .16, 0);
    stem.rotation.z = 1.1;
    const cap = new Mesh(new SphereGeometry(.13, 16, 16), mat(SAFFRON, .25));
    cap.position.set(-.5, .12, 0);
    return new Group().add(new Mesh(geo, mat(SAFFRON, .25)), cap, stem);
  };
  const tomato = () => {
    const g = new Group(), fruit = new Mesh(new SphereGeometry(.27, 32, 24), mat(SAFFRON, .2));
    fruit.scale.y = .9;
    g.add(fruit);
    for (let i = 0; i < 5; i++) {
      const leaf = new Mesh(new ConeGeometry(.04, .2, 6), mat(INDIGO));
      const a = i / 5 * Math.PI * 2;
      leaf.position.set(Math.cos(a) * .08, .25, Math.sin(a) * .08);
      leaf.rotation.set(Math.sin(a) * 1.35, 0, -Math.cos(a) * 1.35);
      g.add(leaf);
    }
    return g;
  };
  const basil = () => {
    const s = new Shape();
    s.moveTo(0, -.5);
    s.bezierCurveTo(.42, -.3, .4, .2, 0, .55);
    s.bezierCurveTo(-.4, .2, -.42, -.3, 0, -.5);
    const geo = new ExtrudeGeometry(s, { depth: .015, bevelEnabled: false, curveSegments: 24 });
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) pos.setZ(i, pos.getZ(i) + Math.pow(pos.getX(i), 2) * .9 + Math.pow(pos.getY(i), 2) * .25);
    geo.computeVertexNormals();
    const m = mat(INDIGO, .55);
    m.side = DoubleSide;
    const vein = new Mesh(new TubeGeometry(new CatmullRomCurve3([new Vector3(0, -.62, .1), new Vector3(0, 0, .02), new Vector3(0, .5, .08)]), 20, .012, 6), mat(CREAM));
    return new Group().add(new Mesh(geo, m), vein);
  };
  const lemonFace = (() => {
    const c = document.createElement("canvas"), x = c.getContext("2d");
    c.width = c.height = 256;
    const disc = (r, fill) => { x.fillStyle = fill; x.beginPath(); x.arc(128, 128, r, 0, Math.PI * 2); x.fill(); };
    disc(128, "#f5c231"); disc(114, "#fff3cf");
    for (let i = 0; i < 9; i++) {
      x.fillStyle = "#f5c231"; x.beginPath(); x.moveTo(128, 128);
      x.arc(128, 128, 104, i / 9 * Math.PI * 2 + .05, (i + 1) / 9 * Math.PI * 2 - .05); x.fill();
    }
    disc(12, "#fff3cf");
    const t = new CanvasTexture(c);
    t.colorSpace = SRGBColorSpace;
    return t;
  })();
  const lemon = () => {
    const face = new MeshStandardMaterial({ map: lemonFace, roughness: .35 });
    const m = new Mesh(new CylinderGeometry(.34, .34, .07, 40), [mat(SAFFRON), face, face]);
    m.rotation.x = 1.2;
    return new Group().add(m);
  };
  const onion = () => new Group().add(new Mesh(new TorusGeometry(.24, .035, 10, 48), mat(CREAM, .3)));
  const pea = () => new Group().add(new Mesh(new SphereGeometry(.1, 20, 16), mat(INDIGO, .3)));
  const crouton = () => new Group().add(new Mesh(new BoxGeometry(.24, .22, .22), mat(GOLD, .9)));

  let seed = 7;
  const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const kinds = [[chili, 5], [tomato, 5], [basil, 8], [lemon, 4], [onion, 4], [pea, 8], [crouton, 5]];
  const all = kinds.flatMap(([make, n]) => Array(n).fill(make));
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [all[i], all[j]] = [all[j], all[i]];
  }
  const items = all.map((make, i) => {
    const o = make();
    o.userData = {
      a: i / all.length * Math.PI * 2 + rand() * .3, d: R * (1.14 + rand() * .55), z: -1.4 + rand() * 2.6,
      s: .65 + rand() * .55, speed: .03 + rand() * .06, phase: rand() * 9
    };
    o.rotation.set(rand() * 6, rand() * 6, rand() * 6);
    rig.add(o);
    return o;
  });

  const dust = new BufferGeometry();
  const pts = new Float32Array(600);
  for (let i = 0; i < 600; i += 3) pts.set([(rand() - .5) * 22, (rand() - .5) * 13, -3 + rand() * 4], i);
  dust.setAttribute("position", new BufferAttribute(pts, 3));
  const specks = new Points(dust, new PointsMaterial({ color: SAFFRON, size: .035, transparent: true, opacity: .75 }));
  scene.add(specks);

  /* ---- layout, input, loop ---- */
  let baseX = 0, baseY = 0, baseS = 1;
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const vh = 2 * Math.tan(camera.fov * Math.PI / 360) * camera.position.z, vw = vh * camera.aspect;
    if (w >= 900) {
      baseX = vw * .22;
      baseY = -.1;
      baseS = Math.min(1, vw * .5 / (R * 2.6));
    } else {
      baseX = 0;
      baseY = vh * .19;
      baseS = Math.min(vw / (R * 2.6), vh * .46 / (R * 2.3));
    }
    draw(performance.now());
  }

  const pointer = new Vector2(), eased = new Vector2();
  addEventListener("pointermove", e => pointer.set(e.clientX / innerWidth - .5, e.clientY / innerHeight - .5), { passive: true });

  const dots = [...home.querySelectorAll(".dots button")];
  dots.forEach((dot, i) => dot.addEventListener("click", () => {
    const y = home.offsetTop + i * canvas.clientHeight;
    window.lenis ? window.lenis.scrollTo(y) : window.scrollTo({ top: y, behavior: reduced ? "auto" : "smooth" });
  }));

  let drag = null, velocity = 0, twist = 0, toss = 0;
  home.addEventListener("pointerdown", e => {
    if (reduced || e.button || e.target.closest("a, button")) return;
    drag = { x: e.clientX, y: e.clientY, last: e.clientX, moved: 0 };
    home.classList.add("grabbing");
  });
  addEventListener("pointermove", e => {
    if (!drag) return;
    velocity = (e.clientX - drag.last) * .009;
    twist += velocity;
    drag.last = e.clientX;
    drag.moved = Math.max(drag.moved, Math.hypot(e.clientX - drag.x, e.clientY - drag.y));
  }, { passive: true });
  const release = e => {
    if (!drag) return;
    if (e.type === "pointerup" && drag.moved < 8) toss = 1;
    drag = null;
    home.classList.remove("grabbing");
  };
  addEventListener("pointerup", release);
  addEventListener("pointercancel", release);

  const smooth = x => x * x * (3 - 2 * x);
  const clamp01 = x => Math.min(1, Math.max(0, x));
  const born = performance.now();
  let progress = 0, current = 0;
  function draw(now) {
    const t = reduced ? 0 : now / 1000;
    const rect = home.getBoundingClientRect();
    const span = rect.height - canvas.clientHeight;
    const target = span > 0 ? clamp01(-rect.top / span) * (plates.length - 1) : 0;
    progress += (target - progress) * (reduced ? 1 : .09);
    eased.lerp(pointer, .05);

    const shown = Math.round(progress);
    dots.forEach((d, i) => d.toggleAttribute("aria-current", i === shown));

    const k = Math.min(Math.floor(progress), plates.length - 2);
    const f = smooth(clamp01((progress - k - .2) / .6));
    const next = f < .5 ? k : k + 1;
    if (next !== current) {
      current = next;
      top.material.map = textures[current];
      bodyMat.color.set(plates[current].body);
      rim.visible = !!plates[current].rim;
    }
    if (!drag) {
      // coast after a fling, then settle so the food sits upright again
      twist += velocity;
      velocity *= .95;
      if (Math.abs(velocity) < .02) twist += (Math.round(twist / (Math.PI * 2)) * Math.PI * 2 - twist) * .04;
    } else velocity *= .8;
    toss *= .955;
    const swap = Math.sin(f * Math.PI);
    const burst = swap + Math.sin(toss * Math.PI) * .7;
    const intro = reduced ? 1 : smooth(clamp01((now - born) / 1500));

    flip.rotation.y = reduced ? 0 : f * Math.PI * 2;
    spin.rotation.z = -progress * Math.PI * 2 - (1 - intro) * 2.5 - t * .03 - twist;
    rig.rotation.set(-.42 + eased.y * .25, eased.x * .35, 0);
    rig.position.set(baseX, baseY + Math.sin(t * .8) * .06, 0);
    rig.scale.setScalar(baseS * (.6 + .4 * intro) * (1 - swap * .12 + Math.sin(toss * Math.PI) * .05));

    for (const o of items) {
      const u = o.userData;
      const a = u.a + t * u.speed + progress * .9 - twist * .5;
      const d = u.d * (1 + burst * .55 + (1 - intro) * 1.5);
      o.position.set(Math.cos(a) * d, Math.sin(a) * d * .93 + Math.sin(t + u.phase) * .1, u.z * (1 + burst));
      o.scale.setScalar(u.s);
      if (!reduced) {
        o.rotation.x += .002 + burst * .03;
        o.rotation.y += .003 + burst * .02;
      }
    }
    specks.rotation.z = t * .01;
    specks.position.y = progress * .5;
    renderer.render(scene, camera);
  }

  let visible = true;
  new IntersectionObserver(([e]) => visible = e.isIntersecting).observe(home);
  addEventListener("resize", resize);
  resize();
  requestAnimationFrame(function loop(now) {
    if (visible && !document.hidden) draw(now);
    requestAnimationFrame(loop);
  });
}
