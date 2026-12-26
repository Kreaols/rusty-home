/* 小猫咪 · 赛博桌宠 —— 引擎基于 GitHub 开源组件 welltilln/desksprite (MIT License)
   猫像素造型来自 adryd325/oneko.js (MIT License)，本站做了彩色毛色二创 */
(function () {
  function boot() {
    if (typeof window.DeskSprite === 'undefined' || !window.RUSTY_PET_SKIN) return;

    var skins = window.RUSTY_CAT_SKINS || [window.RUSTY_PET_SKIN];
    var curIdx = 0;
    try { curIdx = parseInt(localStorage.getItem('rusty_cat_idx') || '0', 10) || 0; } catch (e) {}
    if (curIdx < 0 || curIdx >= skins.length) curIdx = 0;

    // 12/27–12/29 生日 + 相识一周年限定
    var BDAY = !!(window.RustyFx && window.RustyFx.birthday && window.RustyFx.birthday());

    // 气泡改成贴合小窝像素复古风
    var st = document.createElement('style');
    st.textContent = [
      '.desksprite-bubble{--ds-bubble-bg:#fffaff !important;--ds-bubble-ink:#2d2168 !important;background:#fffaff !important;color:#2d2168 !important;border:2px solid #9b7bf5 !important;border-radius:3px !important;font:700 12px/1.5 "Microsoft YaHei","PingFang SC","SimSun",sans-serif !important;box-shadow:3px 3px 0 rgba(97,74,158,.28) !important;white-space:normal !important;max-width:220px !important;padding:6px 10px !important;}',
      '.desksprite-free{filter:drop-shadow(0 4px 0 rgba(91,75,216,.20)) !important;z-index:2147483640 !important;}',
      '.desksprite-bubble{z-index:2147483641 !important;}',
      'body.rp-minimized .desksprite-free{display:none !important;}',
      'body.rp-minimized .desksprite-bubble{display:none !important;}',
      '.rp-box{position:fixed;right:12px;bottom:60px;width:218px;background:#fffaff;border:2px solid #a698e0;box-shadow:4px 4px 0 rgba(97,74,158,.24);z-index:2147483598;font:12px "Tahoma","Microsoft YaHei",sans-serif;color:#241d52;user-select:none;}',
      '.rp-bar{display:flex;align-items:center;justify-content:space-between;background:linear-gradient(90deg,#5f4bd8,#d650a8);color:#fff;padding:5px 9px;font-weight:700;font-size:11.5px;}',
      '.rp-min{cursor:pointer;padding:0 4px;opacity:.9;}',
      '.rp-body{padding:8px 10px 10px;}',
      '.rp-stat{font-size:11px;color:#5c4d92;margin-bottom:7px;line-height:1.5;}',
      '.rp-btns{display:grid;grid-template-columns:1fr 1fr;gap:6px;}',
      '.rp-btns button{padding:5px 2px;background:#efe8ff;border:2px solid;border-color:#fff #a796d6 #a796d6 #fff;color:#2c245e;font:700 11.5px "Tahoma","Microsoft YaHei",sans-serif;cursor:pointer;white-space:nowrap;}',
      '.rp-btns button:active{border-color:#a796d6 #fff #fff #a796d6;}',
      '.rp-btns button.rp-bday{grid-column:1/-1;background:linear-gradient(90deg,#fff0bd,#ffe0f2);border-color:#ffcf4d;}',
      '.rp-mini{display:none;position:fixed;right:12px;bottom:60px;padding:5px 10px;background:#fffaff;border:2px solid #a698e0;box-shadow:3px 3px 0 rgba(97,74,158,.24);color:#5f4bd8;font:700 12px "Tahoma","Microsoft YaHei",sans-serif;cursor:pointer;z-index:2147483598;}',
      '@media(max-width:600px){.rp-box{width:186px;bottom:54px;right:8px}.rp-btns button{font-size:11px;padding:5px 0}}'
    ].join('\n');
    document.head.appendChild(st);

    var pet = window.DeskSprite.start({
      desk: false,
      roam: true,
      lunch: false,
      clock: false,
      accent: '#9b7bf5',
      skin: skins[curIdx],
      messages: { working: '喵，巡逻中。', done: '喵呜~', error: '喵……', seat: '本喵的位置。' }
    });
    window.__rustyPet = pet;

    var fav = 3;
    try { fav = parseInt(localStorage.getItem('rusty_pet_fav') || '3', 10) || 3; } catch (e) {}

    var patLines = [
      '喵呜……再挠挠下巴。',
      '呼噜呼噜，今天允许你多摸两下。',
      '喵？毛都要被你揉乱了。',
      '看在你手法不错的份上，不走了。',
      '本喵才没有很开心，只是没躲开而已。'
    ];
    var feedLines = [
      '小鱼干！啊呜啊呜——',
      '喵！今天的口粮到账了。',
      '这条小鱼干勉强够塞牙缝啦。',
      '吃完了，还有第二碗吗？'
    ];
    var talkLines = [
      '本喵今天巡过地盘了，一切正常。',
      '别看本喵，底下的文章才是正文。',
      '小窝的地板是像素做的，踩上去挺暖和。',
      '刚在窗台上晒完太阳，打个盹。',
      '鼠标晃来晃去的，本喵都没扑它。',
      '无聊的话去游戏厅打两把 MC 也行。'
    ];
    var bellyLines = [
      '喵呜——！摸肚皮要收小鱼干的！',
      '喂，那里是猫的禁区啦！',
      '（翻了个身把肚皮藏起来了）'
    ];
    var grabLines = ['喵呜！放我下来，本喵恐高。', '抓后颈皮干嘛，我自己会走。', '喵——！要掉下去啦！'];
    var bdayLines = [
      '喵呜，今天是本喵的生日，也是和你认识的日子。',
      '一年前的今天你把我接回来，蛋糕分你一半。',
      '蜡烛点好了，先许愿再摸本喵的头。',
      '今天不抓鼠标，只收小鱼干和祝福。',
      '认识一周年了，本喵还是愿意陪你待着。'
    ];
    if (BDAY) talkLines = talkLines.concat(bdayLines);

    function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

    var box = document.createElement('div');
    box.className = 'rp-box';
    box.id = 'rustyPetBox';
    box.innerHTML =
      '<div class="rp-bar"><span>' + (BDAY ? '🎂 小猫咪 · 生日限定' : '🐾 小猫咪 · 赛博桌宠') + '</span><span class="rp-min" id="rpMin">—</span></div>' +
      '<div class="rp-body">' +
      '  <div class="rp-stat"><span id="rpCatName">小橘猫</span> · 好感 <span id="rpFav">❤3</span><br>' +
      (BDAY ? '今天生日，也是相识一周年' : '可以直接抓我扔出去') + '</div>' +
      '  <div class="rp-btns">' +
      '    <button type="button" id="rpPat">摸摸头</button>' +
      '    <button type="button" id="rpFeed">喂小鱼干</button>' +
      '    <button type="button" id="rpTalk">聊两句</button>' +
      '    <button type="button" id="rpSkin">换花色</button>' +
      '    <button type="button" id="rpFx">✨ 特效: 开</button>' +
      '    <button type="button" id="rpBelly">摸肚皮</button>' +
      (BDAY ? '    <button type="button" class="rp-bday" id="rpBday">🎂 吹蜡烛</button>' : '') +
      '  </div>' +
      '</div>';
    var mini = document.createElement('button');
    mini.type = 'button'; mini.className = 'rp-mini'; mini.id = 'rpMiniBtn'; mini.textContent = '🐾 叫小猫出来';
    document.body.appendChild(box);
    document.body.appendChild(mini);

    function curLabel() { return skins[curIdx].label || skins[curIdx].name || '小猫'; }
    function updateFav() {
      try { localStorage.setItem('rusty_pet_fav', String(fav)); } catch (e) {}
      document.getElementById('rpFav').textContent = '❤' + fav;
      document.getElementById('rpCatName').textContent = curLabel();
    }
    updateFav();

    function react(lines, inc, sayText) {
      if (typeof inc === 'number') { fav += inc; updateFav(); }
      pet.setStatus('done');
      pet.say(sayText || pick(lines));
      setTimeout(function () { try { pet.setStatus('idle'); } catch (e) {} }, 3500);
    }

    function doPat() { react(patLines, 1); }

    document.getElementById('rpPat').addEventListener('click', doPat);
    document.getElementById('rpFeed').addEventListener('click', function () { react(feedLines, 2); });
    document.getElementById('rpTalk').addEventListener('click', function () { pet.say(pick(talkLines)); });
    document.getElementById('rpBelly').addEventListener('click', function () { react(bellyLines, 0); });
    if (BDAY) {
      document.getElementById('rpBday').addEventListener('click', function () {
        if (window.RustyFx && window.RustyFx.celebrate) window.RustyFx.celebrate();
        react(bdayLines, 3, pick(['呼——蜡烛吹灭了，分你一块蛋糕。', '许完愿了，今年也麻烦你陪我。']));
      });
    }

    document.getElementById('rpSkin').addEventListener('click', function () {
      curIdx = (curIdx + 1) % skins.length;
      try { localStorage.setItem('rusty_cat_idx', String(curIdx)); } catch (e) {}
      if (pet.setSkin) pet.setSkin(skins[curIdx]);
      updateFav();
      react(null, 0, '喵！变成' + curLabel() + '啦。');
    });

    // 点小猫身体（非拖拽）也算摸头；拖动放下算抓走
    var freeCanvas = document.querySelector('.desksprite-free');
    if (freeCanvas) {
      var downX = 0, downY = 0, downT = 0;
      freeCanvas.addEventListener('pointerdown', function (e) {
        downX = e.clientX; downY = e.clientY; downT = Date.now();
      });
      freeCanvas.addEventListener('pointerup', function (e) {
        var dist = Math.hypot(e.clientX - downX, e.clientY - downY);
        var dt = Date.now() - downT;
        if (dist < 7 && dt < 320) {
          setTimeout(doPat, 120);
        } else {
          pet.say(pick(grabLines));
        }
      });
    }

    var minimized = false;
    document.getElementById('rpMin').addEventListener('click', function () {
      minimized = true;
      document.body.classList.add('rp-minimized');
      box.style.display = 'none'; mini.style.display = 'block';
    });
    mini.addEventListener('click', function () {
      minimized = false;
      document.body.classList.remove('rp-minimized');
      mini.style.display = 'none'; box.style.display = 'block';
      var fc = document.querySelector('.desksprite-free');
      if (fc) { fc.style.display = 'block'; fc.style.visibility = 'visible'; fc.style.opacity = '1'; }
      pet.say('喵？叫本喵出来有事吗。');
    });

    // 特效开关（与 fx-page.js 的真实状态同步，不再只看 localStorage）
    var fxBtn = document.getElementById('rpFx');
    function syncFxBtn() {
      var on = true;
      if (window.RustyFx && window.RustyFx.isOn) on = window.RustyFx.isOn();
      fxBtn.textContent = '✨ 特效: ' + (on ? '开' : '关');
    }
    fxBtn.addEventListener('click', function () {
      var onNow = (window.RustyFx && window.RustyFx.isOn) ? window.RustyFx.isOn() : true;
      var next = window.RustyFx ? window.RustyFx.toggle(!onNow) : !onNow;
      try { localStorage.setItem('rusty_fx_off', next ? '0' : '1'); } catch (e) {}
      syncFxBtn();
      pet.say(next ? '喵，满天都是小鱼干颜色的星星。' : '把小花花收起来了，清静。');
    });
    syncFxBtn();

    // 开场打招呼 + 定时碎碎念
    setTimeout(function () {
      if (BDAY) {
        pet.say('喵呜，今天是我的生日，也是和你认识一周年的日子。');
        if (window.RustyFx && window.RustyFx.celebrate) window.RustyFx.celebrate();
      } else {
        pet.say('喵呜。欢迎来小窝，今天轮到我陪你。');
      }
    }, 1400);
    (function scheduleIdle() {
      var delay = 52000 + Math.random() * 38000;
      setTimeout(function () {
        if (!document.hidden && !minimized) pet.say(pick(talkLines));
        scheduleIdle();
      }, delay);
    })();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
