// fx.js — compass, clues, scroll-craft journal, 1:1 coffee lab, dev dossier interactions.
import { PERSON, EXPERIENCE, PROJECTS, SKILLS, L, TRAILS, COFFEE_LAB, ELEVATION_MILESTONES } from './content.js';
import { brewSvgFor, formatSec, trailAtlasSvg } from './render.js';
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- COMPASS ----------
function setupCompass() {
  const needle = document.getElementById('compass-needle');
  const compass = document.getElementById('compass');
  if (!needle || !compass) return;
  let base = 0;
  const onMove = (e) => {
    const r = compass.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const px = (e.touches ? e.touches[0].clientX : e.clientX);
    const py = (e.touches ? e.touches[0].clientY : e.clientY);
    const ang = Math.atan2(py - cy, px - cx) * 180 / Math.PI;
    needle.style.transform = `rotate(${ang + 90 + base}deg)`;
  };
  window.addEventListener('pointermove', onMove, { passive: true });
  // idle sweep when no pointer
  if (!reduceMotion) {
    let t0 = performance.now();
    const sweep = (t) => { if (!compass.dataset.hover) { needle.style.transform = `rotate(${Math.sin((t - t0) / 1400) * 18}deg)`; } requestAnimationFrame(sweep); };
    requestAnimationFrame(sweep);
    compass.addEventListener('pointerenter', () => compass.dataset.hover = '1');
    compass.addEventListener('pointerleave', () => delete compass.dataset.hover);
  }
  compass.addEventListener('click', () => {
    window.dispatchEvent(new CustomEvent('cien:switch', { detail: { mode: compass.dataset.switchTo || 'roam' } }));
  });
}

// ---------- CLUES ----------
const FOUND_KEY = 'cien.clues';
function foundClues() { try { return new Set(JSON.parse(localStorage.getItem(FOUND_KEY) || '[]')); } catch { return new Set(); } }
function saveClues(set) { localStorage.setItem(FOUND_KEY, JSON.stringify([...set])); }

function setupClues() {
  const hud = document.getElementById('clue-hud');
  const all = document.querySelectorAll('.clue');
  const total = all.length;
  const found = foundClues();
  all.forEach((c, i) => {
    const id = `${location.pathname}#${i}`;
    if (found.has(id)) c.classList.add('found');
    c.addEventListener('click', (e) => {
      e.preventDefault();
      c.classList.add('found');
      found.add(id); saveClues(found);
      renderHud(hud, document.querySelectorAll('.clue.found').length, total);
    });
  });
  renderHud(hud, document.querySelectorAll('.clue.found').length, total);
}
function renderHud(hud, n, total) {
  if (!hud) return;
  if (!total) { hud.hidden = true; return; }
  hud.hidden = false;
  const lang = window.Cien?.lang || 'vi';
  hud.innerHTML = lang === 'vi'
    ? `Manh mối <b>${n}</b>/${total}`
    : `Clues <b>${n}</b>/${total}`;
}

// ---------- ROAMELLER SCROLL-CRAFT ENGINE ----------
let activeTrailIdx = 0;
let trailManualUntil = 0;
let roamScrollBound = false;
let roamRafPending = false;

function selectTrail(idx, fromClick = false) {
  const tr = TRAILS[idx];
  if (!tr) return;
  activeTrailIdx = idx;
  if (fromClick) trailManualUntil = performance.now() + 700;
  const lang = window.Cien?.lang || 'vi';
  const Lx = L[lang];

  const pinIdx = document.getElementById('trail-pin-idx');
  const pinBadge = document.getElementById('trail-pin-badge');
  const pinName = document.getElementById('trail-pin-name');
  const pinRegion = document.getElementById('trail-pin-region');
  const pinSvg = document.getElementById('trail-pin-svg');
  const pinKm = document.getElementById('trail-pin-km');
  const pinElev = document.getElementById('trail-pin-elev');
  const pinDays = document.getElementById('trail-pin-days');
  const pinDiff = document.getElementById('trail-pin-diff');
  const pinNote = document.getElementById('trail-pin-note');

  if (pinIdx) pinIdx.textContent = `${Lx.roamStop} ${String(idx + 1).padStart(2, '0')} / ${String(TRAILS.length).padStart(2, '0')}`;
  if (pinBadge) {
    pinBadge.className = `route-badge ${tr.type}`;
    pinBadge.textContent = tr.type === 'trekking' ? Lx.trekking : Lx.selfDrive;
  }
  if (pinName) pinName.textContent = tr.name[lang] || tr.name.vi;
  if (pinRegion) pinRegion.textContent = tr.region[lang] || tr.region.vi;
  if (pinKm) pinKm.textContent = String(tr.km);
  if (pinElev) pinElev.textContent = `${tr.elevation}m`;
  if (pinDays) pinDays.textContent = String(tr.days);
  if (pinDiff) pinDiff.textContent = tr.difficulty[lang] || tr.difficulty.vi;
  if (pinNote) pinNote.textContent = tr.note[lang] || tr.note.vi;

  if (pinSvg) {
    pinSvg.innerHTML = trailAtlasSvg(tr);
    const route = document.getElementById('atlas-route');
    if (route && !reduceMotion) {
      route.style.setProperty('--route-dash', '100');
      requestAnimationFrame(() => {
        requestAnimationFrame(() => route.style.setProperty('--route-dash', '0'));
      });
    }
  }

  document.querySelectorAll('.trail-chapter').forEach(ch => {
    ch.classList.toggle('is-active', Number(ch.dataset.trailIdx) === idx);
  });
}

