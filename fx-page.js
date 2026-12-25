/* 页面特效：像素小花/爱心/星光飘落 + 点击星屑迸发（默认开启，用户手动关闭才关闭） */
(function () {
  if (window.RustyFx) return;

  var enabled = true;
  try { enabled = localStorage.getItem('rusty_fx_off') !== '1'; } catch (e) {}

  var canvas = null, ctx = null, rafId = null;
  var petals = [], sparks = [];
  // 饱和度较高的颜色，在浅紫背景上也清楚可见
  var colors = ['#ff62b8', '#9b72ff', '#ffc21f', '#33d6b8', '#ff8a4c', '#e050a8'];

  // 5x5 像素小爱心
  var HEART = ['.x.x.', 'xxxxx', 'xxxxx', '.xxx.', '..x..'];
  // 5x5 像素十字星
  var STAR = ['..x..', '..x..', 'xxxxx', '..x..', '..x..'];

  function makePetals() {
    petals = [];
    var count = window.innerWidth < 600 ? 22 : 38;
    for (var i = 0; i < count; i++) {
      petals.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        type: i % 3, // 0 爱心, 1 十字星, 2 小方块
        px: 2 + (i % 2), // 每颗像素 2~3 css px（整体约 10~15px 小爱心）
        vy: 0.38 + Math.random() * 0.55,
        sway: Math.random() * 6.28,
        sv: 0.01 + Math.random() * 0.018,
        c: colors[i % colors.length],
        a: 0.78 + Math.random() * 0.22
      });
    }
  }

  function drawShape(x, y, type, pxUnit, color, alpha) {
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    if (type === 2) {
      ctx.fillRect(Math.round(x), Math.round(y), pxUnit * 2, pxUnit * 2);
      return;
    }
    var m = type === 0 ? HEART : STAR;
    var ox = Math.round(x), oy = Math.round(y);
    for (var r = 0; r < m.length; r++) {
      for (var c = 0; c < m[r].length; c++) {
        if (m[r][c] === 'x') ctx.fillRect(ox + c * pxUnit, oy + r * pxUnit, pxUnit, pxUnit);
      }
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
    for (var i = 0; i < 12; i++) {
      var ang = (Math.PI * 2 * i) / 12 + Math.random() * 0.3;
      var spd = 2.2 + Math.random() * 3.2;
      sparks.push({ x: x - 5, y: y - 5, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, life: 34, c: colors[i % colors.length] });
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
      p.x += Math.sin(p.sway) * 0.6;
      if (p.y > canvas.height + 16) { p.y = -16; p.x = Math.random() * canvas.width; }
      drawShape(p.x, p.y, p.type, p.px, p.c, p.a);
    }
    for (i = sparks.length - 1; i >= 0; i--) {
      var s = sparks[i];
      s.x += s.vx; s.y += s.vy; s.vx *= 0.94; s.vy *= 0.94; s.life--;
      if (s.life <= 0) { sparks.splice(i, 1); continue; }
      drawShape(s.x, s.y, 1, 2, s.c, Math.min(1, s.life / 20));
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
      enabled = !!on;
      try { localStorage.setItem('rusty_fx_off', enabled ? '0' : '1'); } catch (e) {}
      if (!enabled) {
        if (rafId) cancelAnimationFrame(rafId);
        rafId = null;
        if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
      } else kick();
      return enabled;
    },
    isOn: function () { return enabled; }
  };

  if (enabled) kick();
})();
