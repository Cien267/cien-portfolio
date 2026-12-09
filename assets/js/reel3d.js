// reel3d.js — Bright outdoor trekking 3D scene (Three.js) + GSAP ScrollTrigger 3D arc & smooth entry glide.

let activeCleanup = null;
let libsPromise = null;

async function load3DLibs() {
  if (!libsPromise) {
    libsPromise = (async () => {
      try {
        const [gsapMod, stMod, THREE] = await Promise.all([
          import('/node_modules/gsap/index.js'),
          import('/node_modules/gsap/ScrollTrigger.js'),
          import('/node_modules/three/build/three.module.js')
        ]);
        const gsap = gsapMod.gsap || gsapMod.default;
        const ScrollTrigger = stMod.ScrollTrigger || stMod.default;
        gsap.registerPlugin(ScrollTrigger);
        return { gsap, ScrollTrigger, THREE };
      } catch {
        const [gsapMod, stMod, THREE] = await Promise.all([
          import('https://cdn.jsdelivr.net/npm/gsap@3.15.1/+esm'),
          import('https://cdn.jsdelivr.net/npm/gsap@3.15.1/ScrollTrigger/+esm'),
          import('https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js/+esm')
        ]);
        const gsap = gsapMod.gsap || gsapMod.default;
        const ScrollTrigger = stMod.ScrollTrigger || stMod.default;
        gsap.registerPlugin(ScrollTrigger);
        return { gsap, ScrollTrigger, THREE };
      }
    })();
  }
  return libsPromise;
}

