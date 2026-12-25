/* 轻量页面特效：像素花瓣/星光飘落 + 点击星屑迸发（零依赖，后台标签页自动休眠） */
(function () {
  if (window.RustyFx) return;
  var reduceMotion = false;
  try { reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}

  var enabled = !reduceMotion;
  try { if (localStorage.getItem('rusty_fx_off') === '1') enabled = false; } catch (e) {}

  var canvas = null, ctx = null, rafId = null;
  var petals = [], sparks = [];
  var colors = ['#f5a3d8', '#c4b0ff', '#ffe66d', '#ffffff'];

  function makePetals() {
    petals = [];
    var count = window.innerWidth < 600 ? 16 : 28;
    for (var i = 0; i < count; i++) {
      petals.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        s: 2 + Math.floor(Math.random() * 2) * 1.5,
        vy: 0.22 + Math.random() * 0.42,
        sway: Math.random() * 6.28,
        sv: 0.008 + Math.random() * 0.015,
        c: colors[i % colors.length],
        a: 0.3 + Math.random() * 0.35
      });
    }
  }

  function ensureCanvas() {
    if (canvas) return;
    canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText = 'position:fixed;left:0;top:0;pointer-events:none;z-index:2147483597;';
    document.body.appendChild(canvas);
    ctx = canvas.getContext('2d');
    resize();
    window.addEventListener('resize', resize);
    makePetals();
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden && enabled) kick();
    });
    document.addEventListener('pointerdown', function (e) {
      if (!enabled || document.hidden) return;
      spawnBurst(e.clientX, e.clientY);
      kick();
    }, { passive: true });
  }

  function resize() {
    if (!canvas) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function spawnBurst(x, y) {
    for (var i = 0; i < 7; i++) {
      var ang = (Math.PI * 2 * i) / 7 + Math.random() * 0.4;
      var spd = 1.6 + Math.random() * 2.2;
      sparks.push({ x: x, y: y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, life: 24, c: colors[i % 3] });
    }
  }

  function loop() {
    if (!enabled || document.hidden) { rafId = null; return; }
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    var i, p;
    for (i = 0; i < petals.length; i++) {
      p = petals[i];
      p.y += p.vy;
      p.sway += p.sv;
      p.x += Math.sin(p.sway) * 0.45;
      if (p.y > canvas.height + 8) { p.y = -8; p.x = Math.random() * canvas.width; }
      ctx.globalAlpha = p.a;
      ctx.fillStyle = p.c;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.s, p.s);
    }
    for (i = sparks.length - 1; i >= 0; i--) {
      var s = sparks[i];
      s.x += s.vx; s.y += s.vy; s.vx *= 0.94; s.vy *= 0.94; s.life--;
      if (s.life <= 0) { sparks.splice(i, 1); continue; }
      ctx.globalAlpha = Math.max(0, s.life / 24);
      ctx.fillStyle = s.c;
      ctx.fillRect(Math.round(s.x), Math.round(s.y), 4, 4);
    }
    ctx.globalAlpha = 1;
    rafId = requestAnimationFrame(loop);
  }

  function kick() {
    if (!enabled || rafId || document.hidden) return;
    ensureCanvas();
    rafId = requestAnimationFrame(loop);
  }

  window.RustyFx = {
    toggle: function (on) {
      enabled = !!on && !reduceMotion;
      try { localStorage.setItem('rusty_fx_off', enabled ? '0' : '1'); } catch (e) {}
      if (!enabled) {
        if (rafId) cancelAnimationFrame(rafId);
        rafId = null;
        if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
      } else kick();
    }
  };

  if (enabled) kick();
})();
