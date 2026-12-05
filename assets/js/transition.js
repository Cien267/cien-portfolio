// transition.js — smooth space transitions (pour-over ↔ compile) + dev boot loader.
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const LABELS = {
  vi: { roam: 'CHIẾT XUẤT… BƯỚC VÀO THẾ GIỚI NGOÀI TRỜI', dev: 'ĐANG TẢI WORKSPACE', boot: 'CIEN.DOSSIER' },
  en: { roam: 'EXTRACTING… ENTERING THE WILD', dev: 'LOADING WORKSPACE', boot: 'CIEN.DOSSIER' }
};

function ensureOverlay() {
  let ov = document.getElementById('transition');
  if (ov) return ov;
  ov = document.createElement('div');
  ov.id = 'transition';
  ov.className = 'transition';
  ov.setAttribute('aria-hidden', 'true');
  ov.innerHTML = `
    <div class="veil"></div>
    <div class="coffee-stream"></div>
    <div class="cup-fill"></div>
    <div class="steam s1"></div><div class="steam s2"></div><div class="steam s3"></div>
    <svg class="dripper-anim" viewBox="0 0 120 150" aria-hidden="true">
      <path d="M36 16 h48 l-6 14 H42 z" fill="none" stroke="currentColor" stroke-width="2"/>
      <path d="M24 30 h72 l-12 52 H36 z" fill="none" stroke="currentColor" stroke-width="2"/>
      <path d="M24 96 h72 l-8 36 a6 6 0 0 1 -6 5 H38 a6 6 0 0 1 -6 -5 z" fill="none" stroke="currentColor" stroke-width="2"/>
    </svg>
    <div class="label" id="transition-label"></div>
    <div class="compile-topline" id="compile-topline"></div>
    <div class="compile-stage">
      <div class="compile-track"><div class="compile-fill" id="compile-fill"></div></div>
      <div class="compile-meta">
        <span class="compile-label" id="compile-label">CIEN.DOSSIER</span>
        <span class="compile-pct" id="compile-pct">00%</span>
      </div>
    </div>`;
  document.body.appendChild(ov);
  return ov;
}

function runCompileProgress(ov, labelText, duration, onDone) {
  const topline = ov.querySelector('#compile-topline');
  const fill = ov.querySelector('#compile-fill');
  const pct = ov.querySelector('#compile-pct');
  const lbl = ov.querySelector('#compile-label');
  if (lbl) lbl.textContent = labelText;
  if (topline) topline.style.transform = 'scaleX(0)';
  if (fill) fill.style.transform = 'scaleX(0)';
  if (pct) pct.textContent = '00%';

  const start = performance.now();
  function frame(now) {
    const p = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - p, 3);
    const scale = `scaleX(${eased.toFixed(4)})`;
    if (topline) topline.style.transform = scale;
    if (fill) fill.style.transform = scale;
    if (pct) pct.textContent = `${String(Math.round(eased * 100)).padStart(2, '0')}%`;
    if (p < 1) requestAnimationFrame(frame);
    else onDone?.();
  }
  requestAnimationFrame(frame);
}

export function playDevBootLoader(lang = 'vi') {
  if (reduceMotion) return;
  const ov = ensureOverlay();
  ov.className = 'transition compile is-active';
  document.documentElement.style.overflow = 'hidden';
  const text = (LABELS[lang] || LABELS.vi).boot;

  runCompileProgress(ov, text, 480, () => {
    ov.classList.add('is-fading');
    setTimeout(() => {
      ov.className = 'transition';
      document.documentElement.style.overflow = '';
    }, 190);
  });
}

function targetUrl(mode, lang) {
  const base = mode === 'roam' ? 'roameller.html' : 'index.html';
  return `${base}?lang=${lang}&enter=1`;
}

export function switchMode(mode, opts = {}) {
  const lang = window.Cien?.lang || 'vi';
  const url = opts.href && !opts.href.startsWith('#') && !/^https?:\/\//.test(opts.href)
    ? appendParams(opts.href, { lang, enter: '1' })
    : targetUrl(mode, lang);

  if (reduceMotion) { location.href = url; return; }

  const variant = mode === 'roam' ? 'pour' : 'compile';
  const ov = ensureOverlay();
  ov.className = `transition ${variant} is-active`;
  document.documentElement.style.overflow = 'hidden';

  if (variant === 'compile') {
    const text = (LABELS[lang] || LABELS.vi).dev;
    runCompileProgress(ov, text, 720, () => {
      location.href = url;
    });
    return;
  }

  const label = ov.querySelector('#transition-label');
  if (label) label.textContent = (LABELS[lang] || LABELS.vi)[mode];
  setTimeout(() => { location.href = url; }, 1350);
}

function appendParams(href, params) {
  const u = new URL(href, location.href);
  Object.entries(params).forEach(([k, v]) => u.searchParams.set(k, v));
  return u.pathname + u.search;
}

// listen for app-dispatched switches
window.addEventListener('cien:switch', (e) => {
  const { mode, href } = e.detail || {};
  switchMode(mode, { href });
});

// expose
window.CienSwitch = switchMode;