const MAX_ALTITUDE = ELEVATION_MILESTONES[0]?.elevation || 3143;

function resolveElevationMilestone(meters) {
  let bestIdx = 0;
  let bestDiff = Infinity;
  for (let i = 0; i < ELEVATION_MILESTONES.length; i++) {
    const diff = Math.abs(ELEVATION_MILESTONES[i].elevation - meters);
    if (diff < bestDiff) {
      bestDiff = diff;
      bestIdx = i;
    }
  }
  const best = ELEVATION_MILESTONES[bestIdx];
  const upGap = bestIdx > 0 ? Math.floor((ELEVATION_MILESTONES[bestIdx - 1].elevation - best.elevation) / 2) : 60;
  const downGap = bestIdx < ELEVATION_MILESTONES.length - 1 ? Math.floor((best.elevation - ELEVATION_MILESTONES[bestIdx + 1].elevation) / 2) : 60;
  const tol = meters >= best.elevation ? Math.min(35, upGap) : Math.min(35, downGap);
  if (bestDiff <= tol) {
    return { matched: best, next: null };
  }
  const next = ELEVATION_MILESTONES.find(m => m.elevation < meters) || ELEVATION_MILESTONES[ELEVATION_MILESTONES.length - 1];
  return { matched: null, next };
}

function updateAltitudeReadout(journal, scrollP) {
  const lang = window.Cien?.lang || 'vi';
  const altNum = document.getElementById('roam-alt-num');
  const altStage = document.getElementById('alt-gauge-stage');
  const altNote = document.getElementById('alt-gauge-note');
  const altDot = document.getElementById('alt-profile-dot');
  const altGauge = document.getElementById('alt-gauge');
  const altCoords = altGauge?.querySelector('.alt-gauge-coords span');
  const stickyHud = document.getElementById('alt-sticky-hud');
  const stickyNum = document.getElementById('alt-sticky-num');
  const stickyStage = document.getElementById('alt-sticky-stage');
  const stickyRegion = document.getElementById('alt-sticky-region');
  const stickyNote = document.getElementById('alt-sticky-note');

  const meters = Math.round(MAX_ALTITUDE * (1 - scrollP));
  const ratio = Math.max(0, Math.min(1, meters / MAX_ALTITUDE));
  journal.style.setProperty('--alt-p', ratio.toFixed(4));

  const { matched, next } = resolveElevationMilestone(meters);
  const isHit = Boolean(matched);
  const stage = matched
    ? (matched.name[lang] || matched.name.vi)
    : (lang === 'vi' ? 'Đang hạ độ cao' : 'Descending');
  const region = matched
    ? (matched.region[lang] || matched.region.vi)
    : `${next.elevation.toLocaleString('en-US')}m`;
  const note = matched
    ? (matched.note[lang] || matched.note.vi)
    : (lang === 'vi'
        ? `Kế tiếp: ${next.name.vi} (${next.elevation.toLocaleString('en-US')} m)`
        : `Next: ${next.name.en} (${next.elevation.toLocaleString('en-US')} m)`);

  const formatted = meters.toLocaleString('en-US');
  if (altNum) altNum.textContent = formatted;
  if (altStage) altStage.textContent = stage;
  if (altNote) altNote.textContent = note;
  if (altCoords) altCoords.textContent = region;
  if (altGauge) altGauge.classList.toggle('is-peak-hit', isHit);

  if (stickyNum) stickyNum.textContent = formatted;
  if (stickyStage) stickyStage.textContent = stage;
  if (stickyRegion) stickyRegion.textContent = region;
  if (stickyNote) stickyNote.textContent = note;
  if (stickyHud) stickyHud.classList.toggle('is-peak-hit', isHit);

  if (altDot) {
    const pts = [[2, 31], [24, 27], [48, 20], [70, 15], [92, 18], [118, 4]];
    const seg = Math.min(pts.length - 2, Math.floor(ratio * (pts.length - 1)));
    const localT = ratio * (pts.length - 1) - seg;
    const [x1, y1] = pts[seg];
    const [x2, y2] = pts[seg + 1];
    altDot.setAttribute('cx', (x1 + (x2 - x1) * localT).toFixed(1));
    altDot.setAttribute('cy', (y1 + (y2 - y1) * localT).toFixed(1));
  }

  if (stickyHud && altGauge) {
    const topEdge = document.querySelector('.site-header')?.getBoundingClientRect().bottom || 0;
    const show = Math.floor(altGauge.getBoundingClientRect().top) <= Math.ceil(topEdge);
    stickyHud.classList.toggle('is-visible', show);
    stickyHud.setAttribute('aria-hidden', show ? 'false' : 'true');
    stickyHud.tabIndex = show ? 0 : -1;
  }
}

