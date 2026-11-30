(function () {
  'use strict';

  const REPO = 'inkbeatstudio/InkBeat_studio';
  const REL = `https://github.com/${REPO}/releases`;
  const DL = {
    win: `${REL}/latest/download/InkBeat-Setup-Windows.exe`,
    winFull: `${REL}/latest/download/InkBeat-Setup-Windows-Full.exe`,
    mac: `${REL}/latest/download/InkBeat-macOS.zip`,
    linux: `${REL}/latest/download/InkBeat-Setup-Linux.run`,
    all: REL
  };
  const FALLBACK_VERSION = '3.16.1';
  const TXT = {
    uk: {
      win: 'Завантажити для Windows', mac: 'Завантажити для macOS', linux: 'Завантажити для Linux', other: 'Завантажити InkBeat',
      version: v => `Версія ${v}`,
      promoLabel: 'Застосунок InkBeat', promoTitle: 'Хочеш більше, ніж онлайн-інструмент?',
      promoText: 'Безкоштовна програма для комп\'ютера: розбір пісні на доріжки й ноти, біти з нуля, запис вокалу, мікшер, мастеринг і відео — усе в одному місці, без реєстрації.',
      promoMore: 'Детальніше', promoDl: 'Завантажити безкоштовно'
    },
    en: {
      win: 'Download for Windows', mac: 'Download for macOS', linux: 'Download for Linux', other: 'Download InkBeat',
      version: v => `Version ${v}`,
      promoLabel: 'InkBeat app', promoTitle: 'Want more than an online tool?',
      promoText: 'A free desktop app: split a song into tracks and notes, make beats from scratch, record vocals, mix, master and make videos — all in one place, no sign-up.',
      promoMore: 'Learn more', promoDl: 'Download for free'
    }
  };

  function lang() {
    try { return localStorage.getItem('lang') === 'en' ? 'en' : 'uk'; } catch (e) { return 'uk'; }
  }
  function os() {
    const ua = navigator.userAgent || '';
    const p = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || '';
    if (/android|iphone|ipad|ipod/i.test(ua)) return 'other';
    if (/win/i.test(p) || /windows/i.test(ua)) return 'win';
    if (/mac/i.test(p) || /mac os/i.test(ua)) return 'mac';
    if (/linux|x11/i.test(p) || /linux/i.test(ua)) return 'linux';
    return 'other';
  }
  function base() {
    const s = document.currentScript || document.querySelector('script[src*="inkbeat-app.js"]');
    const src = s ? s.getAttribute('src') : 'js/inkbeat-app.js';
    return src.replace(/js\/inkbeat-app\.js.*$/, '');
  }
  const ROOT = base();
  const OS = os();

  function applyDownloads() {
    const L = TXT[lang()];
    document.querySelectorAll('[data-dl]').forEach(a => {
      const kind = a.dataset.dl;
      if (kind === 'auto') {
        a.href = OS === 'other' ? ROOT + 'pages/app.html#download' : DL[OS];
        const label = a.querySelector('[data-dl-label]');
        if (label) label.textContent = L[OS];
      } else if (DL[kind]) {
        a.href = DL[kind];
      }
    });
    document.querySelectorAll('[data-os-card]').forEach(c => c.classList.toggle('is-current', c.dataset.osCard === OS));
  }
  function applyShots() {
    const l = lang();
    document.querySelectorAll('img[data-shot]').forEach(img => {
      const want = `${ROOT}public/app/${img.dataset.shot}-${l}.webp`;
      if (img.getAttribute('src') !== want) img.setAttribute('src', want);
    });
  }
  let version = null;
  let pending = null;
  function vnum(v) { return String(v || '0').split('.').map(x => parseInt(x, 10) || 0); }
  function newer(a, b) {
    const x = vnum(a), y = vnum(b);
    for (let i = 0; i < Math.max(x.length, y.length); i++) { if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); }
    return false;
  }
  function applyVersion() {
    const L = TXT[lang()];
    const shown = version && newer(version, FALLBACK_VERSION) ? version : FALLBACK_VERSION;
    document.querySelectorAll('[data-app-version]').forEach(el => { el.textContent = L.version(shown); });
  }
  function loadVersion() {
    if (pending) return pending;
    pending = loadVersionNow();
    return pending;
  }
  function loadVersionNow() {
    try {
      const c = JSON.parse(sessionStorage.getItem('inkbeat.release') || 'null');
      if (c && Date.now() - c.t < 600000 && !newer(FALLBACK_VERSION, c.v)) { version = c.v; window.__inkbeatRelease = c; applyVersion(); return Promise.resolve(c); }
    } catch (e) {}
    return fetch(`https://api.github.com/repos/${REPO}/releases/latest`, { headers: { Accept: 'application/vnd.github+json' } })
      .then(r => r.ok ? r.json() : null)
      .then(j => {
        if (!j || !j.tag_name) return null;
        const c = { t: Date.now(), v: j.tag_name.replace(/^v/, ''), date: j.published_at, body: j.body || '' };
        version = c.v;
        window.__inkbeatRelease = c;
        try { sessionStorage.setItem('inkbeat.release', JSON.stringify(c)); } catch (e) {}
        applyVersion();
        return c;
      })
      .catch(() => null);
  }
  function promo() {
    const host = document.querySelector('[data-app-promo]');
    if (!host) return;
    const L = TXT[lang()];
    host.innerHTML = `<div class="app-promo">
      <div class="app-promo-text">
        <div class="app-promo-label"><span class="app-promo-dot"></span>${L.promoLabel}</div>
        <h3>${L.promoTitle}</h3>
        <p>${L.promoText}</p>
        <div class="app-promo-btns">
          <a class="app-promo-btn primary" data-dl="auto" href="${ROOT}pages/app.html#download"><span data-dl-label>${L[OS]}</span></a>
          <a class="app-promo-btn" href="${ROOT}pages/app.html">${L.promoMore} →</a>
        </div>
      </div>
      <img class="app-promo-shot" data-shot="editor" src="${ROOT}public/app/editor-${lang()}.webp" alt="InkBeat" loading="lazy" width="1600" height="960">
    </div>`;
  }
  function applyAll() {
    promo();
    applyDownloads();
    applyShots();
    applyVersion();
  }

  window.InkBeatApp = { DL, OS, lang, loadVersion, applyAll };

  document.addEventListener('click', e => {
    if (e.target.closest && e.target.closest('.lang-toggle')) setTimeout(applyAll, 0);
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => { applyAll(); loadVersion(); });
  else { applyAll(); loadVersion(); }
})();
