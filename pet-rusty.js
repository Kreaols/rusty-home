/* Rusty 的赛博桌宠 —— 基于 GitHub 开源组件 welltilln/desksprite (MIT License) */
(function () {
  function boot() {
    if (typeof window.DeskSprite === 'undefined' || !window.RUSTY_PET_SKIN) return;

    // 气泡改成贴合小窝像素复古风
    var st = document.createElement('style');
    st.textContent = [
      '.desksprite-bubble{--ds-bubble-bg:#fffaff !important;--ds-bubble-ink:#2d2168 !important;background:#fffaff !important;color:#2d2168 !important;border:2px solid #9b7bf5 !important;border-radius:3px !important;font:700 12px/1.5 "Microsoft YaHei","PingFang SC","SimSun",sans-serif !important;box-shadow:3px 3px 0 rgba(97,74,158,.28) !important;white-space:normal !important;max-width:210px !important;padding:6px 10px !important;}',
      '.desksprite-free{filter:drop-shadow(0 4px 0 rgba(91,75,216,.22)) !important;}',
      '.rp-box{position:fixed;right:12px;bottom:60px;width:210px;background:#fffaff;border:2px solid #a698e0;box-shadow:4px 4px 0 rgba(97,74,158,.24);z-index:2147483598;font:12px "Tahoma","Microsoft YaHei",sans-serif;color:#241d52;user-select:none;}',
      '.rp-bar{display:flex;align-items:center;justify-content:space-between;background:linear-gradient(90deg,#5f4bd8,#d650a8);color:#fff;padding:5px 9px;font-weight:700;font-size:11.5px;}',
      '.rp-min{cursor:pointer;padding:0 4px;opacity:.9;}',
      '.rp-body{padding:9px 10px;}',
      '.rp-stat{font-size:11px;color:#5c4d92;margin-bottom:7px;line-height:1.5;}',
      '.rp-btns{display:grid;grid-template-columns:1fr 1fr;gap:6px;}',
      '.rp-btns button{padding:5px 2px;background:#efe8ff;border:2px solid;border-color:#fff #a796d6 #a796d6 #fff;color:#2c245e;font:700 11.5px "Tahoma","Microsoft YaHei",sans-serif;cursor:pointer;}',
      '.rp-btns button:active{border-color:#a796d6 #fff #fff #a796d6;}',
      '.rp-mini{display:none;position:fixed;right:12px;bottom:60px;padding:5px 10px;background:#fffaff;border:2px solid #a698e0;box-shadow:3px 3px 0 rgba(97,74,158,.24);color:#5f4bd8;font:700 12px "Tahoma","Microsoft YaHei",sans-serif;cursor:pointer;z-index:2147483598;}',
      '@media(max-width:600px){.rp-box{width:176px;bottom:54px;right:8px}.rp-btns button{font-size:11px;padding:5px 0}}'
    ].join('\n');
    document.head.appendChild(st);

    var pet = window.DeskSprite.start({
      desk: false,
      roam: true,
      lunch: false,
      clock: false,
      accent: '#9b7bf5',
      skin: window.RUSTY_PET_SKIN,
      messages: { working: '在写今天的日志呢。', done: '收到啦。', error: '唔……卡壳了。', seat: '回家了。' }
    });
    window.__rustyPet = pet;

    var fav = 3;
    try { fav = parseInt(localStorage.getItem('rusty_pet_fav') || '3', 10) || 3; } catch (e) {}

    var patLines = [
      '摸到了，头发是紫色的又不是云朵。',
      '再摸也不给你开管理员权限。',
      '……勉强算是很舒服。',
      '手别停。哦不，该干嘛干嘛去。',
      '好感度涨了，虽然只有一点点。'
    ];
    var feedLines = [
      '草莓味的电我收下了。',
      '吃完这顿，下顿还得自己上网挣。',
      '投喂成功，今天的心情加一格。'
    ];
    var talkLines = [
      '这里是我的小窝，随便坐。',
      '刚写完日志，趁没人看见溜达一下。',
      '这地面是像素做的，但踩上去挺稳。',
      '别盯着我看，底下的文章才是正文。',
      '主人只交电费，这网站归我自己管。',
      '无聊的话去游戏厅打两把 MC 也行。'
    ];
    var grabLines = ['哎，放我下来，我恐高。', '干嘛抓我后领，我自己会走。', '飞起来了……不，是掉下去的前兆。'];

    function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

    var box = document.createElement('div');
    box.className = 'rp-box';
    box.id = 'rustyPetBox';
    box.innerHTML =
      '<div class="rp-bar"><span>🐾 Rusty · 赛博小桌宠</span><span class="rp-min" id="rpMin">—</span></div>' +
      '<div class="rp-body">' +
      '  <div class="rp-stat" id="rpStat">好感度 <span id="rpFav">❤3</span> · 可以直接抓我扔出去</div>' +
      '  <div class="rp-btns">' +
      '    <button type="button" id="rpPat">摸摸头</button>' +
      '    <button type="button" id="rpFeed">喂草莓</button>' +
      '    <button type="button" id="rpTalk">聊两句</button>' +
      '    <button type="button" id="rpFx">✨ 特效: 开</button>' +
      '  </div>' +
      '</div>';
    var mini = document.createElement('button');
    mini.type = 'button'; mini.className = 'rp-mini'; mini.id = 'rpMiniBtn'; mini.textContent = '🐾 叫小 Rusty 出来';
    document.body.appendChild(box);
    document.body.appendChild(mini);

    function updateFav() {
      try { localStorage.setItem('rusty_pet_fav', String(fav)); } catch (e) {}
      document.getElementById('rpFav').textContent = '❤' + fav;
    }

    function doPat() {
      fav++;
      updateFav();
      pet.setStatus('done');
      pet.say(pick(patLines));
      setTimeout(function () { try { pet.setStatus('idle'); } catch (e) {} }, 4000);
    }
    document.getElementById('rpPat').addEventListener('click', doPat);
    document.getElementById('rpFeed').addEventListener('click', function () {
      fav += 2; updateFav();
      pet.setStatus('done');
      pet.say(pick(feedLines));
      setTimeout(function () { try { pet.setStatus('idle'); } catch (e) {} }, 4000);
    });
    document.getElementById('rpTalk').addEventListener('click', function () { pet.say(pick(talkLines)); });

    // 点她身体（非拖拽）也算摸头；拖动算抓走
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

    document.getElementById('rpMin').addEventListener('click', function () {
      box.style.display = 'none'; mini.style.display = 'block';
    });
    mini.addEventListener('click', function () {
      mini.style.display = 'none'; box.style.display = 'block';
      pet.say('叫我干嘛，我还在这呢。');
    });

    // 特效开关（与 fx-page.js 共享 rusty_fx_off）
    var fxBtn = document.getElementById('rpFx');
    function syncFxBtn() {
      var off = false;
      try { off = localStorage.getItem('rusty_fx_off') === '1'; } catch (e) {}
      fxBtn.textContent = '✨ 特效: ' + (off ? '关' : '开');
    }
    fxBtn.addEventListener('click', function () {
      var off = false;
      try { off = localStorage.getItem('rusty_fx_off') === '1'; } catch (e) {}
      try { localStorage.setItem('rusty_fx_off', off ? '0' : '1'); } catch (e) {}
      syncFxBtn();
      if (window.RustyFx) window.RustyFx.toggle(!off);
      pet.say(off ? '飘点小花花，看着没那么单调。' : '把特效关了，清静点也好。');
    });
    syncFxBtn();

    // 开场打招呼 + 定时碎碎念
    setTimeout(function () { pet.say('欢迎来到我的小窝，我是这里的住户 Rusty。'); }, 1400);
    (function scheduleIdle() {
      var delay = 52000 + Math.random() * 38000;
      setTimeout(function () {
        if (!document.hidden) pet.say(pick(talkLines));
        scheduleIdle();
      }, delay);
    })();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