function updateRoamScroll() {
  roamRafPending = false;
  const journal = document.getElementById('roam-journal');
  if (!journal) return;

  const doc = document.documentElement;
  const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
  const scrollP = Math.max(0, Math.min(1, window.scrollY / maxScroll));
  journal.style.setProperty('--scroll-p', scrollP.toFixed(4));

  // Act I: Hero parallax
  const hero = document.getElementById('top');
  if (hero) {
    const heroH = Math.max(240, hero.offsetHeight);
    const heroP = Math.max(0, Math.min(1, window.scrollY / heroH));
    journal.style.setProperty('--hero-p', reduceMotion ? '0' : heroP.toFixed(4));
  }

  // Act II: Pinned Trail Atlas chapter tracking
  if (performance.now() > trailManualUntil) {
    const chapters = [...document.querySelectorAll('.trail-chapter')];
    if (chapters.length) {
      const targetY = window.innerHeight * 0.42;
      let bestIdx = activeTrailIdx;
      let bestDist = Infinity;
      chapters.forEach(ch => {
        const rect = ch.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > window.innerHeight) return;
        const dist = Math.abs(rect.top + rect.height * 0.35 - targetY);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = Number(ch.dataset.trailIdx);
        }
      });
      if (bestIdx !== activeTrailIdx) selectTrail(bestIdx, false);
    }
  }

  // Act III: Horizontal Filmstrip Rail scrub (desktop & mobile when sticky)
  const runway = document.getElementById('reel-runway');
  const sticky = runway?.querySelector('.reel-sticky');
  const viewport = document.getElementById('reel-viewport');
  const track = document.getElementById('reel-track');
  if (runway && sticky && viewport && track) {
    const stickyStyle = getComputedStyle(sticky);
    if (stickyStyle.position === 'sticky' && !reduceMotion) {
      const rect = runway.getBoundingClientRect();
      const stickyTop = parseFloat(stickyStyle.top) || 0;
      const totalRun = Math.max(1, runway.offsetHeight - sticky.offsetHeight);
      const reelP = Math.max(0, Math.min(1, (stickyTop - rect.top) / totalRun));
      const maxShift = Math.max(0, track.scrollWidth - viewport.clientWidth);
      journal.style.setProperty('--reel-x', (reelP * maxShift).toFixed(1));
      journal.style.setProperty('--reel-p', reelP.toFixed(4));
    } else {
      journal.style.setProperty('--reel-x', '0');
      journal.style.setProperty('--reel-p', '0');
    }
  }

  updateAltitudeReadout(journal, scrollP);
}

function scheduleRoamScroll() {
  if (roamRafPending) return;
  roamRafPending = true;
  requestAnimationFrame(updateRoamScroll);
}

function setupRoamScrollCraft() {
  if (!document.getElementById('roam-journal')) return;
  if (!roamScrollBound) {
    roamScrollBound = true;
    window.addEventListener('scroll', scheduleRoamScroll, { passive: true });
    window.addEventListener('resize', scheduleRoamScroll, { passive: true });
    document.addEventListener('click', (e) => {
      const ch = e.target.closest('.trail-chapter');
      if (ch) {
        selectTrail(Number(ch.dataset.trailIdx), true);
        scheduleRoamScroll();
      }
      if (e.target.closest('#alt-sticky-hud')) {
        window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
      }
    });
  }
  selectTrail(activeTrailIdx, false);
  updateRoamScroll();
}

// ---------- 1:1 REAL-TIME FIELD COFFEE LAB ----------
const brewState = {
  method: 'v60',
  playing: false,
  elapsedSec: 0,
  lastTick: 0,
  coffeeG: 15,
  waterMl: 225,
  icedMilk: false,
  rafId: 0
};

