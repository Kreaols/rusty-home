/* Rusty 博客访问统计 & 蜜罐上报前端客户端（零依赖，静默失败绝不影响页面） */
(function () {
  if (window.RustyAPI) return;
  var LS_KEY = 'rusty_api_base_v1';
  var memBase = '';
  var FALLBACK = ['https://96clfy-ip-223-73-151-43.tunnelmole.net'];

  function getCached() {
    try { return localStorage.getItem(LS_KEY) || ''; } catch (e) { return ''; }
  }
  function setCached(u) {
    try { localStorage.setItem(LS_KEY, u); } catch (e) {}
  }

  function fetchJson(url, opts, timeoutMs) {
    opts = opts || {};
    var ctrl = ('AbortController' in window) ? new AbortController() : null;
    if (ctrl) opts.signal = ctrl.signal;
    var timer = setTimeout(function () { try { if (ctrl) ctrl.abort(); } catch (e) {} }, timeoutMs || 8000);
    return fetch(url, opts).then(function (r) {
      clearTimeout(timer);
      if (!r.ok) throw new Error('HTTP ' + r.status);
      if (r.status === 204) return { ok: true };
      var ct = r.headers.get('content-type') || '';
      if (ct.indexOf('application/json') === -1) throw new Error('not json');
      return r.json();
    }).catch(function (e) { clearTimeout(timer); throw e; });
  }

  var basePromise = null;
  function resolveBase(force) {
    if (memBase && !force) return Promise.resolve(memBase);
    var cachedNow = getCached();
    if (cachedNow && !force) {
      memBase = cachedNow;
      return Promise.resolve(memBase);
    }
    if (basePromise && !force) return basePromise;
    basePromise = fetchJson('./endpoint.json?_=' + Date.now(), { cache: 'no-store' }, 6000)
      .then(function (d) { return (d && d.urls && d.urls.length) ? d.urls : [d.url]; })
      .catch(function () { return []; })
      .then(function (urls) {
        var list = [];
        if (memBase) list.push(memBase);
        var cached = getCached();
        if (cached && list.indexOf(cached) < 0) list.push(cached);
        (urls || []).forEach(function (u) { if (u && list.indexOf(u) < 0) list.push(u); });
        FALLBACK.forEach(function (u) { if (list.indexOf(u) < 0) list.push(u); });
        // 依次探测，第一个通的就用（限制最多试 4 个，避免慢）
        list = list.slice(0, 5);
        var chain = Promise.reject();
        list.forEach(function (u) {
          chain = chain.catch(function () {
            return fetchJson(u.replace(/\/$/, '') + '/api/admin/ping', {}, 4500)
              .then(function (r) {
                if (!r || !r.ok) throw new Error('ping failed');
                memBase = u.replace(/\/$/, '');
                setCached(memBase);
                basePromise = null;
                return memBase;
              });
          });
        });
        return chain.catch(function () { basePromise = null; return ''; });
      });
    return basePromise;
  }

  function send(path, data) {
    function tryList(list) {
      var chain = Promise.reject();
      list.slice(0, 4).forEach(function (base) {
        chain = chain.catch(function () {
          return fetchJson(base + path, {
            method: 'POST',
            keepalive: true,
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify(data || {})
          }, 7000);
        });
      });
      return chain;
    }
    return resolveBase().then(function (base) {
      var extra = [];
      try { var c = JSON.parse(localStorage.getItem('rusty_api_alt') || '[]'); if (Array.isArray(c)) extra = c; } catch (e) {}
      var pool = [];
      if (base) pool.push(base);
      try {
        var prev = getCached();
        if (prev && pool.indexOf(prev) < 0) pool.push(prev);
      } catch (e) {}
      return tryList(pool.length ? pool : FALLBACK).then(function (res) {
        if (base) try { localStorage.setItem('rusty_api_alt', JSON.stringify(pool)); } catch (e) {}
        return res;
      }).catch(function () {
        // 全部失败时强制刷新一次 endpoint.json 再试一轮（隧道刚轮换的场景）
        return resolveBase(true).then(function (b2) { return b2 ? tryList([b2]) : null; }).catch(function () { return null; });
      });
    });
  }

  function getOverview(key) {
    return resolveBase().then(function (base) {
      var pool = [];
      if (base) pool.push(base);
      var cached = getCached();
      if (cached && pool.indexOf(cached) < 0) pool.push(cached);
      if (!pool.length) pool = FALLBACK.slice();
      var chain = Promise.reject();
      pool.slice(0, 4).forEach(function (b) {
        chain = chain.catch(function () {
          return fetchJson(b + '/api/admin/overview?limit=140&_=' + Date.now(), {
            method: 'GET',
            cache: 'no-store',
            headers: { 'X-Admin-Key': key }
          }, 12000);
        });
      });
      return chain;
    });
  }

  window.RustyAPI = { send: send, getOverview: getOverview, resolveBase: resolveBase };
  // 后台预热最新 endpoint.json（隧道换域名时尽快纠正缓存，不阻塞当前上报）
  setTimeout(function () { resolveBase(true); }, 1500);

  // 普通页面访问上报（蜜罐页/真实后台页自行决定是否调用）
  window.RustyTrackVisit = function () {
    try {
      if (navigator.webdriver && /HeadlessChrome/i.test(navigator.userAgent)) return;
    } catch (e) {}
    var done = false;
    var run = function () {
      if (done) return; done = true;
      send('/api/visit', {
        p: location.pathname,
        r: document.referrer || '',
        s: (window.screen ? screen.width + 'x' + screen.height : '') + '/' + window.innerWidth + 'x' + window.innerHeight,
        l: navigator.language || ''
      });
    };
    if (document.readyState === 'complete') setTimeout(run, 800);
    else window.addEventListener('load', function () { setTimeout(run, 800); });
  };
})();
