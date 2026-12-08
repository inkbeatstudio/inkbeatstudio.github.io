/* Спільна логіка застосунків InkBeat Dub Studio і InkBeat Promo Studio:
   версія й файли з GitHub Releases, кнопки завантаження під систему відвідувача,
   знімки екрана потрібною мовою, збільшення знімків і блок «Що нового».
   Розмітка:
     data-rel="dub:win"        посилання на файл (win, mac, macIntel, linux, deb, android, portable, auto, all)
     data-rel-ver="dub"        «Версія X» або «Скоро»
     data-rel-state="promo"    отримує клас is-released / is-soon
     img data-pshot="dub/mixer"  public/dub/mixer-uk.webp або -en.webp
     data-rel-news="dub"       список новин з опису останнього релізу */
(function () {
  'use strict';

  const APPS = {
    dub: {
      repo: 'inkbeatstudio/inkbeat-dub-studio',
      name: 'INKBEAT DUB STUDIO',
      fallback: '0.5.1',
      files: v => ({
        win: `INKBEAT-DUB-STUDIO-Setup-${v}.exe`,
        mac: `INKBEAT-DUB-STUDIO-${v}-mac-arm64.dmg`,
        macIntel: `INKBEAT-DUB-STUDIO-${v}-mac-x64.dmg`,
        linux: `INKBEAT-DUB-STUDIO-${v}-linux-x86_64.AppImage`,
        deb: `inkbeat-dub-studio_${v}_amd64.deb`,
        android: `INKBEAT-DUB-STUDIO-${v}.apk`
      })
    },
    promo: {
      repo: 'inkbeatstudio/inkbeat-promo-studio',
      name: 'InkBeat Promo Studio',
      fallback: null, // першого випуску ще немає: кнопки покажуть «Скоро», доки він не з'явиться
      files: v => ({
        win: `InkBeat-Promo-Studio-Setup-${v}.exe`,
        portable: `InkBeat-Promo-Studio-Portable-${v}.zip`,
        android: `InkBeat-Promo-Studio-${v}.apk`
      })
    }
  };

  const TXT = {
    uk: {
      win: 'Завантажити для Windows', mac: 'Завантажити для macOS', linux: 'Завантажити для Linux',
      android: 'Завантажити для Android', other: 'Завантажити', soon: 'Скоро',
      version: v => `Версія ${v}`, soonVersion: 'Перший випуск — незабаром'
    },
    en: {
      win: 'Download for Windows', mac: 'Download for macOS', linux: 'Download for Linux',
      android: 'Download for Android', other: 'Download', soon: 'Coming soon',
      version: v => `Version ${v}`, soonVersion: 'First release coming soon'
    }
  };

  function lang() {
    try { return localStorage.getItem('lang') === 'en' ? 'en' : 'uk'; } catch (e) { return 'uk'; }
  }
  function detectOs() {
    const ua = navigator.userAgent || '';
    const p = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || '';
    if (/android/i.test(ua)) return 'android';
    if (/iphone|ipad|ipod/i.test(ua)) return 'ios';
    if (/win/i.test(p) || /windows/i.test(ua)) return 'win';
    if (/mac/i.test(p) || /mac os/i.test(ua)) return 'mac';
    if (/linux|x11/i.test(p) || /linux/i.test(ua)) return 'linux';
    return 'other';
  }
  function rootPath() {
    const s = document.currentScript || document.querySelector('script[src*="app-release.js"]');
    const src = s ? s.getAttribute('src') : 'js/app-release.js';
    return src.replace(/js\/app-release\.js.*$/, '');
  }
  const ROOT = rootPath();
  const OS = detectOs();

  function vnum(v) { return String(v || '0').split('.').map(x => parseInt(x, 10) || 0); }
  function newer(a, b) {
    const x = vnum(a), y = vnum(b);
    for (let i = 0; i < Math.max(x.length, y.length); i++) { if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); }
    return false;
  }

  const releases = {};
  function load(id) {
    const app = APPS[id];
    if (!app) return Promise.resolve(null);
    if (releases[id]) return releases[id];
    const key = 'inkbeat.release.' + id;
    try {
      const c = JSON.parse(sessionStorage.getItem(key) || 'null');
      if (c && Date.now() - c.t < 600000) { releases[id] = Promise.resolve(c.r); return releases[id]; }
    } catch (e) {}
    releases[id] = fetch(`https://api.github.com/repos/${app.repo}/releases/latest`, { headers: { Accept: 'application/vnd.github+json' } })
      .then(r => r.ok ? r.json() : null)
      .then(j => {
        const r = j && j.tag_name ? {
          v: j.tag_name.replace(/^v/, ''), tag: j.tag_name, body: j.body || '',
          assets: (j.assets || []).map(a => ({ name: a.name, url: a.browser_download_url }))
        } : null;
        try { sessionStorage.setItem(key, JSON.stringify({ t: Date.now(), r })); } catch (e) {}
        return r;
      })
      .catch(() => null);
    return releases[id];
  }

  const state = {};
  function resolve(id, rel) {
    const app = APPS[id];
    let v = app.fallback, tag = app.fallback ? 'v' + app.fallback : null, assets = null;
    if (rel && rel.v && (!v || !newer(v, rel.v))) { v = rel.v; tag = rel.tag; assets = rel.assets; }
    const urls = {};
    if (v) {
      const names = app.files(v);
      Object.keys(names).forEach(k => {
        const hit = assets && assets.find(a => a.name === names[k]);
        if (hit) urls[k] = hit.url;
        else if (!assets || !assets.length) urls[k] = `https://github.com/${app.repo}/releases/download/${tag}/${names[k]}`;
      });
    }
    state[id] = { v, urls, body: rel && rel.v === v ? rel.body : '' };
  }

  function autoKind(id) {
    const u = state[id].urls;
    if (OS === 'mac' && u.mac) return 'mac';
    if (u[OS]) return OS;
    return null;
  }

  function apply() {
    const L = TXT[lang()];
    document.querySelectorAll('[data-rel]').forEach(a => {
      const [id, kind] = a.dataset.rel.split(':');
      const s = state[id];
      if (!s) return;
      const app = APPS[id];
      const label = a.querySelector('[data-dl-label]');
      let url = null, k = kind;
      if (kind === 'all') url = `https://github.com/${app.repo}/releases`;
      else if (kind === 'repo') url = `https://github.com/${app.repo}`;
      else if (kind === 'auto') { k = autoKind(id); url = k ? s.urls[k] : null; }
      else url = s.urls[kind] || null;
      const soon = !s.v;
      a.classList.toggle('is-soon', soon && kind !== 'all' && kind !== 'repo');
      if (url) a.href = url;
      else a.href = a.dataset.relFallback || (soon ? `https://github.com/${app.repo}` : '#download');
      if (label && kind === 'auto') label.textContent = soon ? L.soon : (k ? L[k] : L.other);
    });
    document.querySelectorAll('[data-rel-ver]').forEach(el => {
      const s = state[el.dataset.relVer];
      if (s) el.textContent = s.v ? L.version(s.v) : L.soonVersion;
    });
    document.querySelectorAll('[data-rel-state]').forEach(el => {
      const s = state[el.dataset.relState];
      if (!s) return;
      el.classList.toggle('is-released', !!s.v);
      el.classList.toggle('is-soon', !s.v);
    });
    document.querySelectorAll('[data-os-card]').forEach(c => c.classList.toggle('is-current', c.dataset.osCard === OS));
    document.querySelectorAll('img[data-pshot]').forEach(img => {
      const want = `${ROOT}public/${img.dataset.pshot}-${lang()}.webp`;
      if (img.getAttribute('src') !== want) img.setAttribute('src', want);
    });
    renderNews();
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  const TICK = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 4.5 4.5L19 7"/></svg>';
  function renderNews() {
    document.querySelectorAll('[data-rel-news]').forEach(list => {
      const s = state[list.dataset.relNews];
      if (!list.dataset.static) list.dataset.static = list.innerHTML;
      const items = (s && s.body ? s.body : '').split(/\r?\n/).map(x => x.trim())
        .filter(x => /^[-*•]\s+/.test(x)).slice(0, 10)
        .map(x => x.replace(/^[-*•]\s+/, '').replace(/\*\*([^*]+)\*\*/g, '$1').replace(/`([^`]+)`/g, '$1').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1'));
      // Описи релізів пишуться українською, тому англійською лишаються перекладені пункти зі сторінки
      if (items.length && lang() === 'uk') list.innerHTML = items.map(x => `<li>${TICK}<span>${esc(x)}</span></li>`).join('');
      else if (list.innerHTML !== list.dataset.static) {
        list.innerHTML = list.dataset.static;
        if (typeof t === 'function') list.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.getAttribute('data-i18n')); });
      }
    });
  }

  function lightbox() {
    const box = document.getElementById('ap-lightbox');
    if (!box || box.dataset.ready) return;
    box.dataset.ready = '1';
    const img = box.querySelector('img');
    const close = () => { box.hidden = true; document.body.style.overflow = ''; };
    document.querySelectorAll('img.shot').forEach(s => {
      s.tabIndex = 0;
      s.setAttribute('role', 'button');
      const open = () => {
        if (window.innerWidth < 700) return;
        img.src = s.currentSrc || s.src;
        img.alt = s.alt;
        box.hidden = false;
        document.body.style.overflow = 'hidden';
      };
      s.addEventListener('click', open);
      s.addEventListener('keydown', e => { if (e.key === 'Enter') open(); });
    });
    box.addEventListener('click', close);
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !box.hidden) close(); });
  }

  function used() {
    const ids = new Set();
    document.querySelectorAll('[data-rel],[data-rel-ver],[data-rel-state],[data-rel-news]').forEach(el => {
      const v = el.dataset.rel || el.dataset.relVer || el.dataset.relState || el.dataset.relNews;
      ids.add(v.split(':')[0]);
    });
    return [...ids].filter(id => APPS[id]);
  }

  function start() {
    const ids = used();
    ids.forEach(id => resolve(id, null));
    apply();
    lightbox();
    ids.forEach(id => load(id).then(rel => { resolve(id, rel); apply(); }));
  }

  window.InkBeatReleases = { APPS, load, apply, os: OS };
  document.addEventListener('click', e => {
    if (e.target.closest && e.target.closest('.lang-toggle')) setTimeout(apply, 0);
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