function currentMethod() {
  return COFFEE_LAB.find(m => m.id === brewState.method) || COFFEE_LAB[0];
}

function computeStepWater(waterMode, coffeeG, waterMl) {
  if (waterMode === 'bloom') return Math.min(waterMl, coffeeG * 2);
  if (waterMode === 'p60') return Math.round(waterMl * 0.6);
  if (waterMode === 'phinBloom') return Math.min(waterMl, Math.max(15, Math.round(waterMl * 0.2)));
  return waterMl;
}

function computeLiveWaterPoured(method, sec, coffeeG, waterMl) {
  if (method.id === 'v60') {
    const bloom = computeStepWater('bloom', coffeeG, waterMl);
    const p60 = computeStepWater('p60', coffeeG, waterMl);
    if (sec <= 10) return Math.round((sec / 10) * bloom);
    if (sec <= 30) return bloom;
    if (sec <= 80) return Math.round(bloom + ((sec - 30) / 50) * (p60 - bloom));
    if (sec <= 115) return Math.round(p60 + ((sec - 80) / 35) * (waterMl - p60));
    return waterMl;
  }
  if (method.id === 'phin') {
    const bloom = computeStepWater('phinBloom', coffeeG, waterMl);
    if (sec <= 15) return Math.round((sec / 15) * bloom);
    if (sec <= 40) return bloom;
    if (sec <= 75) return Math.round(bloom + ((sec - 40) / 35) * (waterMl - bloom));
    return waterMl;
  }
  // moka pot: pre-filled waterMl
  return waterMl;
}

function renderBrewMethodDOM() {
  const lab = document.getElementById('brew-lab');
  if (!lab) return;
  const lang = window.Cien?.lang || 'vi';
  const Lx = L[lang];
  const m = currentMethod();

  document.querySelectorAll('[data-brew-method]').forEach(tab => {
    const active = tab.dataset.brewMethod === m.id;
    tab.classList.toggle('is-active', active);
    tab.setAttribute('aria-selected', String(active));
  });

  const host = document.getElementById('brew-svg-host');
  if (host) host.innerHTML = brewSvgFor(m.id);

  const title = document.getElementById('brew-title');
  const tagline = document.getElementById('brew-tagline');
  const grind = document.getElementById('brew-spec-grind');
  const temp = document.getElementById('brew-spec-temp');
  const time = document.getElementById('brew-spec-time');
  if (title) title.textContent = m.name[lang] || m.name.vi;
  if (tagline) tagline.textContent = m.tagline[lang] || m.tagline.vi;
  if (grind) grind.textContent = m.grind[lang] || m.grind.vi;
  if (temp) temp.textContent = m.temp;
  if (time) time.textContent = formatSec(m.totalSec);

  const coffeeIn = document.getElementById('coffee');
  const waterIn = document.getElementById('water');
  if (coffeeIn) {
    coffeeIn.min = m.defaults.minCoffee;
    coffeeIn.max = m.defaults.maxCoffee;
    coffeeIn.value = brewState.coffeeG;
  }
  if (waterIn) {
    waterIn.min = m.defaults.minWater;
    waterIn.max = m.defaults.maxWater;
    waterIn.value = brewState.waterMl;
  }

  const icedWrap = document.getElementById('brew-iced-wrap');
  const icedToggle = document.getElementById('brew-iced-toggle');
  if (icedWrap) icedWrap.hidden = m.id !== 'phin';
  if (icedToggle) icedToggle.checked = brewState.icedMilk;

  const scrubber = document.getElementById('brew-scrubber');
  if (scrubber) {
    scrubber.max = String(m.totalSec);
    scrubber.value = String(Math.round(brewState.elapsedSec));
  }

  renderBrewSteps();
  applyBrewVisuals();
}

function renderBrewSteps() {
  const stepsEl = document.getElementById('brew-steps');
  if (!stepsEl) return;
  const lang = window.Cien?.lang || 'vi';
  const m = currentMethod();

  stepsEl.innerHTML = m.steps.map((st, idx) => {
    const wVal = computeStepWater(st.waterMode, brewState.coffeeG, brewState.waterMl);
    const desc = (st.desc[lang] || st.desc.vi).replace(/\{w\}/g, String(wVal));
    return `
      <button class="brew-step" type="button" data-brew-step="${idx}">
        <div class="brew-step-head">
          <span class="brew-step-title">${idx + 1}. ${escapeHtml(st.title[lang] || st.title.vi)}</span>
          <span class="brew-step-time">${formatSec(st.startSec)} – ${formatSec(st.endSec)}</span>
        </div>
        <div class="brew-step-desc">${escapeHtml(desc)}</div>
      </button>`;
  }).join('');
}