function createMoteTexture(THREE) {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(32, 32, 1, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255, 252, 242, 1)');
  grad.addColorStop(0.35, 'rgba(244, 224, 185, 0.72)');
  grad.addColorStop(0.75, 'rgba(220, 185, 128, 0.18)');
  grad.addColorStop(1, 'rgba(220, 185, 128, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function createTerrainHeight(x, z) {
  // Open central trekking valley with rolling forested flanks and distant alpine ridges
  const valley = Math.min(1, Math.pow(Math.abs(x) / 13.5, 1.55));
  const ridgeA = Math.sin(x * 0.22 + z * 0.12) * 2.2 + Math.cos(x * 0.12 - z * 0.19) * 1.85;
  const ridgeB = Math.sin(x * 0.48 - z * 0.34) * 0.65 + Math.cos(z * 0.42) * 0.55;
  const horizonClimb = Math.max(0, (-z - 4) * 0.15);
  return (ridgeA + ridgeB) * (0.32 + valley * 0.96) + valley * 3.1 + horizonClimb - 2.2;
}

function setupThreeStage(canvas, THREE) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
  } catch {
    return null;
  }

  const scene = new THREE.Scene();
  // Warm parchment-mist fog so distant mountain ridges dissolve seamlessly into --paper (#F1E4CC)
  scene.fog = new THREE.FogExp2(0xefe3cb, 0.0215);

  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 140);
  camera.position.set(0, 4.9, 16.4);
  camera.lookAt(0, 1.35, -12);

  // Bright morning outdoor trekking lights
  const hemiLight = new THREE.HemisphereLight(0xfff9eb, 0x6f844c, 1.68);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfff0cc, 1.85);
  sunLight.position.set(18, 26, 14);
  scene.add(sunLight);

  const skyFill = new THREE.DirectionalLight(0xaed0df, 0.58);
  skyFill.position.set(-18, 12, -16);
  scene.add(skyFill);

  // Vertex-colored 3D alpine trekking terrain
  const width = 90;
  const depth = 70;
  const segX = 76;
  const segZ = 58;
  const terrainGeo = new THREE.PlaneGeometry(width, depth, segX, segZ);
  terrainGeo.rotateX(-Math.PI / 2);

  const pos = terrainGeo.attributes.position;
  const colors = new Float32Array(pos.count * 3);

  const cValleySand = new THREE.Color(0xd7c7a4);
  const cMeadow = new THREE.Color(0x93a461);
  const cForest = new THREE.Color(0x4b6e24);
  const cDeepPine = new THREE.Color(0x365416);
  const cRidgeStone = new THREE.Color(0xd7ceb9);
  const cPeakMist = new THREE.Color(0xf6eedb);
  const tmpColor = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const y = createTerrainHeight(x, z);
    pos.setY(i, y);

    // Biome blending by elevation + distance from central trail
    const trailDist = Math.abs(x - Math.sin(z * 0.14) * 2.2);
    if (y < -0.9) {
      tmpColor.copy(cValleySand).lerp(cMeadow, Math.min(1, (y + 2.2) / 1.3));
    } else if (y < 1.3) {
      tmpColor.copy(cMeadow).lerp(cForest, (y + 0.9) / 2.2);
    } else if (y < 3.4) {
      tmpColor.copy(cForest).lerp(cDeepPine, Math.min(1, (y - 1.3) / 1.4));
      if (y > 2.4) tmpColor.lerp(cRidgeStone, (y - 2.4) / 1.0);
    } else {
      tmpColor.copy(cRidgeStone).lerp(cPeakMist, Math.min(1, (y - 3.4) / 2.8));
    }
    if (trailDist < 1.9 && y < 0.6) {
      tmpColor.lerp(cValleySand, 0.45 * (1 - trailDist / 1.9));
    }

    colors[i * 3] = tmpColor.r;
    colors[i * 3 + 1] = tmpColor.g;
    colors[i * 3 + 2] = tmpColor.b;
  }
  terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  terrainGeo.computeVertexNormals();

  const solidMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.92,
    metalness: 0.02,
    flatShading: true
  });
  const solidMesh = new THREE.Mesh(terrainGeo, solidMat);
  solidMesh.position.set(0, -1.6, -13);
  scene.add(solidMesh);

  // Subtle topographic contour grid overlay
  const wireMat = new THREE.MeshBasicMaterial({
    color: 0x3f6212,
    wireframe: true,
    transparent: true,
    opacity: 0.075
  });
  const wireMesh = new THREE.Mesh(terrainGeo, wireMat);
  wireMesh.position.set(0, -1.55, -13);
  scene.add(wireMesh);

  // Winding terracotta trekking trail path through the valley
  const trailPts = [];
  for (let i = 0; i <= 32; i++) {
    const z = 14 - i * 1.45;
    const x = Math.sin(z * 0.14) * 2.4;
    const y = createTerrainHeight(x, z + 13) - 1.46;
    trailPts.push(new THREE.Vector3(x, y, z));
  }
  const trailCurve = new THREE.CatmullRomCurve3(trailPts);
  const trailGeo = new THREE.TubeGeometry(trailCurve, 90, 0.14, 5, false);
  const trailMat = new THREE.MeshBasicMaterial({
    color: 0xb4532a,
    transparent: true,
    opacity: 0.58
  });
  const trailMesh = new THREE.Mesh(trailGeo, trailMat);
  scene.add(trailMesh);

  // Stylized 3D conifer trees framing left & right valley ridges
  const treeCount = 116;
  const coneGeo = new THREE.ConeGeometry(0.62, 2.05, 6);
  const trunkGeo = new THREE.CylinderGeometry(0.08, 0.13, 0.62, 5);
  const coneMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.88,
    flatShading: true
  });
  const trunkMat = new THREE.MeshStandardMaterial({
    color: 0x6b4b32,
    roughness: 0.95,
    flatShading: true
  });

  const foliageInst = new THREE.InstancedMesh(coneGeo, coneMat, treeCount);
  const trunkInst = new THREE.InstancedMesh(trunkGeo, trunkMat, treeCount);

  const dummy = new THREE.Object3D();
  const treePalette = [
    new THREE.Color(0x3f6212),
    new THREE.Color(0x4d7c0f),
    new THREE.Color(0x355314),
    new THREE.Color(0x5e8226)
  ];

  let placed = 0;
  let attempts = 0;
  while (placed < treeCount && attempts < 600) {
    attempts++;
    const side = placed % 2 === 0 ? 1 : -1;
    const x = side * (5.2 + Math.random() * 27);
    const zLocal = -24 + Math.random() * 44;
    const y = createTerrainHeight(x, zLocal) - 1.62;
    if (y > 2.9 || y < -3.0) continue;

    const sc = 0.72 + Math.random() * 0.85;
    const rotY = Math.random() * Math.PI * 2;

    dummy.position.set(x, y + 0.3 * sc, zLocal - 13);
    dummy.rotation.set(0, rotY, 0);
    dummy.scale.set(sc, sc, sc);
    dummy.updateMatrix();
    trunkInst.setMatrixAt(placed, dummy.matrix);

    dummy.position.set(x, y + 1.38 * sc, zLocal - 13);
    dummy.updateMatrix();
    foliageInst.setMatrixAt(placed, dummy.matrix);
    foliageInst.setColorAt(placed, treePalette[placed % treePalette.length]);

    placed++;
  }
  foliageInst.count = placed;
  trunkInst.count = placed;
  foliageInst.instanceMatrix.needsUpdate = true;
  if (foliageInst.instanceColor) foliageInst.instanceColor.needsUpdate = true;
  trunkInst.instanceMatrix.needsUpdate = true;
  scene.add(trunkInst);
  scene.add(foliageInst);

  // Floating sunlit mountain pollen / morning mist motes
  const moteCount = 140;
  const moteGeo = new THREE.BufferGeometry();
  const motePositions = new Float32Array(moteCount * 3);
  const moteColors = new Float32Array(moteCount * 3);
  const moteSeeds = new Float32Array(moteCount * 3);

  const motePalette = [
    new THREE.Color(0xfffcf2),
    new THREE.Color(0xdf9f53),
    new THREE.Color(0x88a556)
  ];

  for (let i = 0; i < moteCount; i++) {
    const ix = i * 3;
    motePositions[ix] = (Math.random() - 0.5) * 44;
    motePositions[ix + 1] = Math.random() * 12 - 1.5;
    motePositions[ix + 2] = (Math.random() - 0.5) * 34 - 4;

    const c = motePalette[i % 3];
    moteColors[ix] = c.r;
    moteColors[ix + 1] = c.g;
    moteColors[ix + 2] = c.b;

    moteSeeds[ix] = 0.25 + Math.random() * 0.65;
    moteSeeds[ix + 1] = Math.random() * Math.PI * 2;
    moteSeeds[ix + 2] = 0.5 + Math.random() * 1.2;
  }

  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePositions, 3));
  moteGeo.setAttribute('color', new THREE.BufferAttribute(moteColors, 3));

  const moteTex = createMoteTexture(THREE);
  const moteMat = new THREE.PointsMaterial({
    size: 0.44,
    map: moteTex,
    vertexColors: true,
    transparent: true,
    opacity: 0.72,
    depthWrite: false
  });
  const motes = new THREE.Points(moteGeo, moteMat);
  scene.add(motes);

  // Soft translucent morning cloud wisps drifting above the distant ridges
  const cloudGroup = new THREE.Group();
  const cloudGeo = new THREE.SphereGeometry(1.5, 7, 6);
  const cloudMat = new THREE.MeshStandardMaterial({
    color: 0xfbf4e4,
    roughness: 1,
    metalness: 0,
    transparent: true,
    opacity: 0.42,
    flatShading: true
  });
  const cloudSeeds = [];
  for (let c = 0; c < 6; c++) {
    const cluster = new THREE.Group();
    const puffs = 3;
    for (let k = 0; k < puffs; k++) {
      const m = new THREE.Mesh(cloudGeo, cloudMat);
      m.position.set((k - 1) * 1.65, (k === 1 ? 0.35 : 0), (k % 2) * 0.4);
      m.scale.set(1.25 + (k === 1 ? 0.3 : 0), 0.55, 0.85);
      cluster.add(m);
    }
    const cx = -24 + c * 9.5 + (Math.random() - 0.5) * 3;
    const cy = 6.2 + (c % 3) * 1.1;
    const cz = -16 - (c % 2) * 8;
    cluster.position.set(cx, cy, cz);
    cloudGroup.add(cluster);
    cloudSeeds.push({ mesh: cluster, baseX: cx, speed: 0.14 + (c % 3) * 0.05 });
  }
  scene.add(cloudGroup);

  const state = {
    scrollProgress: 0,
    scrollVelocity: 0,
    pointerX: 0,
    pointerY: 0,
    smoothPointerX: 0,
    smoothPointerY: 0,
    visible: false,
    destroyed: false,
    rafId: 0
  };

  function resize() {
    if (state.destroyed) return;
    const parent = canvas.parentElement;
    if (!parent) return;
    const w = Math.max(1, parent.clientWidth);
    const h = Math.max(1, parent.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  const ro = new ResizeObserver(resize);
  if (canvas.parentElement) ro.observe(canvas.parentElement);
  resize();

  let lastTime = performance.now();
  let driftClock = 0;

  function tick(now) {
    if (state.destroyed || !state.visible) {
      state.rafId = 0;
      return;
    }

    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    state.smoothPointerX += (state.pointerX - state.smoothPointerX) * 0.07;
    state.smoothPointerY += (state.pointerY - state.smoothPointerY) * 0.07;
    state.scrollVelocity *= 0.92;

    const p = state.scrollProgress;
    const velBoost = Math.min(2.2, Math.abs(state.scrollVelocity) * 0.0014);

    // Camera glides along the sunlit mountain valley as the user scrolls
    const targetCamX = Math.sin(p * Math.PI * 1.15) * 3.8 + state.smoothPointerX * 2.0;
    const targetCamY = 4.9 - Math.sin(p * Math.PI) * 0.7 + state.smoothPointerY * 0.85;
    const targetCamZ = 16.4 - p * 9.0;

    camera.position.x += (targetCamX - camera.position.x) * 0.08;
    camera.position.y += (targetCamY - camera.position.y) * 0.08;
    camera.position.z += (targetCamZ - camera.position.z) * 0.08;
    camera.lookAt(
      (p - 0.5) * 4.2 + state.smoothPointerX * 0.75,
      1.3 + state.smoothPointerY * 0.4,
      -12
    );
    camera.rotation.z = -state.smoothPointerX * 0.02 - state.scrollVelocity * 0.000014;

    driftClock += dt * (1 + velBoost * 2.0);
    const mPos = moteGeo.attributes.position.array;
    for (let i = 0; i < moteCount; i++) {
      const ix = i * 3;
      const speed = moteSeeds[ix];
      const phase = moteSeeds[ix + 1];
      const sway = moteSeeds[ix + 2];

      mPos[ix + 1] += dt * speed * (0.45 + velBoost * 1.4);
      mPos[ix] += Math.sin(driftClock * 0.75 + phase) * dt * 0.35 * sway;
      if (mPos[ix + 1] > 10.5) {
        mPos[ix + 1] = -1.5;
        mPos[ix] = (Math.random() - 0.5) * 44;
      }
    }
    moteGeo.attributes.position.needsUpdate = true;

    for (let c = 0; c < cloudSeeds.length; c++) {
      const cs = cloudSeeds[c];
      cs.mesh.position.x += dt * cs.speed * (1 + velBoost * 1.5);
      if (cs.mesh.position.x > 28) cs.mesh.position.x = -28;
    }

    renderer.render(scene, camera);
    state.rafId = requestAnimationFrame(tick);
  }

  const io = new IntersectionObserver(
    (entries) => {
      const isVis = entries[0]?.isIntersecting ?? false;
      state.visible = isVis;
      if (isVis && !state.rafId && !state.destroyed) {
        lastTime = performance.now();
        state.rafId = requestAnimationFrame(tick);
      }
    },
    { rootMargin: '240px 0px' }
  );
  io.observe(canvas);

  return {
    setScroll(progress, velocity) {
      state.scrollProgress = progress;
      state.scrollVelocity = velocity;
    },
    setPointer(nx, ny) {
      state.pointerX = nx;
      state.pointerY = ny;
    },
    destroy() {
      state.destroyed = true;
      cancelAnimationFrame(state.rafId);
      io.disconnect();
      ro.disconnect();
      terrainGeo.dispose();
      solidMat.dispose();
      wireMat.dispose();
      trailGeo.dispose();
      trailMat.dispose();
      coneGeo.dispose();
      trunkGeo.dispose();
      coneMat.dispose();
      trunkMat.dispose();
      moteGeo.dispose();
      moteMat.dispose();
      moteTex.dispose();
      cloudGeo.dispose();
      cloudMat.dispose();
      renderer.dispose();
    }
  };
}

export function cleanupReel3D() {
  if (typeof activeCleanup === 'function') {
    activeCleanup();
    activeCleanup = null;
  }
}

export async function initReel3D({ episodes, lang }) {
  cleanupReel3D();

  const section = document.getElementById('channel');
  const stageEl = document.getElementById('reel-stage');
  const cardsStage = document.getElementById('reel-cards-stage');
  const canvas = document.getElementById('reel-webgl');
  if (!section || !stageEl || !cardsStage) return;

  const cards = [...cardsStage.querySelectorAll('.reel-card')];
  if (!cards.length) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const numEl = document.getElementById('reel-active-num');
  const tagEl = document.getElementById('reel-active-tag');
  const titleEl = document.getElementById('reel-active-title');
  const meterFill = document.getElementById('reel-meter-fill');
  const dots = [...section.querySelectorAll('[data-reel-dot]')];
  const prevBtn = document.getElementById('reel-prev');
  const nextBtn = document.getElementById('reel-next');

  let currentActiveIdx = 0;

  function updateHud(vIndex, progress) {
    const idx = Math.max(0, Math.min(cards.length - 1, Math.round(vIndex)));
    if (idx !== currentActiveIdx || !tagEl?.dataset.init) {
      currentActiveIdx = idx;
      const ep = episodes[idx];
      if (ep) {
        if (numEl) numEl.textContent = `${String(idx + 1).padStart(2, '0')} / ${String(episodes.length).padStart(2, '0')}`;
        if (tagEl) {
          tagEl.textContent = `${ep.tag} · ${ep.id.toUpperCase()}`;
          tagEl.dataset.init = '1';
        }
        if (titleEl) {
          titleEl.textContent = ep.title?.[lang] ?? ep.title?.vi ?? ep.title?.en ?? '';
        }
      }
      dots.forEach((d, di) => {
        const active = di === idx;
        d.classList.toggle('is-active', active);
        d.setAttribute('aria-current', active ? 'true' : 'false');
      });
    }
    if (meterFill) {
      meterFill.style.transform = `scaleX(${Math.max(0.06, progress).toFixed(4)})`;
    }
    if (prevBtn) prevBtn.disabled = idx <= 0;
    if (nextBtn) nextBtn.disabled = idx >= cards.length - 1;
  }

  if (reduceMotion) {
    section.classList.add('is-reduced');
    updateHud(0, 1);
    return;
  }

  let libs;
  try {
    libs = await load3DLibs();
  } catch {
    section.classList.add('is-reduced');
    updateHud(0, 1);
    return;
  }

  if (!document.body.contains(stageEl)) return;

  const { gsap, ScrollTrigger, THREE } = libs;
  const threeStage = canvas ? setupThreeStage(canvas, THREE) : null;

  const state = { vIndex: 0 };
  const maxIndex = Math.max(1, cards.length - 1);

  function layoutCards(vIndex) {
    const vw = cardsStage.clientWidth || window.innerWidth;
    const isMobile = vw < 640;
    const isTablet = vw >= 640 && vw < 1024;
    const spacing = isMobile
      ? Math.max(205, vw * 0.58)
      : isTablet
        ? Math.min(300, vw * 0.33)
        : Math.min(365, Math.max(260, vw * 0.255));

    const roundedActive = Math.round(vIndex);

    cards.forEach((card, i) => {
      const offset = i - vIndex;
      const abs = Math.abs(offset);
      const clamped = Math.min(abs, 3.2);

      const x = offset * spacing;
      const y = Math.pow(clamped, 1.38) * (isMobile ? 10 : 18);
      const z = (1 - Math.min(1, abs)) * (isMobile ? 65 : 120) - Math.pow(clamped, 1.35) * (isMobile ? 110 : 145);
      const rotateY = Math.max(-46, Math.min(46, -offset * (isMobile ? 16 : 19)));
      const rotateZ = offset * 1.4;
      const scale = Math.max(0.64, (isMobile ? 1.02 : 1.08) - clamped * 0.145);
      const opacity = Math.max(0.4, 1 - Math.pow(clamped, 1.12) * 0.2);
      const bright = Math.max(0.76, 1.04 - clamped * 0.1);
      const zIdx = Math.round(100 - abs * 12);

      gsap.set(card, {
        xPercent: -50,
        yPercent: -50,
        x,
        y,
        z,
        rotationY: rotateY,
        rotationZ: rotateZ,
        scale,
        opacity,
        zIndex: zIdx,
        force3D: true
      });

      card.style.setProperty('--card-bright', bright.toFixed(3));
      card.classList.toggle('is-active', i === roundedActive);
    });
  }

  layoutCards(0);
  updateHud(0, 0);

  const headerOffset = () => {
    const h = document.querySelector('.site-header')?.getBoundingClientRect().height || 62;
    return Math.round(h);
  };

  // GSAP ScrollTrigger pinning + scrubbed 3D orbit
  const st = ScrollTrigger.create({
    trigger: stageEl,
    start: () => `top ${headerOffset()}px`,
    end: () => `+=${Math.max(1350, maxIndex * 430)}`,
    pin: true,
    pinSpacing: true,
    anticipatePin: 1,
    scrub: 0.6,
    invalidateOnRefresh: true,
    onUpdate: (self) => {
      const p = self.progress;
      state.vIndex = p * maxIndex;
      layoutCards(state.vIndex);
      updateHud(state.vIndex, p);
      if (threeStage) threeStage.setScroll(p, self.getVelocity());
    },
    onRefresh: () => {
      layoutCards(state.vIndex);
    }
  });

  // Smooth, interruptible auto-glide using GSAP when scrolling down from #diary into #channel
  let glideTween = null;
  let hasAutoDocked = false;
  let skipAutoDockUntil = 0;

  function cancelAutoGlide() {
    if (glideTween) {
      glideTween.kill();
      glideTween = null;
    }
  }

  function smoothGlideTo(targetY, duration = 0.68) {
    cancelAutoGlide();
    const proxy = { y: window.scrollY };
    if (Math.abs(targetY - proxy.y) < 8) return;
    let lastSetY = proxy.y;

    glideTween = gsap.to(proxy, {
      y: targetY,
      duration,
      ease: 'power3.out',
      onUpdate: () => {
        if (Math.abs(window.scrollY - lastSetY) > 18) {
          cancelAutoGlide();
          return;
        }
        lastSetY = proxy.y;
        window.scrollTo({ top: proxy.y, behavior: 'instant' });
      },
      onComplete: () => {
        window.scrollTo({ top: targetY, behavior: 'instant' });
        glideTween = null;
      }
    });
  }

  // Cancel auto-glide immediately if the user interacts manually
  const onUserScrollIntent = (e) => {
    if (e.type === 'keydown') {
      const keys = ['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Space', 'Home', 'End', ' '];
      if (!keys.includes(e.key)) return;
    }
    cancelAutoGlide();
  };
  window.addEventListener('wheel', onUserScrollIntent, { passive: true });
  window.addEventListener('touchstart', onUserScrollIntent, { passive: true });
  window.addEventListener('pointerdown', onUserScrollIntent, { passive: true });
  window.addEventListener('keydown', onUserScrollIntent);

  // Skip auto-docking when user clicks an anchor link to jump past #channel (e.g. #coffee or #diary) or back-to-top HUD
  const onAnchorJump = (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (link && link.getAttribute('href') !== '#channel') {
      skipAutoDockUntil = performance.now() + 1600;
      cancelAutoGlide();
      return;
    }
    if (e.target.closest('#alt-sticky-hud')) {
      skipAutoDockUntil = performance.now() + 1600;
      cancelAutoGlide();
    }
  };
  document.addEventListener('click', onAnchorJump, true);

  const entryTrigger = ScrollTrigger.create({
    trigger: section,
    start: 'top 78%',
    end: () => `top ${headerOffset() + 8}px`,
    invalidateOnRefresh: true,
    onEnter: (self) => {
      if (hasAutoDocked) return;
      if (performance.now() < skipAutoDockUntil) return;
      if (self.direction !== 1) return;
      const destY = st.start;
      if (window.scrollY < destY - 16) {
        hasAutoDocked = true;
        smoothGlideTo(destY, 0.68);
      }
    },
    onLeaveBack: () => {
      hasAutoDocked = false;
    }
  });

  // Subtle entrance polish for header when entering view
  const headItems = section.querySelectorAll('.reel-head-anim');
  const introAnim = headItems.length
    ? gsap.from(headItems, {
        y: 18,
        duration: 0.6,
        stagger: 0.06,
        ease: 'power2.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: stageEl,
          start: 'top 86%',
          once: true
        }
      })
    : null;

  function scrollToEpisode(targetIdx) {
    skipAutoDockUntil = performance.now() + 1000;
    const clamped = Math.max(0, Math.min(maxIndex, targetIdx));
    const targetProgress = clamped / maxIndex;
    const targetY = st.start + (st.end - st.start) * targetProgress;
    smoothGlideTo(targetY, 0.55);
  }

  const onControlClick = (e) => {
    const dot = e.target.closest('[data-reel-dot]');
    if (dot) {
      scrollToEpisode(Number(dot.dataset.reelDot));
      return;
    }
    if (e.target.closest('#reel-prev')) {
      scrollToEpisode(currentActiveIdx - 1);
      return;
    }
    if (e.target.closest('#reel-next')) {
      scrollToEpisode(currentActiveIdx + 1);
    }
  };
  section.addEventListener('click', onControlClick);

  const stageRotY = gsap.quickTo(cardsStage, 'rotationY', { duration: 0.55, ease: 'power2.out' });
  const stageRotX = gsap.quickTo(cardsStage, 'rotationX', { duration: 0.55, ease: 'power2.out' });

  const onPointerMove = (e) => {
    const rect = stageEl.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
    stageRotY(nx * 4.2);
    stageRotX(-ny * 2.8);
    if (threeStage) threeStage.setPointer(nx, ny);

    const card = e.target.closest('.reel-card');
    if (card) {
      const cr = card.getBoundingClientRect();
      const mx = ((e.clientX - cr.left) / Math.max(1, cr.width)) * 100;
      const my = ((e.clientY - cr.top) / Math.max(1, cr.height)) * 100;
      card.style.setProperty('--mx', `${mx.toFixed(1)}%`);
      card.style.setProperty('--my', `${my.toFixed(1)}%`);
    }
  };

  const onPointerLeave = () => {
    stageRotY(0);
    stageRotX(0);
    if (threeStage) threeStage.setPointer(0, 0);
  };

  stageEl.addEventListener('pointermove', onPointerMove, { passive: true });
  stageEl.addEventListener('pointerleave', onPointerLeave);

  const onResize = () => {
    layoutCards(state.vIndex);
    ScrollTrigger.refresh();
  };
  window.addEventListener('resize', onResize, { passive: true });

  requestAnimationFrame(() => ScrollTrigger.refresh());

  activeCleanup = () => {
    cancelAutoGlide();
    st.kill();
    entryTrigger.kill();
    introAnim?.scrollTrigger?.kill();
    introAnim?.kill();
    section.removeEventListener('click', onControlClick);
    stageEl.removeEventListener('pointermove', onPointerMove);
    stageEl.removeEventListener('pointerleave', onPointerLeave);
    window.removeEventListener('resize', onResize);
    window.removeEventListener('wheel', onUserScrollIntent);
    window.removeEventListener('touchstart', onUserScrollIntent);
    window.removeEventListener('pointerdown', onUserScrollIntent);
    window.removeEventListener('keydown', onUserScrollIntent);
    document.removeEventListener('click', onAnchorJump, true);
    if (threeStage) threeStage.destroy();
  };
}
