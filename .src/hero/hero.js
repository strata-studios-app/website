/* Strata home hero. One loop of 14.67 s at 90 BPM (a beat is 0.667 s). Every frame is a pure function of
   the clock, so the site and the recordings show the same thing. No libraries. */
(function () {
  'use strict';
  var stage = document.querySelector('[data-hero]');
  if (!stage) return;
  var data;
  try { data = JSON.parse(document.getElementById('hero-data').textContent); } catch (e) { return; }

  var B = 2 / 3, T = 22 * B;                     // 14.667 s
  var CW = 1170, CH = 2532, FX = 0.5, FY = 0.45;  // capture size and where the camera's subject sits
  var SLOTS = { s1: [1 * B, 4 * B], s2: [4 * B, 6 * B], s3: [6 * B, 8 * B], s4: [8 * B, 10 * B],
                s5: [10 * B, 12 * B], s6: [12 * B, 14 * B] };

  // Easing: the house curve for arrivals, its mirror for exits, a soft S for camera moves.
  function bez(x1, y1, x2, y2) {
    return function (x) {
      if (x <= 0) return 0; if (x >= 1) return 1;
      var t = x, i, cx, dx;
      for (i = 0; i < 8; i++) {
        cx = 3 * x1 * t * (1 - t) * (1 - t) + 3 * x2 * t * t * (1 - t) + t * t * t - x;
        dx = 3 * x1 * (1 - t) * (1 - 3 * t) + 3 * x2 * t * (2 - 3 * t) + 3 * t * t;
        if (Math.abs(cx) < 1e-5 || dx === 0) break;
        t -= cx / dx;
      }
      return 3 * y1 * t * (1 - t) * (1 - t) + 3 * y2 * t * t * (1 - t) + t * t * t;
    };
  }
  var OUT = bez(0.2, 0.9, 0.3, 1), IN = bez(0.7, 0, 0.8, 0.1), IO = bez(0.5, 0, 0.2, 1);
  function prog(t, a, d) { return d <= 0 ? (t >= a ? 1 : 0) : Math.min(1, Math.max(0, (t - a) / d)); }
  function lerp(a, b, p) { return a + (b - a) * p; }
  function $(s, r) { return (r || stage).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || stage).querySelectorAll(s)); }

  var el = {
    l1: $('#h-l1 .h-t'), l2: $('#h-l2 .h-t'), l3: $('#h-l3 .h-t'),
    phone: $('.h-phone'), view: $('.h-view'), scr: $('.h-scr'), lock: $('.h-lock'), floor: $('.h-floor'), rake: $('.h-floor b'),
    lo: $('.h-climb .lo'), up: $('.h-climb .up'), pt: $('.h-climb .pt'), wm: $('.h-wm .h-t'),
    dot: $('.h-wm .h-dot'), tag: $('.h-tag .h-t'), tagP: $('.h-tag'), wmP: $('.h-wm'), pause: $('.h-pause')
  };
  var slots = data.slots.map(function (s) {
    var root = $('.h-' + s.id);
    return { d: s, root: root, cam: $('.h-cam', root), a: $('.h-a', root), b: $('.h-b', root),
             vid: $('video', root), span: SLOTS[s.id], built: false, acts: [] };
  });

  function measure() {
    // the tagline is set to the wordmark's exact width; its tracking stays 0.42em
    el.tagP.style.fontSize = '';
    var fs = parseFloat(getComputedStyle(el.tagP).fontSize);
    for (var i = 0; i < 12; i++) {
      var tw = el.tagP.scrollWidth - fs * 0.42, ww = el.wmP.scrollWidth;
      if (!tw || !ww) break;
      fs = fs * ww / tw;
      el.tagP.style.fontSize = fs + 'px';
    }
  }

  function picOf(slot, which) { var img = $((which || '.h-a') + ' img', slot.root); return img && (img.currentSrc || img.src); }
  // Everything inside a screen is placed in capture pixels, written as percentages of the screen.
  function box(node, r) {
    node.style.left = (r[0] / CW * 100) + '%'; node.style.top = (r[1] / CH * 100) + '%';
    node.style.width = ((r[2] - r[0]) / CW * 100) + '%'; node.style.height = ((r[3] - r[1]) / CH * 100) + '%';
  }
  function copy(src, r) {
    var i = document.createElement('img'), w = r[2] - r[0], h = r[3] - r[1];
    i.alt = ''; i.src = src; i.decoding = 'async';
    i.style.left = (-r[0] / w * 100) + '%'; i.style.top = (-r[1] / h * 100) + '%';
    i.style.width = (CW / w * 100) + '%'; i.style.height = (CH / h * 100) + '%';
    return i;
  }
  function makeLift(slot, r, hole) {
    var src = picOf(slot), L = document.createElement('div'), h = document.createElement('div'), u = document.createElement('div');
    L.className = 'h-lift'; h.className = 'h-hole'; u.className = 'h-up';
    h.style.background = hole; box(L, r); u.appendChild(copy(src, r));
    L.appendChild(h); L.appendChild(u); slot.cam.appendChild(L);
    return { box: L, up: u, h: r[3] - r[1] };
  }
  function build(slot) {
    if (slot.built || slot.d.kind !== 'still') { slot.built = true; return; }
    slot.built = true;
    (slot.d.acts || []).forEach(function (a) {
      var o = { a: a };
      if (a.type === 'press') o.lift = makeLift(slot, a.rect, a.hole);
      if (a.type === 'tick') {
        var p = document.createElement('div'); p.className = 'h-patch';
        box(p, [a.to[0], a.to[1], a.to[0] + a.from[2] - a.from[0], a.to[1] + a.from[3] - a.from[1]]);
        if (a.img) {
          var bi = document.createElement('img'); bi.alt = ''; bi.decoding = 'async';
          bi.sizes = '(min-width: 960px) 520px, 70vw';
          bi.srcset = '/img/hero/' + a.img + '-585.webp 585w, /img/hero/' + a.img + '-1170.webp 1170w';
          bi.src = '/img/hero/' + a.img + '-585.webp';
          bi.style.left = '0'; bi.style.top = '0'; bi.style.width = '100%'; bi.style.height = '100%';
          p.appendChild(bi);
        } else p.appendChild(copy(picOf(slot), a.from));
        slot.cam.appendChild(p);
        o.patch = p; o.lift = makeLift(slot, a.lift, a.hole);
      }
      if (a.type === 'draw') {
        o.covers = a.rows.map(function (r) {
          var c = document.createElement('div'); c.className = 'h-cover'; c.style.background = a.color; box(c, r);
          slot.cam.appendChild(c); return c;
        });
        o.lifts = (a.lifts || []).map(function (r) { return makeLift(slot, r, a.hole); });
      }
      slot.acts.push(o);
    });
  }

  function camAt(keys, r) {
    var i, a = keys[0], b = keys[keys.length - 1];
    if (r <= a[0]) return a;
    if (r >= b[0]) return b;
    for (i = 1; i < keys.length; i++) if (r <= keys[i][0]) { a = keys[i - 1]; b = keys[i]; break; }
    var p = IO((r - a[0]) / (b[0] - a[0]));
    return [r, lerp(a[1], b[1], p), lerp(a[2], b[2], p), lerp(a[3], b[3], p)];
  }
  // The camera moves the whole phone: it scales toward a point of the screen and draws it toward the
  // middle of the view, so the real screen stays whole and the type never moves.
  var cam = { s: 1, x: CW / 2, y: CH / 2 };
  function setCam(slot, r) { var c = camAt(slot.d.cam, r); cam = { s: c[1], x: c[2], y: c[3] }; }
  function phoneCam() {
    var ph = el.phone, vw = el.view.clientWidth, vh = el.view.clientHeight, W = ph.offsetWidth;
    var bez = W * 0.024, sw = W - 2 * bez, sh = sw * CH / CW;
    var px = bez + cam.x / CW * sw, py = bez + cam.y / CH * sh;
    var vx = ph.offsetLeft + px, vy = ph.offsetTop + py;
    var pull = Math.min(1, Math.max(0, (cam.s - 1) * 2.2));
    var dx = (vw * FX - vx) * pull, dy = (vh * FY - vy) * pull;
    ph.style.transformOrigin = px + 'px ' + py + 'px';
    return 'translate(' + dx + 'px,' + dy + 'px) ';
  }
  function liftAt(L, r, at, dy, hold) {
    // rises dy px over 0.2 s, holds, settles by at + hold; hidden (no seam) when resting
    var up = prog(r, at, 0.2), down = prog(r, at + hold - 0.35, 0.35);
    var y = -dy * (OUT(up) - IO(down));
    var on = r >= at && r < at + hold;
    L.box.style.display = on ? 'block' : 'none';
    L.up.style.transform = 'translateY(' + (y / L.h * 100) + '%)';
  }
  function acts(slot, r) {
    slot.acts.forEach(function (o) {
      var a = o.a;
      if (a.type === 'press') {
        var on = r >= a.at - 0.02 && r < a.at + 0.4;
        o.lift.box.style.display = on ? 'block' : 'none';
        var s = 1 - 0.045 * (OUT(prog(r, a.at, 0.1)) - IO(prog(r, a.at + 0.1, 0.26)));
        o.lift.up.style.transform = 'scale(' + s + ')';
        o.lift.up.style.boxShadow = 'none';
      }
      if (a.type === 'tick') {
        o.patch.style.display = r < a.at ? 'block' : 'none';
        liftAt(o.lift, r, a.at, a.dy, 0.62);
      }
      if (a.type === 'draw') {
        o.covers.forEach(function (c, i) {
          var p = OUT(prog(r, a.at + i * a.step, a.dur));
          c.style.transform = 'scaleX(' + (1 - p) + ')';
          c.style.display = p >= 1 ? 'none' : 'block';
          if (o.lifts[i]) liftAt(o.lifts[i], r, a.at + i * a.step + a.dur * 0.8, a.dy, 0.6);
        });
      }
    });
    if (slot.b) {
      var f = (slot.d.acts || []).filter(function (a) { return a.type === 'fill'; })[0];
      slot.b.style.opacity = f ? IO(prog(r, f.at, f.dur)) : 0;
    }
  }

  function rise(node, p, from) { node.style.transform = 'translateY(' + (from * (1 - p)) + '%)'; }
  function line(node, t, tin, tout, durIn) {
    // rises up through its baseline, lands sharp, leaves upward
    var pin = tin === null ? 1 : OUT(prog(t, tin, durIn || 1 / 3));
    if (tin !== null && t < tin) pin = 0;
    var pout = IN(prog(t, tout, 1 / 3));
    var y = 108 * (1 - pin) - 108 * pout;
    // stays in the reading order: a line off its beat is only moved out of its mask, never hidden
    node.style.transform = 'translateY(' + y + '%)';
  }

  var vidWant = null;
  function frame(t, render) {
    t = ((t % T) + T) % T;
    // Type. Line 1 lands on the downbeat that starts the loop, so the loop is seamless.
    var l1in = t >= 14.3333 ? 14.3333 : null;
    line(el.l1, t, l1in, t >= 14.3333 ? 99 : 4.0);
    line(el.l2, t, 1.6667, 4.05);
    line(el.l3, t, 5.0, 9.3333);

    // Screens: one slot on at a time, hard cuts on the beat
    var active = null;
    slots.forEach(function (s) {
      var on = (t >= s.span[0] && t < s.span[1]) || (s.d.id === 's1' && t < s.span[0]) || (s.d.id === 's6' && t >= s.span[1]);
      s.root.classList.toggle('on', on);
      if (on) { active = s; build(s); var r = t - s.span[0]; setCam(s, r); acts(s, r); }
    });
    if (active && active.vid) vidWant = { s: active, r: Math.max(0, t - active.span[0]) }; else vidWant = null;

    // Phone: rises with a forward tilt, orbits into some beats, leaves before the lockup
    var pin = OUT(prog(t, 0.6667, 0.6667)), pout = IN(prog(t, 9.3333, 1 / 3));
    var rx = 16 * (1 - pin), ry = 0, ty = 70 * (1 - pin) + 18 * pout;
    var o4 = OUT(prog(t, SLOTS.s4[0], 0.6)), o5 = OUT(prog(t, SLOTS.s5[0], 0.5)), o6 = OUT(prog(t, SLOTS.s6[0], 0.5));
    if (t >= SLOTS.s4[0] && t < SLOTS.s5[0]) ry = -12 * (1 - o4);
    if (t >= SLOTS.s5[0] && t < SLOTS.s6[0]) rx = 8 * (1 - o5);
    if (t >= SLOTS.s6[0] && t < 9.3333) ry = 10 * (1 - o6);
    var camT = phoneCam();
    el.phone.style.transform = 'perspective(1800px) ' + camT + 'translateY(' + ty + '%) rotateX(' + rx + 'deg) rotateY(' + ry + 'deg) scale(' + cam.s + ')';
    el.phone.style.opacity = t < 0.6667 ? 0 : Math.min(pin * 1.6, 1) * (1 - pout);

    // Lockup: the Climb rises, strata. rises, the Volt period pops, the tagline lands and its tracking settles
    var lk = t >= 9.5;
    el.floor.style.visibility = lk ? 'visible' : 'hidden';
    var fade = 1 - IN(prog(t, 13.4333, 0.9));
    el.lock.style.opacity = lk ? fade : 0; el.floor.style.opacity = OUT(prog(t, 9.5, 0.5)) * fade;
    // one soft light rakes across the strata floor while the lockup holds (the type itself stays still)
    el.rake.style.transform = 'translateX(' + lerp(-110, 190, IO(prog(t, 9.8, 4.4))) + '%)';
    var cl = OUT(prog(t, 9.5, 0.6)), cu = OUT(prog(t, 9.62, 0.55));
    el.lo.style.transform = 'translateY(' + 30 * (1 - cl) + 'px)'; el.lo.style.opacity = Math.min(1, cl * 1.5);
    el.up.style.transform = 'translateY(' + 26 * (1 - cu) + 'px)'; el.up.style.opacity = Math.min(1, cu * 1.5);
    var pd = prog(t, 9.85, 0.42), py = pd < 0.7 ? -22 * (1 - OUT(pd / 0.7)) + 3 * OUT(pd / 0.7) : 3 * (1 - IO((pd - 0.7) / 0.3));
    el.pt.style.transform = 'translateY(' + (pd <= 0 ? -22 : py) + 'px)'; el.pt.style.opacity = pd > 0 ? 1 : 0;
    rise(el.wm, OUT(prog(t, 10.0, 0.4)), 110);
    var dp = prog(t, 10.4, 0.35), ds = dp < 0.55 ? 1.32 * OUT(dp / 0.55) : 1.32 - 0.32 * IO((dp - 0.55) / 0.45);
    el.dot.style.transform = 'scale(' + (dp <= 0 ? 0 : ds) + ')';
    rise(el.tag, OUT(prog(t, 10.75, 0.35)), 115);
    el.tag.style.letterSpacing = (0.42 + 0.16 * (1 - OUT(prog(t, 10.75, 0.58)))) + 'em';
  }

  function syncVideo(render) {
    slots.forEach(function (s) {
      if (!s.vid) return;
      var want = vidWant && vidWant.s === s;
      if (render) return;
      if (!want) { if (!s.vid.paused) s.vid.pause(); return; }
      var r = vidWant.r, dur = s.vid.duration || 0;
      if (s.vid.readyState < 2) return;
      if (s.vid.paused) {
        try { s.vid.currentTime = Math.min(r, Math.max(0, dur - 0.04)); } catch (e) {}
        var p = s.vid.play(); if (p && p.catch) p.catch(function () {});
      } else if (Math.abs(s.vid.currentTime - r) > 0.25 && r < dur) {
        s.vid.currentTime = r;
      }
    });
  }

  // Assets: the first frame is type on Ink, so pictures load after it and before the phone appears.
  function promote() {
    $$('source[data-srcset]').forEach(function (n) { n.srcset = n.getAttribute('data-srcset'); n.removeAttribute('data-srcset'); });
    $$('img[data-srcset]').forEach(function (n) { n.srcset = n.getAttribute('data-srcset'); n.removeAttribute('data-srcset'); });
    $$('img[data-src]').forEach(function (n) { n.src = n.getAttribute('data-src'); n.removeAttribute('data-src'); });
    $$('video').forEach(function (v) {
      $$('source[data-src]', v).forEach(function (n) { n.src = n.getAttribute('data-src'); n.removeAttribute('data-src'); });
      v.preload = 'auto'; v.load();
    });
  }
  function ready(timeout) {
    var waits = $$('.h-cam img').map(function (i) { return i.decode ? i.decode().catch(function () {}) : Promise.resolve(); });
    if (document.fonts && document.fonts.load) {
      waits.push(document.fonts.load('900 40px Archivo')); waits.push(document.fonts.load('600 20px Archivo'));
    }
    return Promise.race([Promise.all(waits), new Promise(function (r) { setTimeout(r, timeout); })]);
  }

  // Live clock: pauses off screen, in a hidden tab, and with the pause button.
  var rec = /(^|[#&])rec\b/.test(location.hash);
  var reduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  var clock = 0, last = null, raf = 0, visible = true, userPaused = false, started = false, isStill = false;
  function tick(now) {
    raf = 0;
    if (last !== null) clock += (now - last) / 1000;
    last = now;
    frame(clock); syncVideo(false);
    if (running()) raf = requestAnimationFrame(tick);
  }
  function running() { return started && visible && !userPaused && !document.hidden && !reduce.matches; }
  function kick() {
    if (running()) { if (!raf) { last = null; raf = requestAnimationFrame(tick); } }
    else { if (raf) cancelAnimationFrame(raf); raf = 0; last = null; syncVideo(false); slots.forEach(function (s) { if (s.vid && !s.vid.paused) s.vid.pause(); }); }
  }
  function still() {
    isStill = true;
    stage.classList.remove('run'); stage.classList.add('still');
    $$('[style]').forEach(function (n) { if (!n.closest('.h-lift') && !n.closest('.h-patch') && !n.classList.contains('h-cover')) n.removeAttribute('style'); });
    $$('.h-lift,.h-patch,.h-cover').forEach(function (n) { n.style.display = 'none'; });
    slots.forEach(function (s) { s.root.classList.remove('on'); });
    kick();
  }
  function start() {
    if (reduce.matches) { still(); return; }
    isStill = false;
    stage.classList.remove('still'); stage.classList.add('run');
    measure(); frame(clock);
    started = true; kick();
  }

  if (rec) {
    document.documentElement.classList.add('h-rec');
    if (window.innerHeight > window.innerWidth) document.documentElement.classList.add('h-tall');
    stage.classList.add('run');
    promote();
    window.__hero = {
      T: T,
      ready: function () { return ready(15000).then(function () { measure(); frame(0); }); },
      render: function (t) {
        frame(t);
        var w = vidWant;
        slots.forEach(function (s) { if (s.vid && !(w && w.s === s)) s.vid.pause(); });
        if (!w) return Promise.resolve();
        var v = w.s.vid, target = Math.min(w.r, Math.max(0, (v.duration || 1) - 0.02));
        return new Promise(function (res) {
          if (Math.abs(v.currentTime - target) < 0.001 && v.readyState >= 2) return res();
          var done = function () { v.removeEventListener('seeked', done); res(); };
          v.addEventListener('seeked', done); v.currentTime = target;
          setTimeout(done, 3000);
        });
      }
    };
    return;
  }

  stage.classList.add('run');
  frame(0);                          // first paint: line one on Ink
  if (reduce.addEventListener) reduce.addEventListener('change', function () { reduce.matches ? still() : start(); });
  el.pause.addEventListener('click', function () {
    userPaused = !userPaused;
    stage.classList.toggle('paused', userPaused);
    el.pause.setAttribute('aria-label', userPaused ? 'Play' : 'Pause');
    kick();
  });
  document.addEventListener('visibilitychange', kick);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; kick(); }, { threshold: 0.15 }).observe(stage);
  }
  if ('ResizeObserver' in window) new ResizeObserver(function () { if (isStill) return; measure(); if (!running()) frame(clock); }).observe(stage);
  if (reduce.matches) { still(); return; }
  var go = function () { promote(); ready(6000).then(start); };
  if (document.readyState === 'complete') go(); else window.addEventListener('load', go);
})();