function applyBrewVisuals() {
  const lab = document.getElementById('brew-lab');
  if (!lab) return;
  const lang = window.Cien?.lang || 'vi';
  const Lx = L[lang];
  const m = currentMethod();
  const sec = Math.max(0, Math.min(m.totalSec, brewState.elapsedSec));
  const p = sec / m.totalSec;

  let activeStepIdx = m.steps.findIndex(st => sec >= st.startSec && sec < st.endSec);
  if (activeStepIdx === -1) activeStepIdx = m.steps.length - 1;
  const activeStep = m.steps[activeStepIdx];
  const phaseName = sec === 0 && !brewState.playing ? 'idle' : activeStep.phase;

  lab.dataset.method = m.id;
  lab.dataset.phase = phaseName;
  lab.dataset.playing = String(brewState.playing);
  lab.dataset.iced = String(m.id === 'phin' && brewState.icedMilk);

  // Physics CSS variables per method
  lab.style.setProperty('--bp', p.toFixed(4));
  if (m.id === 'v60') {
    let cone = 0.14;
    if (sec > 0 && sec <= 30) cone = 0.24 + (sec / 30) * 0.18;
    else if (sec <= 80) cone = 0.42 + ((sec - 30) / 50) * 0.36;
    else if (sec <= 115) cone = 0.78 + ((sec - 80) / 35) * 0.14;
    else cone = Math.max(0.14, 0.92 - ((sec - 115) / 35) * 0.78);
    lab.style.setProperty('--cone-fill', cone.toFixed(3));
  } else if (m.id === 'phin') {
    let pw = 0;
    if (sec > 0 && sec <= 40) pw = 0.18;
    else if (sec <= 75) pw = 0.18 + ((sec - 40) / 35) * 0.74;
    else if (sec <= 240) pw = Math.max(0.04, 0.92 - ((sec - 75) / 165) * 0.88);
    const cup = sec <= 75 ? 0 : Math.min(1, (sec - 75) / 175);
    lab.style.setProperty('--phin-water', pw.toFixed(3));
    lab.style.setProperty('--phin-cup', cup.toFixed(3));
  } else if (m.id === 'moka') {
    const ext = sec <= 75 ? 0 : Math.min(1, (sec - 75) / 115);
    lab.style.setProperty('--moka-boiler', (1 - ext * 0.72).toFixed(3));
    lab.style.setProperty('--moka-upper', ext.toFixed(3));
  }

  const clock = document.getElementById('brew-clock');
  const pill = document.getElementById('brew-phase-pill');
  const waterLive = document.getElementById('brew-water-live');
  const scrubber = document.getElementById('brew-scrubber');
  const playBtn = document.getElementById('brew-play-btn');
  const statusMsg = document.getElementById('brew-status-msg');

  if (clock) clock.textContent = `${formatSec(sec)} / ${formatSec(m.totalSec)}`;
  if (pill) pill.textContent = activeStep.title[lang] || activeStep.title.vi;
  if (waterLive) {
    const poured = computeLiveWaterPoured(m, sec, brewState.coffeeG, brewState.waterMl);
    waterLive.textContent = `${poured} / ${brewState.waterMl} ml`;
  }
  if (scrubber) scrubber.value = String(Math.round(sec));

  if (playBtn) {
    if (brewState.playing) playBtn.textContent = Lx.brewPause;
    else if (sec > 0 && sec < m.totalSec) playBtn.textContent = Lx.brewResume;
    else playBtn.textContent = Lx.brewStart;
  }
  if (statusMsg) {
    statusMsg.textContent = sec >= m.totalSec ? Lx.brewReady : Lx.brewScrubHint;
  }

  const coffeeVal = document.getElementById('brew-coffee-val');
  const waterVal = document.getElementById('brew-water-val');
  const ratioEl = document.getElementById('brew-spec-ratio');
  if (coffeeVal) coffeeVal.textContent = `${brewState.coffeeG}g`;
  if (waterVal) waterVal.textContent = `${brewState.waterMl}ml`;
  if (ratioEl) ratioEl.textContent = `1:${brewState.coffeeG ? (brewState.waterMl / brewState.coffeeG).toFixed(1) : '—'}`;

  document.querySelectorAll('.brew-step').forEach((el, idx) => {
    const st = m.steps[idx];
    el.classList.toggle('is-current', (sec > 0 || brewState.playing) && idx === activeStepIdx && sec < m.totalSec);
    el.classList.toggle('is-done', sec >= st.endSec && sec > 0);
  });
}

