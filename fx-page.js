/* 页面特效：慢速像素小爱心/星光飘落 + 鼠标靠近散开互动 + 点击星屑迸发（每次打开网页默认开启，可手动临时关闭） */
(function () {
  if (window.RustyFx) return;

  var enabled = true;
  try { localStorage.removeItem('rusty_fx_off'); } catch (e) {}

  var canvas = null, ctx = null, rafId = null;
  var petals = [], sparks = [];
  // 鼠标位置与排斥参数
  var mouseX = -9999, mouseY = -9999, mouseActive = false, mouseTouch = false;
  var RADIUS = 115; // 鼠标周围散开的影响半径（px）
  // 饱和度较高的颜色，在浅紫背景上也清楚可见
  var colors = ['#ff62b8', '#9b72ff', '#ffc21f', '#33d6b8', '#ff8a4c', '#e050a8'];

  // 5x5 像素小爱心
  var HEART = ['.x.x.', 'xxxxx', 'xxxxx', '.xxx.', '..x..'];
  // 5x5 像素十字星
  var STAR = ['..x..', '..x..', 'xxxxx', '..x..', '..x..'];

  function makePetals() {
    petals = [];
    var count = window.innerWidth < 600 ? 24 : 42;
    for (var i = 0; i < count; i++) {
      var baseVy = 0.12 + Math.random() * 0.14; // 慢速飘落（0.12~0.26 px/帧，约每秒 7~15px）
      petals.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        vx: 0,
        vy: baseVy,
        baseVy: baseVy,
        type: i % 3, // 0 爱心, 1 十字星, 2 小方块
        px: 2 + (i % 2), // 每颗像素 2~3 css px（整体约 10~15px 小爱心）
        sway: Math.random() * 6.28,
        sv: 0.012 + Math.random() * 0.02,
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

    window.addEventListener('pointermove', function (e) {
      mouseX = e.clientX; mouseY = e.clientY;
      mouseTouch = (e.pointerType === 'touch');
      mouseActive = true;
    }, { passive: true });
    document.addEventListener('mouseleave', function () { mouseActive = false; });
    window.addEventListener('blur', function () { mouseActive = false; });
    window.addEventListener('pointerup', function (e) { if (mouseTouch) mouseActive = false; }, { passive: true });
    window.addEventListener('pointercancel', function () { if (mouseTouch) mouseActive = false; }, { passive: true });

    document.addEventListener('visibilitychange', function () {
      if (!document.hidden && enabled) kick();
    });
    document.addEventListener('pointerdown', function (e) {
      if (!enabled || document.hidden) return;
      mouseX = e.clientX; mouseY = e.clientY;
      spawnBurst(e.clientX, e.clientY);
      shovePetals(e.clientX, e.clientY, 165, 5.2); // 点击时把周围的花瓣也震开
      kick();
    }, { passive: true });
  }

  function resize() {
    if (!canvas) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function shovePetals(cx, cy, radius, power) {
    for (var i = 0; i < petals.length; i++) {
      var p = petals[i];
      var dx = p.x + 6 - cx, dy = p.y + 6 - cy;
      var d2 = dx * dx + dy * dy;
      if (d2 < radius * radius) {
        var d = Math.sqrt(d2) || 1;
        var f = (1 - d / radius) * power + 0.8;
        p.vx += (dx / d) * f;
        p.vy += (dy / d) * f;
      }
    }
  }

  function spawnBurst(x, y) {
    for (var i = 0; i < 12; i++) {
      var ang = (Math.PI * 2 * i) / 12 + Math.random() * 0.3;
      var spd = 2.0 + Math.random() * 2.8;
      sparks.push({ x: x - 5, y: y - 5, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, life: 34, c: colors[i % colors.length] });
    }
  }

  var lastLoopTs = 0;

  function loop(ts) {
    if (!enabled || document.hidden) { rafId = null; lastLoopTs = 0; return; }
    var nowMs = (typeof ts === 'number') ? ts : performance.now();
    if (!lastLoopTs) lastLoopTs = nowMs - 16.667;
    var dt = nowMs - lastLoopTs;
    lastLoopTs = nowMs;
    if (dt < 1) dt = 1;
    if (dt > 80) dt = 80;
    var k = dt / 16.667; // 归一化到 60fps 步长，高刷屏不会加速飘落

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    var i, p;
    var r2 = RADIUS * RADIUS;
    for (i = 0; i < petals.length; i++) {
      p = petals[i];
      // 鼠标靠近散开：越靠近鼠标中心推力越大
      if (mouseActive) {
        var dx = p.x + 6 - mouseX, dy = p.y + 6 - mouseY;
        var d2 = dx * dx + dy * dy;
        if (d2 < r2) {
          var d = Math.sqrt(d2) || 1;
          var force = 1 - d / RADIUS;
          p.vx += (dx / d) * force * 2.4 * k;
          p.vy += (dy / d) * force * 2.4 * k;
        }
      }
      // 阻尼 + 缓慢恢复基础下落速度（不会一直被吹飞回不来）
      var damp = Math.pow(0.9, k);
      p.vx *= damp;
      p.vy += (p.baseVy - p.vy) * Math.min(1, 0.045 * k);
      if (p.vx > 9) p.vx = 9; else if (p.vx < -9) p.vx = -9;
      if (p.vy > 9) p.vy = 9; else if (p.vy < -9) p.vy = -9;

      p.sway += p.sv * k;
      p.x += (p.vx + Math.sin(p.sway) * 0.32) * k;
      p.y += p.vy * k;

      if (p.y > canvas.height + 18) { p.y = -18; p.x = Math.random() * canvas.width; p.vy = p.baseVy; }
      if (p.y < -40) { p.y = -18; p.vy = p.baseVy; }
      if (p.x < -24) p.x = canvas.width + 20;
      else if (p.x > canvas.width + 24) p.x = -20;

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
