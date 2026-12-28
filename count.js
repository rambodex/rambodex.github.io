// Visit counter for the start page and the league (GoatCounter, no cookies). The quiz has its own copy inside.
(() => {
  const page = document.currentScript.dataset.page;
  try { if (localStorage.getItem('skipgc') === 't') return; } catch {}
  if (!/(^|\.)rambodex\.com$/.test(location.hostname)) return;
  const e = encodeURIComponent, img = new Image();
  img.referrerPolicy = 'no-referrer';
  img.src = 'https://rambodex.goatcounter.com/count?p=' + e(page) + '&t=' + e(document.title) + '&r=' + e(document.referrer) + '&q=' + e(location.search) + '&s=' + e([screen.width, screen.height, devicePixelRatio || 1]) + '&rnd=' + Math.random().toString(36).slice(2);
})();