function brewTick(now) {
  if (!brewState.playing || !document.getElementById('brew-lab')) {
    brewState.playing = false;
    brewState.rafId = 0;
    return;
  }
  const m = currentMethod();
  const dt = Math.max(0, (now - brewState.lastTick) / 1000);
  brewState.lastTick = now;
  brewState.elapsedSec = Math.min(m.totalSec, brewState.elapsedSec + dt);
  applyBrewVisuals();

  if (brewState.elapsedSec >= m.totalSec) {
    brewState.playing = false;
    brewState.rafId = 0;
    applyBrewVisuals();
    return;
  }
  brewState.rafId = requestAnimationFrame(brewTick);
}

function startBrewLoop() {
  cancelAnimationFrame(brewState.rafId);
  brewState.playing = true;
  brewState.lastTick = performance.now();
  brewState.rafId = requestAnimationFrame(brewTick);
  applyBrewVisuals();
}

function stopBrewLoop() {
  brewState.playing = false;
  cancelAnimationFrame(brewState.rafId);
  brewState.rafId = 0;
  applyBrewVisuals();
}

let coffeeBound = false;
function setupCoffeeLab() {
  const lab = document.getElementById('brew-lab');
  if (!lab) return;

  if (!coffeeBound) {
    coffeeBound = true;

    document.addEventListener('click', (e) => {
      if (!document.getElementById('brew-lab')) return;

      const tab = e.target.closest('[data-brew-method]');
      if (tab) {
        const nextId = tab.dataset.brewMethod;
        if (nextId !== brewState.method) {
          stopBrewLoop();
          brewState.method = nextId;
          const m = currentMethod();
          brewState.elapsedSec = 0;
          brewState.coffeeG = m.defaults.coffee;
          brewState.waterMl = m.defaults.water;
          renderBrewMethodDOM();
        }
        return;
      }

      if (e.target.closest('#brew-play-btn')) {
        const m = currentMethod();
        if (brewState.playing) {
          stopBrewLoop();
        } else {
          if (brewState.elapsedSec >= m.totalSec) brewState.elapsedSec = 0;
          startBrewLoop();
        }
        return;
      }

      if (e.target.closest('#brew-reset-btn')) {
        stopBrewLoop();
        brewState.elapsedSec = 0;
        applyBrewVisuals();
        return;
      }

      const stepBtn = e.target.closest('[data-brew-step]');
      if (stepBtn) {
        const idx = Number(stepBtn.dataset.brewStep);
        const m = currentMethod();
        const st = m.steps[idx];
        if (st) {
          brewState.elapsedSec = st.startSec;
          if (brewState.playing) brewState.lastTick = performance.now();
          applyBrewVisuals();
        }
      }
    });

    document.addEventListener('input', (e) => {
      if (!document.getElementById('brew-lab')) return;
      if (e.target?.id === 'brew-scrubber') {
        brewState.elapsedSec = Number(e.target.value);
        if (brewState.playing) brewState.lastTick = performance.now();
        applyBrewVisuals();
        return;
      }
      if (e.target?.id === 'coffee') {
        brewState.coffeeG = Number(e.target.value);
        renderBrewSteps();
        applyBrewVisuals();
        return;
      }
      if (e.target?.id === 'water') {
        brewState.waterMl = Number(e.target.value);
        renderBrewSteps();
        applyBrewVisuals();
        return;
      }
      if (e.target?.id === 'brew-iced-toggle') {
        brewState.icedMilk = e.target.checked;
        applyBrewVisuals();
      }
    });
  }

  renderBrewMethodDOM();
  if (brewState.playing) {
    brewState.lastTick = performance.now();
    cancelAnimationFrame(brewState.rafId);
    brewState.rafId = requestAnimationFrame(brewTick);
  }
}

// ---------- helpers ----------
function escapeHtml(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;left:-9999px';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch { ok = false; }
    ta.remove();
    return ok;
  }
}

function flashLabel(btn, msg, ms = 1600) {
  if (!btn) return;
  const orig = btn.dataset.origLabel || btn.textContent;
  btn.dataset.origLabel = orig;
  btn.textContent = msg;
  clearTimeout(btn._flashTimer);
  btn._flashTimer = setTimeout(() => { btn.textContent = orig; }, ms);
}

// ---------- DEV WORKSPACE ----------
const devState = {
  preset: 'all',
  query: '',
  skill: null,
  expanded: new Set()
};

function skillAliases(skill) {
  const s = skill.toLowerCase();
  const extra = {
    'vue 2/3': ['vue 2/3', 'vue 2', 'vue 3', 'vue'],
    'c#': ['c#', '.net'],
    '.net': ['.net', 'c#'],
    'javascript': ['javascript', 'js'],
    'rest': ['rest', 'restful'],
    'restful api': ['restful api', 'restful', 'rest'],
    'excel/pdf export': ['excel', 'pdf']
  };
  if (extra[s]) return extra[s];
  if (s.includes('/')) return [s, ...s.split('/').map(x => x.trim()).filter(Boolean)];
  return [s];
}

