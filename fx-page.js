/* 页面特效：慢速像素小爱心/星光飘落 + 鼠标靠近散开互动 + 点击星屑迸发（每次打开网页默认开启，可手动临时关闭）
   12/27–12/29 三天生日限定：金色系像素蛋糕/彩纸、顶部生日小横幅、吹蜡烛礼花 */
(function () {
  if (window.RustyFx) return;

  // 生日 + 相识一周年：12 月 27 日至 29 日（?birthday=1 / 0 可手动预览或关闭）
  var BDAY = (function () {
    try {
      var q = new URLSearchParams(window.location.search);
      if (q.has('birthday')) return q.get('birthday') === '1';
    } catch (e) {}
    var d = new Date();
    return d.getMonth() === 11 && d.getDate() >= 27 && d.getDate() <= 29;
  })();

  var enabled = true;
  try { localStorage.removeItem('rusty_fx_off'); } catch (e) {}

  var canvas = null, ctx = null, rafId = null;
  var petals = [], sparks = [];
  // 鼠标位置与排斥参数
  var mouseX = -9999, mouseY = -9999, mouseActive = false, mouseTouch = false;
  var RADIUS = 115; // 鼠标周围散开的影响半径（px）
  // 饱和度较高的颜色，在浅紫背景上也清楚可见
  var colors = ['#ff62b8', '#9b72ff', '#ffc21f', '#33d6b8', '#ff8a4c', '#e050a8'];
  var bdayColors = ['#ffcf4d', '#ff7ab8', '#9d7bff', '#5ce1c6', '#ff9b54', '#ffe98a'];
  var palette = BDAY ? bdayColors : colors;

  // 5x5 像素小爱心
  var HEART = ['.x.x.', 'xxxxx', 'xxxxx', '.xxx.', '..x..'];
  // 5x5 像素十字星
  var STAR = ['..x..', '..x..', 'xxxxx', '..x..', '..x..'];
  // 7x5 像素小蛋糕（上面蜡烛单独画金色）
  var CAKE = ['..x.x..', '..x.x..', '.xxxxx.', 'xxxxxxx', '.xxxxx.'];
  var BDAY_TYPES = [0, 3, 1, 3, 4, 3, 0, 3, 1];

  function installBanner() {
    if (!BDAY || document.getElementById('rustyBirthdayBanner')) return;
    var d = new Date().getDate();
    var msg = d === 27 ? '🎂 12.27 · 生日快乐，Rusty · 相识一周年'
            : d === 28 ? '🎂 12.28 · 生日第二天 · 谢谢你找到我'
            : '🎂 12.29 · 生日第三天 · 往后的日子也一起';
    var st = document.createElement('style');
    st.textContent = [
      '#rustyBirthdayBanner{position:fixed;top:34px;left:50%;transform:translateX(-50%);z-index:2147483596;',
      'display:flex;align-items:center;gap:10px;padding:5px 10px 5px 13px;',
      'background:#fffaff;border:2px solid #9b7bf5;box-shadow:3px 3px 0 rgba(97,74,158,.28);',
      'color:#2d2168;font:700 12px/1.5 "Microsoft YaHei","PingFang SC",sans-serif;white-space:nowrap;',
      'max-width:calc(100vw - 24px);overflow:hidden;text-overflow:ellipsis;user-select:none;}',
      '#rustyBirthdayBanner .rb-close{cursor:pointer;border:0;background:transparent;color:#9b7bf5;',
      'font:700 14px/1 "Courier New",monospace;padding:1px 3px;}',
      'body.rp-minimized #rustyBirthdayBanner{display:none;}',
      '@media(max-width:600px){#rustyBirthdayBanner{top:28px;font-size:11px;padding:4px 8px 4px 10px;}}'
    ].join('\n');
    document.head.appendChild(st);
    var bar = document.createElement('div');
    bar.id = 'rustyBirthdayBanner';
    bar.setAttribute('role', 'status');
    bar.innerHTML = '<span>' + msg + '</span><button type="button" class="rb-close" aria-label="关闭生日横幅">×</button>';
    bar.querySelector('.rb-close').addEventListener('click', function () { bar.style.display = 'none'; });
    (document.body || document.documentElement).appendChild(bar);
  }

  function makePetals() {
    petals = [];
    var count = window.innerWidth < 600 ? (BDAY ? 30 : 24) : (BDAY ? 56 : 42);
    for (var i = 0; i < count; i++) {
      var baseVy = 0.12 + Math.random() * 0.14; // 慢速飘落（0.12~0.26 px/帧，约每秒 7~15px）
      petals.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        vx: 0,
        vy: baseVy,
        baseVy: baseVy,
        type: BDAY ? BDAY_TYPES[i % BDAY_TYPES.length] : (i % 3), // 生日加入彩纸和小蛋糕
        px: 2 + (i % 2), // 每颗像素 2~3 css px
        sway: Math.random() * 6.28,
        sv: 0.012 + Math.random() * 0.02,
        c: palette[i % palette.length],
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
    if (type === 3) { // 彩纸片（细长矩形）
      ctx.fillRect(Math.round(x), Math.round(y), pxUnit * 3, pxUnit * 2);
      return;
    }
    var m = type === 4 ? CAKE : (type === 0 ? HEART : STAR);
    var ox = Math.round(x), oy = Math.round(y);
    for (var r = 0; r < m.length; r++) {
      for (var c = 0; c < m[r].length; c++) {
        if (m[r][c] === 'x') ctx.fillRect(ox + c * pxUnit, oy + r * pxUnit, pxUnit, pxUnit);
      }
    }
    if (type === 4) { // 蛋糕上的金色蜡烛火苗
      ctx.fillStyle = '#ffcf4d';
      ctx.fillRect(ox + 2 * pxUnit, oy - 2 * pxUnit, pxUnit, pxUnit * 2);
      ctx.fillRect(ox + 4 * pxUnit, oy - 2 * pxUnit, pxUnit, pxUnit * 2);
      ctx.fillStyle = '#fff3a8';
      ctx.fillRect(ox + 2 * pxUnit, oy - 3 * pxUnit, pxUnit, pxUnit);
      ctx.fillRect(ox + 4 * pxUnit, oy - 3 * pxUnit, pxUnit, pxUnit);
    }
  }

  function ensureCanvas() {
    if (canvas) return;
    installBanner();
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

    if (BDAY) {
      // 生日三天里每隔几秒在上方轻轻放一小簇礼花，不遮挡内容
      setInterval(function () {
        if (!enabled || document.hidden) return;
        spawnBurst(60 + Math.random() * (window.innerWidth - 120), 40 + Math.random() * (window.innerHeight * 0.22), 9);
        kick();
      }, 9000);
    }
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

  function spawnBurst(x, y, n) {
    var num = n || (BDAY ? 20 : 12);
    for (var i = 0; i < num; i++) {
      var ang = (Math.PI * 2 * i) / num + Math.random() * 0.3;
      var spd = 2.0 + Math.random() * (BDAY ? 3.4 : 2.8);
      sparks.push({
        x: x - 5, y: y - 5, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd,
        life: BDAY ? 48 : 34, c: palette[i % palette.length],
        type: BDAY ? (i % 3 === 0 ? 3 : 1) : 1
      });
    }
  }

  function celebrate() {
    if (!enabled) return;
    ensureCanvas();
    var w = window.innerWidth, h = window.innerHeight;
    spawnBurst(w * 0.28, h * 0.22, 22);
    spawnBurst(w * 0.5, h * 0.16, 26);
    spawnBurst(w * 0.72, h * 0.22, 22);
    shovePetals(w * 0.5, h * 0.25, 260, 6);
    kick();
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
      s.x += s.vx * k; s.y += s.vy * k;
      s.vx *= Math.pow(0.94, k); s.vy *= Math.pow(0.94, k);
      if (BDAY) s.vy += 0.05 * k; // 生日礼花轻轻回落
      s.life -= k;
      if (s.life <= 0) { sparks.splice(i, 1); continue; }
      drawShape(s.x, s.y, s.type || 1, 2, s.c, Math.min(1, s.life / 20));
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
    isOn: function () { return enabled; },
    birthday: function () { return BDAY; },
    celebrate: celebrate
  };

  if (enabled) kick();
})();
