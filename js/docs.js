(function () {
  'use strict';
  const T = {
    uk: { docs: 'Документація', lic: 'Умови використання', priv: 'Конфіденційність', tp: 'Сторонні компоненти', title: 'Документація InkBeat — що вміє програма і як нею користуватися' },
    en: { docs: 'Documentation', lic: 'Terms of use', priv: 'Privacy', tp: 'Third-party components', title: 'InkBeat documentation — what the app can do and how to use it' },
  };
  translations.uk.appPage = Object.assign(translations.uk.appPage || {}, T.uk);
  translations.en.appPage = Object.assign(translations.en.appPage || {}, T.en);
  const lang = () => (localStorage.getItem('lang') === 'en' ? 'en' : 'uk');
  const block = () => document.querySelector(`[data-lang-block="${lang()}"]`);
  function show() {
    const L = lang();
    document.documentElement.lang = L;
    document.title = T[L].title;
    document.querySelectorAll('[data-lang-block]').forEach((b) => { b.hidden = b.dataset.langBlock !== L; });
    spy();
  }
  let ticking = false;
  function spy() {
    const b = block();
    if (!b) return;
    const secs = [...b.querySelectorAll('.dc-sec:not([hidden])')];
    let cur = secs[0];
    for (const s of secs) if (s.getBoundingClientRect().top < 140) cur = s;
    b.querySelectorAll('[data-toc]').forEach((a) => a.classList.toggle('on', cur && a.dataset.toc === cur.dataset.sec));
    const on = b.querySelector('[data-toc].on'), box = b.querySelector('.dc-side-in');
    if (on && box && box.scrollHeight > box.clientHeight && on !== spy.last) {
      spy.last = on;
      const r = on.getBoundingClientRect(), br = box.getBoundingClientRect();
      if (r.top < br.top + 40 || r.bottom > br.bottom - 40) box.scrollTop += r.top - br.top - box.clientHeight / 3;
    }
    document.querySelector('.dc-top').classList.toggle('on', scrollY > 900);
  }
  addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { ticking = false; spy(); });
  }, { passive: true });
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-toc]');
    if (a) {
      e.preventDefault();
      const s = block().querySelector(`[data-sec="${a.dataset.toc}"]`);
      if (s) s.scrollIntoView({ behavior: 'smooth', block: 'start' });
      history.replaceState(null, '', '#' + a.dataset.toc);
      return;
    }
    const img = e.target.closest('[data-zoom]');
    const box = document.getElementById('ap-lightbox');
    if (img && box) {
      box.querySelector('img').src = img.currentSrc || img.src;
      box.querySelector('img').alt = img.alt;
      box.hidden = false;
      return;
    }
    if (box && !box.hidden && e.target.closest('#ap-lightbox')) box.hidden = true;
  });
  addEventListener('keydown', (e) => { const box = document.getElementById('ap-lightbox'); if (e.key === 'Escape' && box) box.hidden = true; });
  document.querySelector('.dc-top').addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' }));
  function clearMarks(root) {
    root.querySelectorAll('mark.dc-hit').forEach((m) => m.replaceWith(document.createTextNode(m.textContent)));
    root.normalize();
  }
  function mark(root, q) {
    const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const hits = [];
    while (walk.nextNode()) {
      const n = walk.currentNode;
      if (n.nodeValue.toLowerCase().includes(q)) hits.push(n);
    }
    for (const n of hits) {
      const low = n.nodeValue.toLowerCase();
      const frag = document.createDocumentFragment();
      let i = 0, j;
      while ((j = low.indexOf(q, i)) >= 0) {
        frag.appendChild(document.createTextNode(n.nodeValue.slice(i, j)));
        const m = document.createElement('mark');
        m.className = 'dc-hit';
        m.textContent = n.nodeValue.slice(j, j + q.length);
        frag.appendChild(m);
        i = j + q.length;
      }
      frag.appendChild(document.createTextNode(n.nodeValue.slice(i)));
      n.replaceWith(frag);
    }
  }
  document.querySelectorAll('[data-search]').forEach((inp) => {
    let t = 0;
    inp.addEventListener('input', () => {
      clearTimeout(t);
      t = setTimeout(() => {
        const wrap = inp.closest('.dc-wrap');
        const q = inp.value.trim().toLowerCase();
        let any = false;
        wrap.querySelectorAll('.dc-sec').forEach((s) => {
          clearMarks(s);
          const ok = !q || s.textContent.toLowerCase().includes(q);
          s.hidden = !ok;
          any = any || ok;
          const li = wrap.querySelector(`[data-toc="${s.dataset.sec}"]`);
          if (li) li.parentElement.classList.toggle('dim', !ok);
          if (ok && q.length >= 2) mark(s.querySelector('.dc-text') || s, q);
        });
        wrap.querySelector('.dc-none').hidden = any;
        spy();
      }, 150);
    });
  });
  window.onLangChange = show;
  show();
  const h = location.hash.slice(1);
  if (h) setTimeout(() => { const s = block() && block().querySelector(`[data-sec="${h}"]`); if (s) s.scrollIntoView({ block: 'start' }); }, 50);
})();