function getActiveFilter() {
  if (devState.skill) {
    return { mode: 'any', tokens: skillAliases(devState.skill), label: devState.skill };
  }
  const q = devState.query.trim().toLowerCase();
  if (!q) return { mode: 'none', tokens: [], label: '' };
  const tokens = q.split(/[\s,]+/).filter(Boolean);
  const isPreset = devState.preset && devState.preset !== 'all';
  return { mode: isPreset ? 'any' : 'all', tokens, label: devState.query.trim() };
}

function matchesTokens(blob, filter) {
  if (filter.mode === 'none' || !filter.tokens.length) return true;
  if (filter.mode === 'any') return filter.tokens.some(tk => blob.includes(tk));
  return filter.tokens.every(tk => blob.includes(tk));
}

function applyDevState() {
  const ws = document.getElementById('dev-workspace');
  if (!ws) return;
  const lang = window.Cien?.lang || 'vi';
  const Lx = L[lang];

  const input = document.getElementById('matcher-input');
  if (input && input.value !== devState.query) input.value = devState.query;

  ws.querySelectorAll('[data-preset]').forEach(btn => {
    btn.classList.toggle('is-active', !devState.skill && btn.dataset.preset === devState.preset);
  });

  ws.querySelectorAll('[data-skill]').forEach(btn => {
    btn.classList.toggle('is-selected', devState.skill === btn.dataset.skill);
  });

  const filter = getActiveFilter();
  const hasFilter = filter.mode !== 'none';
  let matchedProjects = 0;

  ws.querySelectorAll('.ledger-row').forEach(row => {
    const ok = matchesTokens(row.dataset.search || '', filter);
    row.classList.toggle('is-hidden', !ok);
    if (ok) matchedProjects++;

    row.querySelectorAll('[data-mini-tag]').forEach(tag => {
      const tagLow = (tag.dataset.miniTag || '').toLowerCase();
      const hit = hasFilter && filter.tokens.some(tk => tagLow.includes(tk) || tk.includes(tagLow));
      tag.classList.toggle('is-hit', hit);
    });

    const idx = Number(row.dataset.projIdx);
    const isOpen = devState.expanded.has(idx);
    const trigger = row.querySelector('.ledger-trigger');
    const detail = row.querySelector('.ledger-detail');
    const chev = row.querySelector('.ledger-chevron');
    if (trigger) trigger.setAttribute('aria-expanded', String(isOpen));
    if (detail) detail.hidden = !isOpen;
    if (chev) chev.textContent = isOpen ? '−' : '+';
  });

  ws.querySelectorAll('.exp-row').forEach(row => {
    if (!hasFilter) {
      row.classList.remove('is-matched', 'is-dimmed');
      return;
    }
    const ok = matchesTokens(row.dataset.search || '', filter);
    row.classList.toggle('is-matched', ok);
    row.classList.toggle('is-dimmed', !ok);
  });

  const matchCountEl = document.getElementById('match-count');
  if (matchCountEl) matchCountEl.textContent = `${matchedProjects}/${PROJECTS.length}`;
  const railProjCount = document.getElementById('rail-proj-count');
  if (railProjCount) railProjCount.textContent = hasFilter ? `${matchedProjects}/${PROJECTS.length}` : String(PROJECTS.length);

  const emptyEl = document.getElementById('ledger-empty');
  if (emptyEl) emptyEl.hidden = matchedProjects > 0;

  const clearBtn = document.getElementById('matcher-clear');
  if (clearBtn) clearBtn.hidden = !hasFilter;

  const toggleAllBtn = document.getElementById('ledger-toggle-all');
  if (toggleAllBtn) {
    const allOpen = devState.expanded.size === PROJECTS.length;
    toggleAllBtn.dataset.state = allOpen ? 'expanded' : 'collapsed';
    toggleAllBtn.textContent = allOpen ? Lx.collapseAll : Lx.expandAll;
  }
}

