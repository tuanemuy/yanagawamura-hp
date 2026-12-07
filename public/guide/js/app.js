/* 柳川村一夜村民 / 一個人也敢推門 — 静的サイト（ビルドなし）
 * 繁体字の文はすべて i18n/zh-TW.json、店員さんに見せる日本語は i18n/ja.json にある。
 * 画面全体の日本語表示は i18n/ja-ui.json、英語表示は i18n/en.json（どちらもキーは zh-TW.json と同じ）。
 * 言語は URL で決まる：jp/ → 日本語、zh/ → 繁体字、en/ → 英語（<html data-lang> に入っている）。
 * 画面右上の切り替えは、別の言語の URL へ移動する。
 * data-lang の無いページ（旧版）では ?lang= → localStorage(yg_lang) → 端末の言語 の順で決める。
 */
(function () {
  'use strict';

  // Klook のツアーページ（英語表示のときは英語ページ）
  var KLOOK_PATH = '/activity/223968-takasaki-yanagawa-izakaya-bar-hopping-onsen-hotel-1-night-stay/';
  function klookUrl() { return 'https://www.klook.com/' + (LANG === 'en' ? 'en-US' : 'zh-TW') + KLOOK_PATH; }
  // 地図は縦向き（map-portrait.svg、北が上）。positions.json は元の横向き地図（3000×1429）の座標で持ち、読み込み時に変換する
  var SRC_H = 1429;
  var MAP_W = 1429, MAP_H = 3000;
  var ZH = {}, JA = {}, JAUI = {}, EN = {}, SHOPS = [], BY_ID = {};
  // 画面の言語：'zh'（繁体字）・'ja'・'en'。UI は今の言語の辞書、UL はその lang 属性の値
  var LANG = 'zh', UI = ZH, UL = 'zh-Hant-TW';
  var LANG_KEY = 'yg_lang';
  var state = { filter: 'all', cardShop: null, people: 2, allergy: [], drink: 'beer', drinkN: 1, variant: {} };

  // ---------- 小道具 ----------
  // t(key)：今の言語の画面文言を返す（日本語・英語に無いキーは繁体字で代用）。地図の文字（street.* / lm.*）もこれで取る
  function t(key, vars) {
    var s = UI[key];
    if (s == null && UI !== ZH) { console.warn(LANG + ' missing:', key); s = ZH[key]; }
    if (s == null) { console.warn('i18n missing:', key); s = key; }
    return fill(s, vars);
  }
  // tz(key)：言語に関係なく繁体字を返す
  function tz(key, vars) { var s = ZH[key]; if (s == null) { console.warn('i18n missing:', key); s = key; } return fill(s, vars); }
  // tr(key)：お願いカードの「旅行者向けの訳」。英語表示なら英語、それ以外は繁体字（日本語表示はオーナー確認用なので繁体字のまま）
  function tr(key, vars) { return LANG === 'en' ? t(key, vars) : tz(key, vars); }
  function trLang() { return LANG === 'en' ? 'en' : 'zh-Hant-TW'; }
  function genreOf(s) {
    if (LANG === 'ja') return s.genre_ja || s.genre_zh || '';
    if (LANG === 'en') return s.genre_en || s.genre_ja || '';
    return s.genre_zh || '';
  }
  function j(key, vars) { var s = JA[key]; if (s == null) { console.warn('ja missing:', key); s = key; } return fill(s, vars); }
  function fill(s, vars) { return vars ? s.replace(/\{(\w+)\}/g, function (_, k) { return vars[k] != null ? vars[k] : ''; }) : s; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function zh(key, vars, tag, cls) { tag = tag || 'span'; return '<' + tag + ' lang="' + UL + '"' + (cls ? ' class="' + cls + '"' : '') + '>' + esc(t(key, vars)) + '</' + tag + '>'; }
  function ja(text, tag, cls) { tag = tag || 'span'; return '<' + tag + ' lang="ja"' + (cls ? ' class="' + cls + '"' : '') + '>' + esc(text) + '</' + tag + '>'; }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function toast(msg) { var el = $('#toast'); el.textContent = msg; el.classList.add('show'); clearTimeout(toast._t); toast._t = setTimeout(function () { el.classList.remove('show'); }, 1800); }
  var ICON = {
    route: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6a2.5 2.5 0 0 1 0 5.5Z"/></svg>',
    phone: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1l-2.3 2.2Z"/></svg>'
  };

  // ---------- ジャンルのまとまり（絞り込み用） ----------
  var GROUPS = [
    ['izakaya', /居酒屋|居酒場/],
    ['washoku', /和食|割烹|会席|料亭|小料理|蕎麦|しゃぶ|おにぎり/],
    ['sushi', /寿司|海鮮/],
    ['meat', /焼肉|ステーキ|成吉思汗|ホルモン/],
    ['skewer', /焼き鳥|串/],
    ['ramen', /ラーメン|らーめん/],
    ['western', /フレンチ|イタリアン|ビストロ|ビール|BAR/i],
    ['chinese', /中華|台湾/]
  ];
  function groupsOf(s) {
    var g = GROUPS.filter(function (x) { return x[1].test(s.genre_ja); }).map(function (x) { return x[0]; });
    return g.length ? g : ['other'];
  }
  function passFilter(s) { return state.filter === 'all' || s.groups.indexOf(state.filter) >= 0; }

  // ---------- 今日は定休日か（日本時間・朝5時までは前日扱い。祝日は判定しない） ----------
  function serviceDay(now) {
    var p = {};
    new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Tokyo', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', hourCycle: 'h23' })
      .formatToParts(now || new Date()).forEach(function (x) { p[x.type] = x.value; });
    var d = new Date(Date.UTC(+p.year, +p.month - 1, +p.day));
    if (+p.hour < 5) d = new Date(d.getTime() - 86400000);
    return { wd: '日月火水木金土'.charAt(d.getUTCDay()), nth: Math.ceil(d.getUTCDate() / 7) };
  }
  function todayStatus(s, now) {
    var wds = splitList(s.closed_weekdays), nths = splitList(s.closed_nth);
    var unsure = s.uncertain.indexOf('closed_weekdays') >= 0 || s.uncertain.indexOf('closed_nth') >= 0;
    if (!wds.length && !nths.length) {
      if (s.closed_irregular === 'はい') return { key: 'irregular', unsure: unsure };
      if (/無休/.test(s.closed_ja) && !unsure) return { key: 'open', unsure: false };
      return { key: 'unknown', unsure: true };
    }
    var d = serviceDay(now);
    var closed = wds.indexOf(d.wd) >= 0 || nths.indexOf(d.nth + d.wd) >= 0;
    return { key: closed ? 'closed' : 'open', unsure: unsure };
  }
  function splitList(v) { if (Array.isArray(v)) return v.map(String).filter(Boolean); return String(v || '').split(/[,、，]/).map(function (x) { return x.trim(); }).filter(Boolean); }
  function todayBadge(s) {
    var st = todayStatus(s);
    var label = t('today.' + st.key) + (st.unsure && st.key !== 'unknown' ? t('today.unsure_suffix') : '');
    return '<span class="today ' + st.key + '" lang="' + UL + '">' + esc(label) + '</span>';
  }

  // ---------- URL ----------
  function routeUrl(s) {
    var dest = s.name_ja + ' 高崎市 ' + String(s.address_ja).replace(/^(群馬県)?高崎市/, '');
    var u = 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(dest) + '&travelmode=walking';
    if (s.place_id) u += '&destination_place_id=' + encodeURIComponent(s.place_id);
    return u;
  }
  function hotelRouteUrl() {
    return 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(j('hotel.name') + ' 高崎市 柳川町70') + '&travelmode=walking';
  }
  function telHref(p) { return 'tel:' + String(p).replace(/[^\d+]/g, ''); }
  function hasPhone(s) { return /\d{2,}/.test(s.phone || ''); }

  // ---------- 出典の表示 ----------
  function srcBadge(src, fields, s) {
    var unsure = fields.some(function (f) { return s.uncertain.indexOf(f) >= 0; });
    var k = unsure ? 'unsure' : ({ '紙マップ': 'paper', 'ネット情報': 'web', '確認済み': 'checked', '要確認': 'unsure' }[src] || 'unsure');
    var key = { paper: 'src.paper', web: 'src.web', checked: 'src.checked', unsure: 'src.unsure' }[k];
    return '<span class="badge ' + k + '" lang="' + UL + '">' + esc(t(key)) + '</span>';
  }
  function closedZh(s) {
    var parts = splitList(s.closed_weekdays).map(function (w) { return t('wd.' + w); });
    splitList(s.closed_nth).forEach(function (x) { parts.push(t('closed.nth', { n: x.charAt(0), wd: t('wd.' + x.charAt(1)) })); });
    if (s.closed_holiday === '休み') parts.push(t('closed.holiday'));
    if (!parts.length) {
      if (s.closed_irregular === 'はい') return t('closed.irregular');
      if (/無休/.test(s.closed_ja)) return t('closed.none');
      return t('closed.unknown');
    }
    return parts.join(t('closed.sep'));
  }

  // ---------- ルーター ----------
  var VIEWS = ['home', 'map', 'food', 'shop', 'card', 'back'];
  var current = null;
  function parseHash() {
    var h = location.hash.replace(/^#\/?/, '');
    var q = {}, qs = h.split('?')[1];
    if (qs) qs.split('&').forEach(function (kv) { var a = kv.split('='); q[decodeURIComponent(a[0])] = decodeURIComponent(a[1] || ''); });
    var parts = h.split('?')[0].split('/').filter(Boolean);
    return { view: parts[0] || 'home', arg: parts[1] || null, q: q };
  }
  function go(hash) { if (location.hash !== hash) location.hash = hash; else route(); }
  function route() {
    var r = parseHash();
    if (VIEWS.indexOf(r.view) < 0) r.view = 'home';
    if (current === 'card' && r.view !== 'card') releaseWake();
    VIEWS.forEach(function (v) { $('#view-' + v).hidden = v !== r.view; });
    document.querySelectorAll('.tabbar a').forEach(function (a) {
      var on = a.getAttribute('data-tab') === r.view || (r.view === 'shop' && a.getAttribute('data-tab') === 'food' && current === 'food');
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    $('#chips').hidden = !(r.view === 'map' || r.view === 'food');
    var prev = current; current = r.view;
    ({ home: renderHome, map: showMap, food: renderFood, shop: renderShop, card: renderCards, back: renderBack })[r.view](r, prev);
    if (r.view !== 'map' || prev !== 'map') window.scrollTo(0, 0);
  }

  // ---------- トップ ----------
  function renderHome() {
    var el = $('#view-home'); if (el.dataset.done) return;
    var hotel = document.documentElement.getAttribute('data-entry') === 'hotel';
    var ex = function (id) { return BY_ID[id] ? 'img/shops/' + BY_ID[id].photo : ''; };
    el.innerHTML =
      '<div class="hero">' +
        '<img class="hero-img" src="img/hero.svg" alt="" width="750" height="640">' +
        '<div class="hero-text">' +
          zh('home.concept', null, 'h1', 'concept') +
          zh('home.copy', null, 'p', 'copy') +
          (LANG === 'ja' ? '' : ja(j('home.copy'), 'p', 'copy-ja')) +
          zh('home.lead', null, 'p', 'lead pre') +
        '</div>' +
      '</div>' +
      (hotel ? zh('home.hotel_welcome', null, 'p', 'welcome') : '') +
      '<div class="wrap">' +
        '<div class="features">' +
          feature('#/map', '<img src="img/map-thumb.jpg" alt="">', 'home.f_map.title', 'home.f_map.body', { n: SHOPS.length }) +
          feature('#/food', '<img src="' + ex('s05') + '" alt="">', 'home.f_food.title', 'home.f_food.body') +
          feature('#/card', '<span class="ficon" lang="ja">あ</span>', 'home.f_card.title', 'home.f_card.body') +
        '</div>' +
        '<div class="section-b">' +
          zh('home.sub', null, 'h2') + zh('home.sub_lead', null, 'p') +
          '<div class="stack"><a class="btn btn-primary" href="#/map">' + zh('home.open_map') + '</a>' +
          '<a class="btn" href="#/card">' + zh('home.open_card') + '</a></div>' +
        '</div>' +
        '<div class="book">' +
          '<a class="btn btn-primary" href="' + klookUrl() + '" target="_blank" rel="noopener">' + zh(hotel ? 'home.book_hotel' : 'home.book') + '</a>' +
          (hotel ? '' : zh('home.book_note', null, 'p', 'note')) +
        '</div>' +
        '<div class="foot">' + zh('home.disclaimer', null, 'p') + '<p lang="' + UL + '" id="offline-note" hidden>' + esc(t('home.offline_ready')) + '</p>' + zh('home.credit', null, 'p') + ja(j('home.credit'), 'p') + '</div>' +
      '</div>';
    el.dataset.done = '1';
    if (navigator.serviceWorker && navigator.serviceWorker.controller) $('#offline-note').hidden = false;
  }
  function feature(href, media, tk, bk, vars) {
    return '<a class="feature" href="' + href + '">' + media + '<div>' + zh(tk, null, 'h3') + zh(bk, vars, 'p') + '</div></a>';
  }

  // ---------- 絞り込みチップ ----------
  function renderChips() {
    var keys = ['all', 'izakaya', 'washoku', 'sushi', 'meat', 'skewer', 'ramen', 'western', 'chinese', 'other'];
    var el = $('#chips');
    el.setAttribute('aria-label', t('filter.label'));
    el.innerHTML = keys.map(function (k) {
      return '<button class="chip" lang="' + UL + '" data-f="' + k + '" aria-pressed="' + (state.filter === k) + '">' + esc(t('filter.' + k)) + '</button>';
    }).join('');
    if (el.dataset.bound) return;
    el.dataset.bound = '1';
    el.addEventListener('click', function (e) {
      var b = e.target.closest('.chip'); if (!b) return;
      state.filter = b.getAttribute('data-f');
      el.querySelectorAll('.chip').forEach(function (c) { c.setAttribute('aria-pressed', c === b); });
      applyFilter();
    });
  }
  function applyFilter() {
    if (map) updateMarkers();
    if (!$('#view-food').hidden) renderFood();
    else $('#view-food').dataset.done = '';
  }

  // ---------- 全体マップ ----------
  var map = null, markers = {}, activeId = null;
  function toLatLng(x, y) { return [MAP_H - y, x]; }
  function showMap(r) {
    if (!map) initMap();
    setTimeout(function () { map.invalidateSize(); fitMin(); }, 0);
    updateMarkers();
    if (r.arg && BY_ID[r.arg]) openSheet(r.arg); else closeSheet(true);
  }
  function fitMin() {
    var sz = map.getSize();
    // 縮小の下限は地図全体が画面に収まる倍率（ひと目で全体を見られるように）
    var z = Math.log2(Math.min(sz.x / MAP_W, sz.y / MAP_H));
    map.setMinZoom(Math.floor(z * 4) / 4);
  }
  function coverZoom() {
    var sz = map.getSize();
    return Math.log2(Math.max(sz.x / MAP_W, sz.y / MAP_H));
  }
  function updateFar() {
    // 全体表示に近い倍率では提灯を小さくして重なりを減らす
    // 縦向き地図では全体表示が約0.25倍。0.45倍未満を「全体表示」とみなす
    document.getElementById('map').classList.toggle('map-far', map.getZoom() < -1.15);
  }
  function initMap() {
    var bounds = [[0, 0], [MAP_H, MAP_W]];
    map = L.map('map', { crs: L.CRS.Simple, minZoom: -3, maxZoom: 1, zoomSnap: 0.25, zoomDelta: 0.5, attributionControl: false, zoomControl: false, maxBounds: [[-450, -150], [MAP_H + 150, MAP_W + 150]], maxBoundsViscosity: 0.8, bounceAtZoomLimits: false });
    L.imageOverlay('img/map-portrait.svg', bounds).addTo(map);
    initMapLabels();
    L.control.zoom({ position: 'topright', zoomInTitle: '+', zoomOutTitle: '-' }).addTo(map);
    $('#view-map').insertAdjacentHTML('beforeend', '<p class="map-hint" lang="' + UL + '">' + esc(t('map.hint')) + '</p>');
    fitMin();
    // 説明文は上端の提灯を隠すので、数秒後か地図を触ったら消す
    var hideHint = function () { var h = $('.map-hint'); if (h) h.classList.add('is-hidden'); };
    setTimeout(hideHint, 4000); map.once('movestart zoomstart', hideHint);
    // 最初は地図全体（縦長）を表示する
    map.setView(toLatLng(MAP_W / 2, MAP_H / 2), map.getMinZoom());
    map.on('zoomend', updateFar);
    updateFar();
    SHOPS.forEach(function (s) {
      if (s.map_x == null || s.map_y == null) return;
      var icon = L.divIcon({ className: 'lantern-icon', iconSize: [0, 0], html: '<button class="lantern" type="button" aria-label="' + esc(s.lantern_no + ' ' + s.name_ja) + '"><span>' + esc(s.lantern_no) + '</span></button>' });
      var m = L.marker(toLatLng(s.map_x, s.map_y), { icon: icon, keyboard: false, riseOnHover: true });
      m.on('click', function () { go('#/map/' + s.shop_id); });
      m.addTo(map); markers[s.shop_id] = m;
    });
    map.on('zoomend', sizeLanterns); sizeLanterns();
    map.on('click', function () { if (activeId) go('#/map'); });
  }
  // 地図の通り名・目印名（文字は地図画像に入れず、今の言語で重ねる）
  var labelMarkers = [];
  function labelHtml(key) {
    // 繁体字の lm.hotel は「繁体字\n日本語」の2行。2行目は日本語として表示する
    var lines = t(key).split('\n');
    return lines.map(function (x, i) { return '<span lang="' + (i > 0 ? 'ja' : UL) + '">' + esc(x) + '</span>'; }).join('<br>');
  }
  function initMapLabels() {
    getJSON('img/map-labels-portrait.json').then(function (list) {
      list.forEach(function (l) {
        var rot = l.rotate ? ' style="transform:translate(-50%,-50%) rotate(' + l.rotate + 'deg)"' : '';
        var icon = L.divIcon({ className: 'map-label-icon', iconSize: [0, 0], html: '<div class="map-label' + (l.key.indexOf('street.') === 0 ? ' is-street' : '') + '"' + rot + ' data-key="' + esc(l.key) + '">' + labelHtml(l.key) + '</div>' });
        labelMarkers.push(L.marker(toLatLng(l.x, l.y), { icon: icon, interactive: false, keyboard: false }).addTo(map));
      });
    }).catch(function (e) { console.warn(e); });
  }
  function refreshMapLabels() {
    document.querySelectorAll('.map-label').forEach(function (el) { el.innerHTML = labelHtml(el.getAttribute('data-key')); });
  }
  function sizeLanterns() {
    var sc = Math.pow(2, map.getZoom());
    var vis = Math.max(30, 62 * sc);
    var c = map.getContainer().style;
    c.setProperty('--lvis', vis + 'px');
    c.setProperty('--lsz', Math.max(48, vis) + 'px');
    c.setProperty('--lfs', Math.max(14, Math.round(vis * 0.45)) + 'px');
  }
  function updateMarkers() {
    Object.keys(markers).forEach(function (id) {
      var s = BY_ID[id], m = markers[id], el = m.getElement();
      var show = passFilter(s);
      if (show && !map.hasLayer(m)) m.addTo(map);
      if (!show && map.hasLayer(m)) m.remove();
      el = m.getElement(); if (!el) return;
      var b = el.querySelector('.lantern');
      b.classList.toggle('is-closed', todayStatus(s).key === 'closed');
      b.classList.toggle('is-active', id === activeId);
    });
  }
  function openSheet(id) {
    var s = BY_ID[id]; activeId = id; updateMarkers();
    var el = $('#sheet');
    el.innerHTML =
      '<div class="sheet-head">' +
        '<img src="img/shops/' + esc(s.photo) + '" alt="" width="96" height="96">' +
        '<div>' + ja(s.name_ja, 'h2', 'shop-name') + romajiLine(s) +
          '<p class="shop-genre" lang="' + UL + '">' + esc(genreOf(s)) + '</p>' + todayBadge(s) + '</div>' +
        '<button class="sheet-close" type="button" aria-label="' + esc(t('shop.close')) + '">×</button>' +
      '</div>' +
      '<div class="btn-row">' +
        '<a class="btn btn-primary" href="' + esc(routeUrl(s)) + '" target="_blank" rel="noopener">' + ICON.route + zh('shop.route') + '</a>' +
        '<a class="btn" href="#/shop/' + s.shop_id + '">' + zh('shop.detail') + '</a>' +
      '</div>';
    el.hidden = false;
    $('.sheet-close', el).onclick = function () { go('#/map'); };
    if (s.map_x != null) {
      var ll = toLatLng(s.map_x, s.map_y);
      // カードに隠れないよう、提灯を画面の上寄りに
      var p = map.project(ll, map.getZoom()).add([0, el.offsetHeight / 2]);
      map.panTo(map.unproject(p, map.getZoom()), { animate: true });
    }
  }
  function closeSheet() { activeId = null; $('#sheet').hidden = true; if (map) updateMarkers(); }
  function romajiLine(s) {
    var txt = s.name_romaji ? '<span lang="ja-Latn">' + esc(s.name_romaji) + '</span>' : '<span lang="' + UL + '">' + esc(t('shop.romaji_none')) + '</span>';
    var btn = canSpeak() ? ' <button type="button" class="speak" data-speak="' + esc(s.shop_id) + '" aria-label="' + esc(t('shop.speak')) + '" lang="' + UL + '"><span aria-hidden="true">🔊</span></button>' : '';
    return '<p class="shop-romaji">' + txt + btn + '</p>';
  }
  // 店名を日本語の音声で読み上げる（端末内蔵の音声。読みは name_kana、無ければ店名）
  function canSpeak() { return 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window; }
  function speakShop(id) {
    var s = BY_ID[id]; if (!s || !canSpeak()) return;
    var u = new SpeechSynthesisUtterance(s.name_kana || s.name_ja);
    u.lang = 'ja-JP'; u.rate = 0.85;
    var v = speechSynthesis.getVoices().filter(function (x) { return /^ja/i.test(x.lang); })[0];
    if (v) u.voice = v;
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-speak]'); if (!b) return;
    e.preventDefault(); e.stopPropagation(); speakShop(b.getAttribute('data-speak'));
  }, true);

  // ---------- 料理写真の一覧 ----------
  function renderFood() {
    var el = $('#view-food');
    var list = SHOPS.filter(passFilter);
    el.innerHTML =
      '<div class="page-head">' + zh('food.title', null, 'h1') + zh('food.hint', null, 'p') + '</div>' +
      '<div class="food-grid">' + list.map(function (s) {
        var closed = todayStatus(s).key === 'closed';
        return '<a class="food-item' + (closed ? ' is-closed' : '') + '" href="#/shop/' + s.shop_id + '">' +
          '<img src="img/shops/' + esc(s.photo) + '" alt="" loading="lazy" width="300" height="300">' +
          '<span class="no">' + esc(s.lantern_no) + '</span>' +
          (closed ? '<span class="closed-tag">' + esc(t('today.closed')) + '</span>' : '') +
          '<span class="nm" lang="ja">' + esc(s.name_ja) + '</span></a>';
      }).join('') + '</div>';
  }

  // ---------- 店舗詳細 ----------
  function renderShop(r) {
    var s = BY_ID[r.arg]; var el = $('#view-shop');
    if (!s) { go('#/food'); return; }
    var budget = s.budget_night
      ? '<p class="val">' + esc(s.budget_night) + '</p><p class="small muted" lang="' + UL + '">' + esc(t(s.budget_type === '口コミ' ? 'shop.budget_src_review' : 'shop.budget_src_shop')) +
        (s.budget_url ? ' <a class="src-link" href="' + esc(s.budget_url) + '" target="_blank" rel="noopener">' + esc(t('shop.budget_open')) + '</a>' : '') + '</p>'
      : '<p class="val" lang="' + UL + '">' + esc(t('shop.budget_none')) + '</p>';
    var notice = s.uncertain.indexOf('publish') >= 0 ? '<p class="notice" lang="' + UL + '"><strong>' + esc(t('shop.notice')) + '</strong><br>' + esc(t('shop.notice_publish')) + '</p>' : '';
    var lateNote = /^(2[4-9]|3\d)/.test(s.close_time || '') && /\b(2[4-9]|3\d):/.test(s.hours_ja) ? zh('shop.hours_note_late', null, 'p', 'small muted') : '';
    el.innerHTML =
      '<div class="detail-top">' +
        '<img class="detail-photo" src="img/shops/' + esc(s.photo) + '" alt="" width="600" height="600">' +
        '<button class="back-btn" type="button" lang="' + UL + '">‹ ' + esc(t('shop.back')) + '</button>' +
      '</div>' +
      '<div class="wrap">' +
        '<div class="detail-title">' + ja(s.name_ja, 'h1', 'shop-name') + romajiLine(s) +
          '<p class="shop-genre"><span lang="' + UL + '">' + esc(genreOf(s)) + '</span></p>' +
          '<p class="small muted" lang="' + UL + '">' + esc(s.map_x != null ? t('shop.lantern', { n: s.lantern_no }) : t('shop.no_position')) + '</p>' +
          todayBadge(s) +
        '</div>' + notice +
        '<div class="btn-row" style="margin-top:16px">' +
          '<a class="btn btn-primary" href="' + esc(routeUrl(s)) + '" target="_blank" rel="noopener">' + ICON.route + zh('shop.route') + '</a>' +
          (hasPhone(s) ? '<a class="btn" href="' + telHref(s.phone) + '">' + ICON.phone + zh('shop.call') + '</a>'
                       : '<span class="btn" aria-disabled="true" style="opacity:.6">' + zh('shop.no_phone') + '</span>') +
        '</div>' +
        '<div class="info">' +
          '<div class="info-row"><h2>' + zh('shop.hours') + srcBadge(s.hours_source, ['hours_ja', 'open_time', 'close_time'], s) + '</h2>' +
            ja(s.hours_ja || '—', 'p', 'val') + lateNote + '</div>' +
          '<div class="info-row"><h2>' + zh('shop.closed_days') + srcBadge(s.closed_source, ['closed_ja', 'closed_weekdays', 'closed_nth'], s) + '</h2>' +
            '<p class="val" lang="' + UL + '">' + esc(closedZh(s)) + '</p>' +
            '<p class="small muted"><span lang="' + UL + '">' + esc(t('closed.original')) + '</span></p>' + ja(s.closed_ja || '—', 'p', 'small muted') + '</div>' +
          '<div class="info-row"><h2>' + zh('shop.address') + '</h2>' +
            '<div class="addr">' + ja(s.address_ja, 'p', 'val') + '<button class="btn btn-quiet" type="button" data-copy="' + esc(s.address_ja) + '" lang="' + UL + '">' + esc(t('shop.copy')) + '</button></div></div>' +
          '<div class="info-row"><h2>' + zh('shop.budget') + '</h2>' + budget + '</div>' +
        '</div>' +
        '<div class="stack">' +
          '<a class="btn btn-primary" href="#/card/enter?shop=' + s.shop_id + '">' + zh('shop.enter_card') + '</a>' +
          '<a class="btn" href="#/card/this?shop=' + s.shop_id + '">' + zh('shop.order_card') + '</a>' +
        '</div>' +
        '<div class="ask-store">' + zh('shop.ask_in_store', null, 'p') +
          '<a class="btn btn-quiet" href="#/card?shop=' + s.shop_id + '">' + zh('shop.ask_with_card') + '</a></div>' +
      '</div>';
    $('.back-btn', el).onclick = function () { if (history.length > 1) history.back(); else go('#/food'); };
    $('[data-copy]', el).onclick = function (e) { copyText(e.currentTarget.getAttribute('data-copy'), e.currentTarget); };
  }
  function copyText(txt, btn) {
    var done = function () { toast(t('shop.copied')); if (btn) { btn.textContent = t('shop.copied'); setTimeout(function () { btn.textContent = t('shop.copy'); }, 1500); } };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(txt).then(done, fallback); else fallback();
    function fallback() { var ta = document.createElement('textarea'); ta.value = txt; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); done(); } catch (e) { } document.body.removeChild(ta); }
  }

  // ---------- お願いカード ----------
  var CARD_IDS = ['enter', 'first', 'rec', 'this', 'allergy', 'drink', 'pay', 'thanks'];
  var CARD_TAB = { enter: 'card.tab.enter', first: 'card.tab.first', rec: 'card.tab.order', 'this': 'card.tab.order', allergy: 'card.tab.allergy', drink: 'card.tab.drink', pay: 'card.tab.pay', thanks: 'card.tab.thanks' };
  var VARIANTS = { first: ['first', 'first2'], pay: ['pay', 'paycard', 'split'], thanks: ['thanks', 'again'] };
  var ALLERGY = ['raw', 'shrimp', 'crab', 'shellfish', 'squid', 'beef', 'pork', 'chicken', 'egg', 'dairy', 'soba', 'peanut', 'wasabi'];
  var DRINKS = ['beer', 'highball', 'lemonsour', 'sake', 'oolong', 'water'];
  var cardIdx = 0;
  function renderCards(r) {
    if (r.q.shop && BY_ID[r.q.shop]) state.cardShop = r.q.shop;
    var el = $('#view-card');
    if (!el.dataset.done) {
      el.innerHTML = '<h1 class="sr-only" lang="' + UL + '">' + esc(t('card.title')) + '</h1><div class="cards" id="cards"></div>' +
        '<div class="card-nav"><button type="button" id="cprev" aria-label="' + esc(t('card.prev')) + '">‹</button>' +
        '<div class="card-tabs" id="ctabs"></div>' +
        '<button type="button" id="cnext" aria-label="' + esc(t('card.next')) + '">›</button></div>';
      var tabsSeen = {};
      $('#ctabs').innerHTML = CARD_IDS.map(function (id, i) {
        var k = CARD_TAB[id]; if (tabsSeen[k]) return ''; tabsSeen[k] = 1;
        return '<button type="button" data-i="' + i + '" lang="' + UL + '">' + esc(t(k)) + '</button>';
      }).join('');
      $('#ctabs').onclick = function (e) { var b = e.target.closest('button'); if (b) scrollToCard(+b.getAttribute('data-i')); };
      $('#cprev').onclick = function () { scrollToCard(Math.max(0, cardIdx - 1)); };
      $('#cnext').onclick = function () { scrollToCard(Math.min(CARD_IDS.length - 1, cardIdx + 1)); };
      var sc = $('#cards'), tm;
      sc.addEventListener('scroll', function () { clearTimeout(tm); tm = setTimeout(function () { cardIdx = Math.round(sc.scrollLeft / sc.clientWidth); markTab(); }, 60); }, { passive: true });
      sc.addEventListener('click', onCardClick);
      el.dataset.done = '1';
    }
    $('#cards').innerHTML = CARD_IDS.map(cardHtml).join('');
    var start = CARD_IDS.indexOf(r.arg);
    requestAnimationFrame(function () { scrollToCard(start >= 0 ? start : cardIdx, true); });
    requestWake();
  }
  function scrollToCard(i, instant) {
    var sc = $('#cards'); cardIdx = i;
    sc.scrollTo({ left: i * sc.clientWidth, behavior: instant ? 'auto' : 'smooth' });
    markTab();
  }
  function markTab() {
    var k = CARD_TAB[CARD_IDS[cardIdx]];
    document.querySelectorAll('#ctabs button').forEach(function (b) {
      var on = CARD_TAB[CARD_IDS[+b.getAttribute('data-i')]] === k;
      b.setAttribute('aria-current', on ? 'true' : 'false');
      if (on && b.scrollIntoView) b.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    });
  }
  function shopFor() {
    var s = state.cardShop && BY_ID[state.cardShop];
    return s ? '<p class="shopfor"><span lang="' + UL + '">' + esc(t('card.shop_for')) + '</span><span lang="ja">' + esc(s.name_ja) + '</span></p>' : '';
  }
  // 大きな日本語＋旅行者向けの小さな訳（tr：英語表示なら英語、それ以外は繁体字）。日本語表示のときは訳である旨の注記を添える
  function say(jaText, zhText, zhExtra) {
    return '<p class="say" lang="ja">' + esc(jaText) + '</p><p class="zh" lang="' + trLang() + '">' + esc(zhText) + '</p>' +
      (zhExtra ? '<p class="zh" lang="' + trLang() + '">' + esc(zhExtra) + '</p>' : '') + zhNote();
  }
  function zhNote(cls) { return LANG === 'ja' ? '<p class="' + (cls || 'zh-note') + '" lang="ja">' + esc(t('card.zh_note')) + '</p>' : ''; }
  function variantBtns(id) {
    var cur = state.variant[id] || VARIANTS[id][0];
    return '<div class="opts">' + VARIANTS[id].map(function (v) {
      return '<button type="button" class="opt" data-act="variant" data-card="' + id + '" data-v="' + v + '" aria-pressed="' + (v === cur) + '" lang="' + UL + '">' + esc(t('card.' + v + '.zh')) + '</button>';
    }).join('') + '</div>';
  }
  function cardHtml(id) {
    var body = '', ctr = '';
    if (id === 'enter') {
      body = shopFor() + say(j('card.enter', { n: state.people }), tr('card.enter.zh', { n: state.people }));
      ctr = '<div class="stepper"><button type="button" data-act="minus" aria-label="' + esc(t('card.minus')) + '">−</button>' +
        '<output lang="' + UL + '">' + esc(t('card.count', { n: state.people })) + '</output>' +
        '<button type="button" data-act="plus" aria-label="' + esc(t('card.plus')) + '">＋</button></div>';
    } else if (VARIANTS[id]) {
      var v = state.variant[id] || VARIANTS[id][0];
      body = say(j('card.' + v), tr('card.' + v + '.zh'));
      ctr = variantBtns(id);
    } else if (id === 'rec') {
      body = shopFor() + say(j('card.rec'), tr('card.rec.zh'));
    } else if (id === 'this') {
      var s = state.cardShop && BY_ID[state.cardShop];
      body = shopFor() + (s ? '<img class="photo" src="img/shops/' + esc(s.photo) + '" alt="">' : '') + say(j('card.this'), tr('card.this.zh')) +
        (s ? '' : zh('card.this.nophoto', null, 'p', 'small muted'));
    } else if (id === 'allergy') {
      var items = state.allergy.map(function (a) { return j('allergy.' + a); }).join(j('allergy.sep'));
      var itemsZh = state.allergy.map(function (a) { return tr('allergy.' + a); }).join(tr('closed.sep'));
      body = items ? say(j('card.allergy', { items: items }), tr('card.allergy.zh'), itemsZh) : say(j('card.allergy.empty'), tr('card.allergy.zh'));
      ctr = zh('card.allergy.pick', null, 'p', 'small muted') + '<div class="opts">' + ALLERGY.map(function (a) {
        return '<button type="button" class="opt" data-act="allergy" data-v="' + a + '" aria-pressed="' + (state.allergy.indexOf(a) >= 0) + '" lang="' + UL + '">' + esc(t('allergy.' + a)) + '</button>';
      }).join('') + '</div>';
    } else if (id === 'drink') {
      var drinkTr = LANG === 'en'
        ? tr('card.drink.zh') + ' (' + tr('drink.' + state.drink) + ' ' + tr('card.drink.count', { n: state.drinkN }) + ')'
        : tr('card.drink.zh') + '（' + tr('drink.' + state.drink) + '・' + tr('card.drink.count', { n: state.drinkN }) + '）';
      body = say(j('card.drink', { item: j('drink.' + state.drink), n: state.drinkN }), drinkTr);
      ctr = '<div class="opts">' + DRINKS.map(function (d) {
        return '<button type="button" class="opt" data-act="drink" data-v="' + d + '" aria-pressed="' + (state.drink === d) + '" lang="' + UL + '">' + esc(t('drink.' + d)) + '</button>';
      }).join('') + '</div>' +
        '<div class="stepper"><button type="button" data-act="dminus" aria-label="−">−</button><output lang="' + UL + '">' + esc(t('card.drink.count', { n: state.drinkN })) + '</output><button type="button" data-act="dplus" aria-label="＋">＋</button></div>';
    }
    return '<section class="acard" data-card="' + id + '" aria-roledescription="card">' + body + (ctr ? '<div class="controls">' + ctr + '</div>' : '') + '</section>';
  }
  function onCardClick(e) {
    var b = e.target.closest('[data-act]'); if (!b) return;
    var act = b.getAttribute('data-act'), v = b.getAttribute('data-v'), id;
    if (act === 'minus') { state.people = Math.max(1, state.people - 1); id = 'enter'; }
    else if (act === 'plus') { state.people = Math.min(20, state.people + 1); id = 'enter'; }
    else if (act === 'variant') { id = b.getAttribute('data-card'); state.variant[id] = v; }
    else if (act === 'allergy') { var i = state.allergy.indexOf(v); if (i >= 0) state.allergy.splice(i, 1); else state.allergy.push(v); id = 'allergy'; }
    else if (act === 'drink') { state.drink = v; id = 'drink'; }
    else if (act === 'dminus') { state.drinkN = Math.max(1, state.drinkN - 1); id = 'drink'; }
    else if (act === 'dplus') { state.drinkN = Math.min(9, state.drinkN + 1); id = 'drink'; }
    var sec = document.querySelector('.acard[data-card="' + id + '"]');
    var tmp = document.createElement('div'); tmp.innerHTML = cardHtml(id);
    sec.innerHTML = tmp.firstChild.innerHTML;
  }

  // 画面を消さない（使えない端末では何もしない）
  var wake = null;
  function requestWake() {
    try {
      if (!('wakeLock' in navigator) || wake) return;
      navigator.wakeLock.request('screen').then(function (w) { wake = w; w.addEventListener('release', function () { wake = null; }); }).catch(function () { });
    } catch (e) { }
  }
  function releaseWake() { try { if (wake) wake.release(); } catch (e) { } wake = null; }
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible' && current === 'card') requestWake(); });

  // ---------- 回飯店 ----------
  function renderBack() {
    var el = $('#view-back'); if (el.dataset.done) return;
    var addr = j('hotel.address');
    var tel = j('hotel.tel');
    var manners = ['otoshi', 'seat', 'smoke', 'order', 'pay'].map(function (k) {
      return '<article>' + zh('manners.' + k + '.title', null, 'h3') + zh('manners.' + k + '.body', null, 'p') +
        (k === 'order' ? ja(j('manners.call'), 'p', 'ja-say') : '') + '</article>';
    }).join('');
    el.innerHTML =
      '<div class="wrap">' +
        zh('back.title', null, 'h1') +
        '<a class="btn btn-primary" style="min-height:60px;font-size:18px" href="' + esc(hotelRouteUrl()) + '" target="_blank" rel="noopener">' + ICON.route + zh('back.route') + '</a>' +
        '<section class="sec">' + zh('back.taxi_title', null, 'h2') +
          '<div class="taxi">' +
            ja(j('hotel.name'), 'p', 'hotel') +
            (addr ? ja(j('hotel.postal'), 'p', 'tel') + ja(addr, 'p', 'address') : zh('back.address_unconfirmed', null, 'p', 'address')) +
            (tel ? ja('TEL ' + tel, 'p', 'tel') : '') +
            ja(j('back.taxi'), 'p', 'say') +
            '<p class="zh" lang="' + trLang() + '">' + esc(tr('back.taxi_zh')) + '</p>' + zhNote('zh-note taxi-note') +
          '</div>' +
        '</section>' +
        '<section class="sec">' + zh('back.help_title', null, 'h2') +
          '<div class="help">' +
            '<a href="tel:110"><span lang="' + UL + '">' + esc(t('back.police')) + '</span><strong>110</strong></a>' +
            '<a href="tel:119"><span lang="' + UL + '">' + esc(t('back.ambulance')) + '</span><strong>119</strong></a>' +
            (tel ? '<a href="' + telHref(tel) + '"><span lang="' + UL + '">' + esc(t('back.hotel_tel')) + '</span><strong style="font-size:20px">' + esc(tel) + '</strong></a>' : '') +
          '</div>' + zh('back.help_note', null, 'p', 'small muted') +
        '</section>' +
        '<section class="sec">' + zh('back.manners_title', null, 'h2') + zh('back.manners_note', null, 'p', 'muted') +
          '<div class="manners">' + manners + '</div>' +
        '</section>' +
      '</div>';
    el.dataset.done = '1';
  }

  // ---------- 起動 ----------
  function getJSON(u) { return fetch(u).then(function (r) { if (!r.ok) throw new Error(u + ' ' + r.status); return r.json(); }); }
  function applyStaticI18n() {
    document.title = t('site.title');
    var md = document.querySelector('meta[name="description"]');
    if (!md) { md = document.createElement('meta'); md.name = 'description'; document.head.appendChild(md); }
    md.content = t('site.description');
    document.querySelectorAll('[data-i18n]').forEach(function (el) { el.textContent = t(el.getAttribute('data-i18n')); el.setAttribute('lang', UL); });
  }

  // ---------- 言語 ----------
  function normLang(v) { v = String(v || '').toLowerCase(); return v === 'ja' ? 'ja' : v === 'en' ? 'en' : (v === 'zh' || v === 'zh-tw' || v === 'zh-hant-tw') ? 'zh' : null; }
  // 端末の言語から決める：中国語（簡体字の端末も含む）→繁体字、日本語→日本語、それ以外→英語
  function deviceLang() {
    var list = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ''];
    for (var i = 0; i < list.length; i++) {
      var l = String(list[i] || '').toLowerCase();
      if (/^zh/.test(l)) return 'zh';
      if (/^ja/.test(l)) return 'ja';
      if (/^en/.test(l)) return 'en';
    }
    return 'en';
  }
  // 言語ごとの URL のフォルダ名（jp/ zh/ en/）。ページの言語は <html data-lang> で固定
  var LANG_DIR = { ja: 'jp', zh: 'zh', en: 'en' };
  var FIXED_LANG = normLang(document.documentElement.getAttribute('data-lang'));
  function initialLang() {
    if (FIXED_LANG) { try { localStorage.setItem(LANG_KEY, FIXED_LANG); } catch (e) { } return FIXED_LANG; }
    var fromUrl = null;
    try { fromUrl = normLang(new URLSearchParams(location.search).get('lang')); } catch (e) { }
    if (fromUrl) { try { localStorage.setItem(LANG_KEY, fromUrl); } catch (e) { } return fromUrl; }
    try { return normLang(localStorage.getItem(LANG_KEY)) || deviceLang(); } catch (e) { return deviceLang(); }
  }
  function useLang(l) {
    LANG = l === 'ja' || l === 'en' ? l : 'zh';
    UI = { zh: ZH, ja: JAUI, en: EN }[LANG];
    UL = { zh: 'zh-Hant-TW', ja: 'ja', en: 'en' }[LANG];
    document.documentElement.setAttribute('lang', UL);
  }
  function renderLangSwitch() {
    var el = document.getElementById('langsw');
    if (!el) {
      el = document.createElement('div'); el.id = 'langsw'; el.className = 'langsw'; el.setAttribute('role', 'group');
      document.body.insertBefore(el, document.getElementById('main'));
      el.addEventListener('click', function (e) { var b = e.target.closest('button[data-lang]'); if (b) setLang(b.getAttribute('data-lang')); });
    }
    el.setAttribute('aria-label', t('lang.label'));
    el.innerHTML = [['zh', 'zh-Hant-TW', '繁中'], ['ja', 'ja', '日本語'], ['en', 'en', 'EN']].map(function (x) {
      return '<button type="button" data-lang="' + x[0] + '" lang="' + x[1] + '" aria-pressed="' + (LANG === x[0]) + '">' + x[2] + '</button>';
    }).join('');
  }
  function setLang(l) {
    l = normLang(l) || 'zh';
    try { localStorage.setItem(LANG_KEY, l); } catch (e) { }
    // 言語ごとの URL のページでは、その言語の URL へ移る（?entry=hotel などと #/画面 は引き継ぐ）
    if (FIXED_LANG) {
      if (l === FIXED_LANG) return;
      var to = new URL(LANG_DIR[l] + '/', document.baseURI);
      var q = new URLSearchParams(location.search); q.delete('lang');
      to.search = q.toString(); to.hash = location.hash;
      location.href = to.href;
      return;
    }
    // URL の ?lang= は外す（再読み込みしても今の選択が残るように）
    try {
      var u = new URL(location.href);
      if (u.searchParams.has('lang')) { u.searchParams.delete('lang'); history.replaceState(history.state, '', u.pathname + u.search + u.hash); }
    } catch (e) { }
    if (l === LANG) return;
    useLang(l);
    applyStaticI18n();
    renderChips();
    renderLangSwitch();
    ['home', 'food', 'card', 'back'].forEach(function (v) { $('#view-' + v).dataset.done = ''; });
    var hint = $('.map-hint'); if (hint) { hint.textContent = t('map.hint'); hint.setAttribute('lang', UL); }
    refreshMapLabels();
    route();
  }
  function boot() {
    // ホテルのフロント用の入口（?entry=hotel）から来た人には予約ボタンを控えめにする（以後の画面でも保つ）
    try {
      if (new URLSearchParams(location.search).get('entry') === 'hotel') document.documentElement.setAttribute('data-entry', 'hotel');
      if (document.documentElement.getAttribute('data-entry') === 'hotel') localStorage.setItem('yg_entry', 'hotel');
      else if (localStorage.getItem('yg_entry') === 'hotel') document.documentElement.setAttribute('data-entry', 'hotel');
    } catch (e) { }
    var lang0 = initialLang();
    // 日本語・英語の画面文言はその言語の表示のときに使う。読めなくても繁体字で動くようにする
    var jaUi = getJSON('i18n/ja-ui.json').catch(function (e) { console.warn(e); return {}; });
    var enUi = getJSON('i18n/en.json').catch(function (e) { console.warn(e); return {}; });
    Promise.all([getJSON('i18n/zh-TW.json'), getJSON('i18n/ja.json'), getJSON('data/shops.json'), getJSON('data/positions.json'), jaUi, enUi])
      .then(function (res) {
        ZH = res[0]; JA = res[1]; JAUI = res[4]; EN = res[5];
        useLang(lang0);
        var pos = res[3];
        SHOPS = res[2].filter(function (s) { return s.publish !== '非公開'; }).map(function (s) {
          var p = pos[s.shop_id] || {};
          s.map_x = p.map_x != null ? p.map_x : (s.map_x != null && s.map_x !== '' ? +s.map_x : null);
          s.map_y = p.map_y != null ? p.map_y : (s.map_y != null && s.map_y !== '' ? +s.map_y : null);
          // 位置データは横向き地図（3000×1429）の座標。縦向き地図（北が上）に変換する
          if (s.map_x != null && s.map_y != null) { var ox = s.map_x; s.map_x = SRC_H - s.map_y; s.map_y = ox; }
          s.photo = p.photo || s.photo || (s.shop_id + '.jpg');
          s.uncertain = Array.isArray(s.uncertain) ? s.uncertain : splitList(s.uncertain);
          s.groups = groupsOf(s);
          return s;
        });
        SHOPS.forEach(function (s) { BY_ID[s.shop_id] = s; });
        applyStaticI18n();
        renderChips();
        renderLangSwitch();
        window.addEventListener('hashchange', route);
        route();
      })
      .catch(function (e) { console.error(e); document.getElementById('main').innerHTML = '<p class="wrap" lang="' + UL + '">' + esc(ZH['common.error'] || 'Error') + '</p>'; });

    if ('serviceWorker' in navigator) {
      window.addEventListener('load', function () {
        // www.yanagawa.one/guide では末尾の「/」が外されるので、範囲を「/guide」（末尾なし）にする。
        // それには sw.js に Service-Worker-Allowed ヘッダーが要る（_headers）。付かない環境では既定の範囲で登録する
        var base = new URL('.', document.baseURI).pathname;
        var scope = base.length > 1 ? base.replace(/\/$/, '') : base;
        navigator.serviceWorker.register('sw.js', { scope: scope })
          .catch(function () { return navigator.serviceWorker.register('sw.js'); })
          .catch(function (e) { console.warn('SW', e); });
      });
    }
  }
  // <base href="/guide/"> の下では href="#/map" が「/guide/#/map」への移動（再読み込み）になるので、ハッシュだけ変える
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a) return;
    e.preventDefault(); go(a.getAttribute('href'));
  });
  // テスト用に一部を公開
  // t：キー（例 'street.chuo', 'lm.hotel'）を渡すと今の言語の文字を返す。lang：今の lang 属性の値
  window.__yg = { todayStatus: todayStatus, serviceDay: serviceDay, routeUrl: routeUrl, shops: function () { return SHOPS; },
    t: function (k, v) { return t(k, v); }, lang: function () { return UL; }, setLang: setLang };
  boot();
})();
