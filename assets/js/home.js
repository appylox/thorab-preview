(function () {
  var d = document, reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  d.documentElement.classList.add('js');
  var head = d.querySelector('.site-head'), btn = d.querySelector('.menu-btn'), nav = d.getElementById('nav');
  btn.addEventListener('click', function () {
    var o = nav.classList.toggle('open');
    btn.setAttribute('aria-expanded', o);
  });
  nav.addEventListener('click', function (e) {
    if (e.target.tagName === 'A') { nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }
  });
  function onScroll() { head.classList.toggle('scrolled', window.scrollY > 8); }
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  var y = d.getElementById('year'); if (y) y.textContent = new Date().getFullYear();

  /* scroll reveal */
  var rv = d.querySelectorAll('.rv');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: .15 });
    rv.forEach(function (el) { io.observe(el); });
  } else rv.forEach(function (el) { el.classList.add('in'); });

  /* 3D tilt cards */
  if (!reduce) d.querySelectorAll('.tilt').forEach(function (el) {
    el.addEventListener('pointermove', function (e) {
      var b = el.getBoundingClientRect(), x = (e.clientX - b.left) / b.width - .5, k = (e.clientY - b.top) / b.height - .5;
      el.style.transform = 'rotateY(' + x * 14 + 'deg) rotateX(' + -k * 14 + 'deg)';
    });
    el.addEventListener('pointerleave', function () { el.style.transform = ''; });
  });

  /* hero slider */
  var sl = d.querySelectorAll('.slide'), si = 0, st;
  function show(n) { sl[si].classList.remove('on'); si = (n + sl.length) % sl.length; sl[si].classList.add('on'); }
  function auto() { clearInterval(st); if (!reduce) st = setInterval(function () { show(si + 1); }, 6000); }
  if (sl.length) {
    d.querySelector('.s-btn.next').addEventListener('click', function () { show(si + 1); auto(); });
    d.querySelector('.s-btn.prev').addEventListener('click', function () { show(si - 1); auto(); });
    auto();
  }

  /* 3D scene: floating capsules, tablets and bubbles */
  var c = d.getElementById('scene');
  if (!c || !window.THREE) return;
  var T = THREE, r;
  try { r = new T.WebGLRenderer({ canvas: c, antialias: true, alpha: true }); } catch (e) { return; }
  r.setPixelRatio(Math.min(devicePixelRatio, 2));
  var s = new T.Scene(), cam = new T.PerspectiveCamera(45, 1, .1,100);
  cam.position.z = 14;
  s.add(new T.AmbientLight(0xffffff, .7));
  var l1 = new T.PointLight(0x6ee7dc, 1.3, 70); l1.position.set(8, 8, 10); s.add(l1);
  var l2 = new T.PointLight(0xffb400, 1.1, 70); l2.position.set(-8, -6, 8); s.add(l2);
  function mat(col) { return new T.MeshPhysicalMaterial({ color: col, roughness: .25, metalness: .1, clearcoat: 1, clearcoatRoughness: .1 }); }
  function capsule(a, b) {
    var g = new T.Group(), R = .5, H = 1.3, ma = mat(a), mb = mat(b);
    var t = new T.Mesh(new T.CylinderGeometry(R, R, H / 2, 24), ma); t.position.y = H / 4;
    var u = new T.Mesh(new T.CylinderGeometry(R, R, H / 2, 24), mb); u.position.y = -H / 4;
    var th = new T.Mesh(new T.SphereGeometry(R, 24, 12, 0, 6.2832, 0, 1.5708), ma); th.position.y = H / 2;
    var bh = new T.Mesh(new T.SphereGeometry(R, 24, 12, 0, 6.2832, 0, 1.5708), mb); bh.position.y = -H / 2; bh.rotation.x = Math.PI;
    g.add(t, u, th, bh); return g;
  }
  var seed = 7; function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  var world = new T.Group(); s.add(world);
  var items = [], cols = [[0x0f9aa2, 0xffffff], [0xf0a500, 0xffffff], [0x0f9aa2, 0xf0a500], [0x35c9a5, 0xffffff]];
  for (var i = 0; i < 18; i++) {
    var m;
    if (i % 3 === 2) m = new T.Mesh(new T.CylinderGeometry(.7, .7, .28, 32), mat(i % 2 ? 0xf4fbfa : 0xffd36b));
    else if (i % 5 === 4) m = new T.Mesh(new T.SphereGeometry(.28 + rnd() * .2, 20, 16), mat(0x6ee7dc));
    else { var cc = cols[i % 4]; m = capsule(cc[0], cc[1]); }
    m.position.set(rnd() * 12 - 3, rnd() * 9 - 4.5, rnd() * 8 - 6);
    m.rotation.set(rnd() * 6, rnd() * 6, rnd() * 6);
    m.userData = { y: m.position.y, f: .4 + rnd() * .6, p: rnd() * 6, sx: (rnd() - .5) * .012, sy: (rnd() - .5) * .016 };
    world.add(m); items.push(m);
  }
  var mx = 0, my = 0;
  addEventListener('pointermove', function (e) { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; });
  function size() {
    var w = c.clientWidth, h = c.clientHeight;
    r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
    world.position.x = w > 860 ? 3 : 0;
  }
  addEventListener('resize', size); size();
  var live = true, t0 = 0;
  function frame(t) {
    items.forEach(function (m) {
      m.rotation.x += m.userData.sx; m.rotation.y += m.userData.sy;
      m.position.y = m.userData.y + Math.sin(t / 1000 * m.userData.f + m.userData.p) * .4;
    });
    cam.position.x += (mx * 2.5 - cam.position.x) * .04;
    cam.position.y += (-my * 1.5 - cam.position.y) * .04;
    cam.lookAt(0, 0, 0);
    r.render(s, cam);
  }
  function loop(t) { if (!live) return; frame(t); requestAnimationFrame(loop); }
  if (reduce) frame(0);
  else {
    new IntersectionObserver(function (e) { var was = live; live = e[0].isIntersecting; if (live && !was) requestAnimationFrame(loop); }).observe(c);
    requestAnimationFrame(loop);
  }
})();