function buildRecruiterBrief(lang) {
  const filter = getActiveFilter();
  const visibleProjects = PROJECTS.filter((p) => {
    const blob = `${p.name} ${p.type[lang]} ${p.role[lang]} ${p.stack.join(' ')} ${p.summary[lang]}`.toLowerCase();
    return matchesTokens(blob, filter);
  });
  const topNames = visibleProjects.slice(0, 4).map(p => `${p.name} (${p.stack.slice(0, 3).join(', ')})`).join('; ');
  const focus = filter.label || 'React, Vue 3, TypeScript, .NET, NestJS';
  if (lang === 'vi') {
    return [
      `${PERSON.fullName} (${PERSON.name}) — ${PERSON.role.vi} (${PERSON.years} năm kinh nghiệm)`,
      `Trạng thái: ${PERSON.availability.vi} · ${PERSON.location.vi} · ${PERSON.certification}`,
      `Trọng tâm lọc (${focus}): ${visibleProjects.length}/${PROJECTS.length} dự án khớp — ${topNames}.`,
      `Liên hệ: ${PERSON.email} · ${PERSON.phone}`
    ].join('\n');
  }
  return [
    `${PERSON.fullName} (${PERSON.name}) — ${PERSON.role.en} (${PERSON.years} yrs experience)`,
    `Status: ${PERSON.availability.en} · ${PERSON.location.en} · ${PERSON.certification}`,
    `Focus (${focus}): ${visibleProjects.length}/${PROJECTS.length} matched projects — ${topNames}.`,
    `Contact: ${PERSON.email} · ${PERSON.phone}`
  ].join('\n');
}

let railObserver = null;
function setupRailSpy() {
  railObserver?.disconnect();
  const links = [...document.querySelectorAll('[data-rail-link]')];
  if (!links.length) return;
  const setActive = (id) => {
    links.forEach(a => a.classList.toggle('is-active', a.dataset.railLink === id));
  };
  setActive('top');
  railObserver = new IntersectionObserver((entries) => {
    const visible = entries.filter(e => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
    if (visible.length) setActive(visible[0].target.id);
  }, { rootMargin: '-18% 0px -65% 0px', threshold: 0.01 });

  ['top', 'experience', 'skills', 'projects', 'intersection', 'contact'].forEach(id => {
    const el = document.getElementById(id);
    if (el) railObserver.observe(el);
  });
}

let devBound = false;
function setupDevWorkspace() {
  const ws = document.getElementById('dev-workspace');
  if (!ws) return;

  if (!devBound) {
    devBound = true;

    document.addEventListener('click', async (e) => {
      if (!document.getElementById('dev-workspace')) return;
      const lang = window.Cien?.lang || 'vi';
      const Lx = L[lang];

      const presetBtn = e.target.closest('[data-preset]');
      if (presetBtn) {
        devState.skill = null;
        devState.preset = presetBtn.dataset.preset;
        devState.query = presetBtn.dataset.query || '';
        applyDevState();
        return;
      }

      const skillBtn = e.target.closest('[data-skill]');
      if (skillBtn) {
        const sk = skillBtn.dataset.skill;
        devState.skill = devState.skill === sk ? null : sk;
        devState.preset = 'custom';
        devState.query = devState.skill || '';
        applyDevState();
        return;
      }

      if (e.target.closest('#matcher-clear')) {
        devState.skill = null;
        devState.preset = 'all';
        devState.query = '';
        applyDevState();
        return;
      }

      const trigger = e.target.closest('.ledger-trigger');
      if (trigger) {
        const row = trigger.closest('.ledger-row');
        const idx = Number(row?.dataset.projIdx);
        if (!Number.isNaN(idx)) {
          if (devState.expanded.has(idx)) devState.expanded.delete(idx);
          else devState.expanded.add(idx);
          applyDevState();
        }
        return;
      }

      if (e.target.closest('#ledger-toggle-all')) {
        if (devState.expanded.size === PROJECTS.length) devState.expanded.clear();
        else PROJECTS.forEach((_, idx) => devState.expanded.add(idx));
        applyDevState();
        return;
      }

      const copyEmail = e.target.closest('#copy-email-btn');
      if (copyEmail) {
        await copyText(PERSON.email);
        flashLabel(copyEmail, Lx.copied);
        return;
      }

      const copyBrief = e.target.closest('#copy-brief-btn');
      if (copyBrief) {
        await copyText(buildRecruiterBrief(lang));
        flashLabel(copyBrief, Lx.briefCopied);
        return;
      }

      if (e.target.closest('#print-cv-btn')) {
        window.print();
      }
    });

    document.addEventListener('input', (e) => {
      if (e.target?.id !== 'matcher-input') return;
      devState.skill = null;
      devState.query = e.target.value;
      devState.preset = devState.query.trim() ? 'custom' : 'all';
      applyDevState();
    });
  }

  applyDevState();
  setupRailSpy();
}

// ---------- init on render ----------
let compassBound = false;
function init() {
  if (!compassBound) { setupCompass(); compassBound = true; }
  setupClues();
  setupRoamScrollCraft();
  setupCoffeeLab();
  setupDevWorkspace();
}
window.addEventListener('cien:rendered', init);
init();

