/* 入口（言語を選ぶページ）
 * ・各言語のボタンに ?entry=hotel などのクエリと #/画面 を引き継ぐ
 * ・旧リンク ?lang=ja|zh|en はその言語のページへそのまま移る
 * ・端末の言語（前回選んだ言語があればそれ）のボタンを目立たせる。自動では移動しない
 */
(function () {
  'use strict';
  var DIR = { ja: 'jp', zh: 'zh', en: 'en' };
  function norm(v) { v = String(v || '').toLowerCase(); return v === 'ja' || v === 'jp' ? 'ja' : v === 'en' ? 'en' : /^zh/.test(v) ? 'zh' : null; }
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

  var q = new URLSearchParams(location.search);
  var asked = norm(q.get('lang'));
  q.delete('lang');
  var rest = (q.toString() ? '?' + q.toString() : '') + location.hash;
  if (asked) { location.replace(new URL(DIR[asked] + '/' + rest, document.baseURI).href); return; }

  var saved = null;
  try { saved = norm(localStorage.getItem('yg_lang')); } catch (e) { }
  var pick = saved || deviceLang();
  document.querySelectorAll('.lang-btn').forEach(function (a) {
    a.setAttribute('href', DIR[a.getAttribute('data-code')] + '/' + rest);
    if (a.getAttribute('data-code') === pick) a.classList.add('is-suggested');
  });

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      // app.js と同じ範囲（末尾の「/」なし）で登録する
      var base = new URL('.', document.baseURI).pathname;
      var scope = base.length > 1 ? base.replace(/\/$/, '') : base;
      navigator.serviceWorker.register('sw.js', { scope: scope })
        .catch(function () { return navigator.serviceWorker.register('sw.js'); })
        .catch(function (e) { console.warn('SW', e); });
    });
  }
})();
