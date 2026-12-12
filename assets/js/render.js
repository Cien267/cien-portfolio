// Render dynamic sections from content data.
import {
  CHANNEL,
  PERSON,
  L,
  DEV,
  ROAM,
  SKILLS,
  EXPERIENCE,
  PROJECTS,
  INTERSECTION,
  TRAILS,
  EPISODES,
  COFFEE_LAB,
  ELEVATION_MILESTONES,
} from "./content.js"

export const t = (obj, lang) =>
  obj && typeof obj === "object" && !Array.isArray(obj)
    ? (obj[lang] ?? obj.vi ?? obj.en ?? "")
    : (obj ?? "")
export const s = (key, lang) => (L[lang] && L[lang][key]) ?? key
const esc = (str) =>
  String(str ?? "").replace(
    /[&<>"]/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c],
  )
const renderVideoLink = (channelUrl, videoId) =>
  `${channelUrl}/video/${videoId}`

function clue(text, label) {
  return `<button class="clue" type="button" data-clue aria-label="clue">${label ?? "?"}<span class="tip">${esc(text)}</span></button>`
}

function ph(label, cls = "") {
  return `<div class="ph ${cls}" data-label="${esc(label)}" role="img" aria-label="${esc(label)}"></div>`
}

function media(img, label, cls = "") {
  if (img)
    return `<img src="${esc(img)}" alt="${esc(label)}" loading="lazy" class="${cls}" onerror="this.replaceWith(Object.assign(document.createElement('div'),{className:'ph ${cls}',dataset:{label:'${esc(label)}'}}))">`
  return ph(label, cls)
}

// =====================================================================
// DEVELOPER (Light Technical Dossier)
// =====================================================================
const ROLE_PRESETS = [
  { id: "all", query: "", label: { vi: "Tất cả", en: "All" } },
  {
    id: "fullstack",
    query: "React .NET",
    label: { vi: "React + .NET", en: "React + .NET" },
  },
  {
    id: "vue",
    query: "Vue",
    label: { vi: "Vue Scale / Micro-FE", en: "Vue Scale / Micro-FE" },
  },
  {
    id: "offline",
    query: "Three.js IndexedDB",
    label: { vi: "3D & Offline PWA", en: "3D & Offline PWA" },
  },
  {
    id: "solo",
    query: "Supabase Node.js IndexedDB",
    label: { vi: "Product 0→1", en: "Product 0→1" },
  },
]

function projectArchNodes(project) {
  const map = {
    "Zamm — Mortgage Platform": [
      ["React UI", "Charts + Export"],
      ["C# / .NET", "REST API + Audit"],
      ["SQL Server", "Loan Book Data"],
    ],
    "KShip · Checking Price & Creating Orders Widget": [
      ["Host Apps", "Multi-carrier"],
      ["Vue 3 + Pinia", "Micro-FE (-90% build)"],
      ["IndexedDB", "Client Cache"],
    ],
    "KShip · Order & Cashflow Management": [
      ["Vue 2/3 UI", "BootstrapVue"],
      ["Order Engine", "COD & Settlement"],
      ["Chart.js", "Analytics"],
    ],
    Vegu: [
      ["Fabric.js", "2D SVG Editor"],
      ["Three.js", "2D ↔ 3D Sync"],
      ["three-bvh-csg", "Emboss / Cut CSG"],
    ],
    Cienergy: [
      ["Mobile UI", "HTML / Tailwind / JS"],
      ["CF Workers", "Edge Serverless"],
      ["Supabase + Bot", "DB & Telegram"],
    ],
    "Só Trọ": [
      ["Astro + Vue", "PrimeVue UI"],
      ["Node.js", "Billing & Alerts"],
      ["MySQL", "Contracts & Rooms"],
    ],
    "Forge · Personal Fitness OS": [
      ["React + Shadcn", "Workout & Timer"],
      ["Recharts", "1RM & Volume"],
      ["Dexie + IDB", "Offline-first"],
    ],
  }
  if (map[project.name]) return map[project.name]
  const st = project.stack || []
  return [
    [st[0] || "Client", "Interface"],
    [st[1] || "Core", "Application"],
    [st[2] || "Data", "Storage"],
  ]
}

function renderArchSvg(project, lang) {
  const nodes = projectArchNodes(project)
  const Lx = L[lang]
  const w = 360,
    h = 84
  const xs = [8, 130, 252]
  const bw = 100,
    bh = 50,
    y = 17
  const boxes = nodes
    .map(([title, sub], idx) => {
      const x = xs[idx]
      const isCore = idx === 1 ? " is-core" : ""
      const arrow =
        idx < nodes.length - 1
          ? `<line class="arch-edge" x1="${x + bw}" y1="${y + bh / 2}" x2="${xs[idx + 1] - 4}" y2="${y + bh / 2}"/><polygon points="${xs[idx + 1] - 5},${y + bh / 2 - 3} ${xs[idx + 1]},${y + bh / 2} ${xs[idx + 1] - 5},${y + bh / 2 + 3}" fill="var(--accent)"/>`
          : ""
      return `
      <rect class="arch-node-box${isCore}" x="${x}" y="${y}" width="${bw}" height="${bh}" rx="2"/>
      <text class="arch-node-label" x="${x + bw / 2}" y="${y + 21}" text-anchor="middle">${esc(title)}</text>
      <text class="arch-node-sub" x="${x + bw / 2}" y="${y + 36}" text-anchor="middle">${esc(sub)}</text>
      ${arrow}`
    })
    .join("")

  return `
    <div class="arch-card">
      <div class="arch-title"><span>${esc(Lx.archTitle)}</span><span>${esc(project.stack[0] || "")} → ${esc(project.stack[project.stack.length - 1] || "")}</span></div>
      <svg class="arch-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(project.name)} ${esc(Lx.archTitle)}">${boxes}</svg>
    </div>`
}

export function renderDev(root, lang) {
  const d = DEV[lang]
  const Lx = L[lang]

  root.innerHTML = `
  <div class="dev-workspace" id="dev-workspace">
    <div class="container">
      <div class="dev-shell">
        <aside class="dev-rail" aria-label="Profile index">
          <div>
            <span class="rail-status"><span class="dot"></span> ${esc(PERSON.availability[lang])} · ${esc(PERSON.location[lang])}</span>
            <h2 class="rail-name">${esc(PERSON.fullName)}</h2>
            <p class="rail-role">${esc(PERSON.role[lang])} (${esc(PERSON.name)})</p>
            <p class="rail-meta">${esc(PERSON.certification)} · PTIT IT</p>
          </div>

          <div class="rail-actions">
            <button class="btn btn-primary" type="button" id="copy-email-btn">${esc(Lx.copyEmail)}</button>
            <button class="btn btn-ghost" type="button" id="print-cv-btn">${esc(Lx.printCv)}</button>
          </div>

          <nav class="rail-nav" aria-label="Sections">
            <a href="#top" data-rail-link="top"><span><span class="idx">00</span>${lang === "vi" ? "Tổng quan" : "Overview"}</span></a>
            <a href="#experience" data-rail-link="experience"><span><span class="idx">01</span>${esc(d.expTitle)}</span><span class="cnt">${EXPERIENCE.length}</span></a>
            <a href="#skills" data-rail-link="skills"><span><span class="idx">02</span>${esc(Lx.navSkills)}</span><span class="cnt">${SKILLS.length}</span></a>
            <a href="#projects" data-rail-link="projects"><span><span class="idx">03</span>${esc(Lx.navProjects)}</span><span class="cnt" id="rail-proj-count">${PROJECTS.length}</span></a>
            <a href="#intersection" data-rail-link="intersection"><span><span class="idx">04</span>${esc(Lx.navIntersect)}</span><span class="cnt">${INTERSECTION.length}</span></a>
            <a href="#contact" data-rail-link="contact"><span><span class="idx">05</span>${esc(Lx.navContact)}</span></a>
          </nav>
        </aside>

        <div class="dev-content">
          <section class="dev-hero" id="top">
            <h1>${esc(d.headline)} <span style="color:var(--accent)">${esc(PERSON.name)}</span></h1>
            <p class="dev-hero-sub">${esc(d.sub)}</p>
            <p class="dev-hero-intro">${esc(d.intro)}</p>

            <div class="tldr-grid">
              <div class="tldr-cell">
                <div class="tldr-label">${esc(Lx.tldrExp)}</div>
                <div class="tldr-val">${esc(PERSON.years)} ${lang === "vi" ? "năm" : "years"}</div>
                <div class="tldr-note">Enterprise SaaS & Web</div>
              </div>
              <div class="tldr-cell">
                <div class="tldr-label">${esc(Lx.tldrStack)}</div>
                <div class="tldr-val">React · Vue · .NET</div>
                <div class="tldr-note">TypeScript · NestJS · SQL</div>
              </div>
              <div class="tldr-cell">
                <div class="tldr-label">${esc(Lx.tldrEdu)}</div>
                <div class="tldr-val">PTIT IT (2018–2022)</div>
                <div class="tldr-note">${lang === "vi" ? "Kỹ sư CNTT" : "Engineer Degree"}</div>
              </div>
              <div class="tldr-cell">
                <div class="tldr-label">${esc(Lx.tldrLang)}</div>
                <div class="tldr-val">TOEIC 905 / 990</div>
                <div class="tldr-note">${lang === "vi" ? "Làm việc trực tiếp team Mỹ" : "Daily US team collab"}</div>
              </div>
            </div>

            <div class="matcher" id="role-matcher">
              <div class="matcher-top">
                <div class="matcher-presets">
                  <span class="matcher-label">${esc(Lx.matcherLabel)}:</span>
                  ${ROLE_PRESETS.map(
                    (pr, idx) => `
                    <button class="preset-btn${idx === 0 ? " is-active" : ""}" type="button" data-preset="${esc(pr.id)}" data-query="${esc(pr.query)}">${esc(pr.label[lang])}</button>
                  `,
                  ).join("")}
                </div>
                <button class="btn-xs" type="button" id="copy-brief-btn">${esc(Lx.copyBrief)}</button>
              </div>
              <div class="matcher-input-row">
                <span class="matcher-prompt">fit&gt;</span>
                <input class="matcher-input" id="matcher-input" type="text" value="" placeholder="${esc(Lx.matcherPlaceholder)}" aria-label="${esc(Lx.matcherPlaceholder)}">
                <div class="matcher-status" id="matcher-status">
                  <span><strong id="match-count">${PROJECTS.length}/${PROJECTS.length}</strong> ${esc(Lx.matches)}</span>
                  <button class="btn-xs" type="button" id="matcher-clear" hidden>${esc(Lx.clearFilter)}</button>
                </div>
              </div>
            </div>
          </section>

          <section class="dev-sec" id="experience">
            <div class="dev-sec-head">
              <div class="dev-sec-title">
                <span class="dev-sec-num">${esc(d.secExpNum)}</span>
                <h2>${esc(d.expTitle)}</h2>
              </div>
              <p class="dev-sec-sub">${esc(d.expSub)}</p>
            </div>
            <div class="exp-list">
              ${EXPERIENCE.map((e, i) => {
                const period = lang === "vi" ? e.periodVi || e.period : e.period
                const searchBlob =
                  `${e.org} ${t(e.role, lang)} ${t(e.summary, lang)}`.toLowerCase()
                return `
                  <article class="exp-row" data-exp-idx="${i}" data-search="${esc(searchBlob)}">
                    <div class="exp-period">
                      <div>${esc(period)}</div>
                      <div class="exp-loc">${esc(t(e.location, lang))}</div>
                    </div>
                    <div>
                      <div class="exp-head">
                        <span class="exp-org">${esc(e.org)}</span>
                        <span class="exp-role">${esc(t(e.role, lang))}</span>
                      </div>
                      <p class="exp-summary">${esc(t(e.summary, lang))}</p>
                    </div>
                  </article>`
              }).join("")}
            </div>
          </section>

          <section class="dev-sec" id="skills">
            <div class="dev-sec-head">
              <div class="dev-sec-title">
                <span class="dev-sec-num">${esc(d.secSkillsNum)}</span>
                <h2>${esc(d.skillsTitle)}</h2>
              </div>
              <p class="dev-sec-sub">${esc(Lx.clickSkillHint)}</p>
            </div>
            <div class="skills-matrix">
              ${SKILLS.map(
                (g) => `
                <div class="skill-cell">
                  <h3>${esc(t(g.group, lang))}</h3>
                  <div class="skill-items">
                    ${g.items.map((item) => `<button class="skill-chip" type="button" data-skill="${esc(item)}">${esc(item)}</button>`).join("")}
                  </div>
                </div>`,
              ).join("")}
            </div>
            <p class="skills-foot">${esc(PERSON.education[lang])} · ${esc(PERSON.certification)}</p>
          </section>

          <section class="dev-sec" id="projects">
            <div class="dev-sec-head">
              <div class="dev-sec-title">
                <span class="dev-sec-num">${esc(d.secProjNum)}</span>
                <h2>${esc(d.projTitle)}</h2>
              </div>
              <div class="ledger-controls">
                <button class="btn-xs" type="button" id="ledger-toggle-all" data-state="collapsed">${esc(Lx.expandAll)}</button>
              </div>
              <p class="dev-sec-sub">${esc(d.projSub)}</p>
            </div>

            <div class="ledger" id="project-ledger">
              ${PROJECTS.map((p, i) => {
                const searchBlob =
                  `${p.name} ${t(p.type, lang)} ${t(p.role, lang)} ${p.stack.join(" ")} ${t(p.summary, lang)}`.toLowerCase()
                return `
                  <article class="ledger-row" data-proj-idx="${i}" data-search="${esc(searchBlob)}">
                    <button class="ledger-trigger" type="button" aria-expanded="false" aria-controls="proj-detail-${i}">
                      <span class="ledger-num">${String(i + 1).padStart(2, "0")}</span>
                      <span class="ledger-year">${esc(p.year)}</span>
                      <span class="ledger-title-wrap">
                        <span class="ledger-name">${esc(p.name)}</span>
                        <span class="ledger-type" style="display:block">${esc(t(p.type, lang))}</span>
                      </span>
                      <span class="ledger-stack-preview">
                        ${p.stack
                          .slice(0, 4)
                          .map(
                            (st) =>
                              `<span class="mini-tag" data-mini-tag="${esc(st)}">${esc(st)}</span>`,
                          )
                          .join("")}
                      </span>
                      <span class="ledger-chevron" aria-hidden="true">+</span>
                    </button>
                    <div class="ledger-detail" id="proj-detail-${i}" hidden>
                      <div>
                        <p class="ledger-summary">${esc(t(p.summary, lang))}</p>
                        <div class="ledger-meta">
                          <span>${esc(Lx.role)}: <b>${esc(t(p.role, lang))}</b></span>
                          <span>${esc(Lx.team)}: <b>${esc(p.team)}</b></span>
                          <span>${esc(Lx.period)}: <b>${esc(p.year)}</b></span>
                        </div>
                        <div class="ledger-full-stack">
                          ${p.stack.map((st) => `<span class="mini-tag" data-mini-tag="${esc(st)}">${esc(st)}</span>`).join("")}
                        </div>
                        ${p.link ? `<div class="ledger-actions"><a class="btn btn-ghost" href="${esc(p.link)}" target="_blank" rel="noopener">${esc(Lx.viewLive)} ↗</a></div>` : ""}
                      </div>
                      <div>
                        ${p.image ? `<div style="margin-bottom:.75rem">${media(p.image, p.name + " preview")}</div>` : ""}
                        ${renderArchSvg(p, lang)}
                      </div>
                    </div>
                  </article>`
              }).join("")}
              <div class="ledger-empty" id="ledger-empty" hidden>${esc(Lx.noProjectMatch)}</div>
            </div>
          </section>

          <section class="dev-sec" id="intersection">
            <div class="dev-sec-head">
              <div class="dev-sec-title">
                <span class="dev-sec-num">${esc(d.secInterNum)}</span>
                <h2>${esc(d.interTitle)}</h2>
              </div>
              <p class="dev-sec-sub">${esc(d.interSub)}</p>
            </div>
            <div class="inter-grid">
              ${INTERSECTION.map(
                (it) => `
                <article class="inter-cell">
                  <span class="badge ${it.real ? "real" : ""}">${it.real ? esc(Lx.real) : esc(Lx.sample)}</span>
                  <h3>${esc(t(it.name, lang))}</h3>
                  <div class="inter-tag">${esc(t(it.tag, lang))}</div>
                  <p>${esc(t(it.body, lang))}</p>
                </article>`,
              ).join("")}
            </div>
          </section>

          <section class="dev-sec" id="contact">
            <div class="contact-strip">
              <div>
                <div class="dev-sec-title">
                  <span class="dev-sec-num">05</span>
                  <h2>${esc(Lx.contactTitle)}</h2>
                </div>
                <p class="dev-sec-sub" style="margin-top:.35rem">${esc(Lx.contactSub)}</p>
              </div>
              <div class="contact-links">
                <a class="btn btn-primary" href="mailto:${esc(PERSON.email)}">${esc(PERSON.email)}</a>
                <a class="btn btn-ghost" href="tel:${esc(PERSON.phoneHref)}">${esc(PERSON.phone)}</a>
                <a class="btn btn-ghost" href="${esc(CHANNEL.url)}" target="_blank" rel="noopener">${esc(Lx.socialChannel)} ↗</a>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  </div>`
}

// =====================================================================
// ROAMELLER (Scroll-Craft × 3-Method Field Coffee Lab)
// =====================================================================
export function formatSec(sec) {
  const s = Math.max(0, Math.round(sec))
  const m = Math.floor(s / 60)
  const r = s % 60
  return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`
}

export function trailPathData(seed, w = 360, h = 190) {
  const amp = 28 + (seed.length % 14)
  let path = `M16 ${h - 32}`
  let lastX = 16,
    lastY = h - 32
  for (let x = 16; x <= w - 16; x += 14) {
    const y = Math.max(
      24,
      Math.min(
        h - 24,
        h -
          36 -
          Math.abs(Math.sin((x + seed.length * 11) / 48) * amp) -
          Math.cos((x + seed.length * 5) / 72) * (amp * 0.35),
      ),
    )
    lastX = x
    lastY = y
    path += ` L${x} ${y.toFixed(1)}`
  }
  const contours = [0, 18, 36, 54]
    .map((off) => {
      let p = `M0 ${h - 14 + off * 0.35}`
      for (let x = 0; x <= w; x += 20) {
        const y =
          h -
          18 +
          off * 0.3 -
          Math.sin((x + seed.length * 9) / 42) * (amp * 0.65) -
          Math.cos((x + seed.length * 4) / 68) * (amp * 0.25)
        p += ` L${x} ${y.toFixed(1)}`
      }
      return `<path d="${p}" fill="none" stroke="#3F6212" stroke-width="0.8" opacity="${(0.45 - off * 0.006).toFixed(2)}"/>`
    })
    .join("")
  return { path, contours, lastX, lastY: Number(lastY.toFixed(1)) }
}

export function trailAtlasSvg(tr) {
  const w = 360,
    h = 190
  const { path, contours, lastX, lastY } = trailPathData(tr.id, w, h)
  return `
    <svg class="atlas-svg" id="atlas-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(tr.id)} topographic route">
      <rect width="${w}" height="${h}" fill="#F4EAD2"/>
      ${contours}
      <path class="atlas-route" id="atlas-route" d="${path}" pathLength="100" fill="none" stroke="#B4532A" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="16" cy="${h - 32}" r="4.5" fill="#B4532A"/>
      <circle cx="${lastX}" cy="${lastY}" r="4.5" fill="#1E4E5F"/>
      <text x="24" y="20" font-family="JetBrains Mono, monospace" font-size="9" fill="#6B5C49">${esc(tr.km)} KM · ${esc(tr.elevation)}M</text>
    </svg>`
}

export function brewSvgFor(methodId) {
  if (methodId === "phin") {
    return `
      <svg class="brew-svg" viewBox="0 0 260 280" aria-hidden="true">
        <defs>
          <clipPath id="phinChamberClip"><rect x="88" y="66" width="84" height="80"/></clipPath>
          <clipPath id="phinGlassClip"><path d="M86 156 h88 l-8 98 a6 6 0 0 1 -6 6 H100 a6 6 0 0 1 -6 -6 z"/></clipPath>
        </defs>
        <!-- glass cup & liquid -->
        <g clip-path="url(#phinGlassClip)">
          <g class="phin-ice-milk">
            <rect x="86" y="234" width="88" height="28" fill="#F3E6CE"/>
            <rect x="100" y="190" width="22" height="22" rx="3" fill="#FFFFFF" opacity="0.55" transform="rotate(-10 111 201)"/>
            <rect x="134" y="186" width="24" height="24" rx="3" fill="#FFFFFF" opacity="0.5" transform="rotate(14 146 198)"/>
          </g>
          <rect class="phin-glass-liq" x="86" y="176" width="88" height="84" fill="#2E1608"/>
        </g>
        <path d="M86 156 h88 l-8 98 a6 6 0 0 1 -6 6 H100 a6 6 0 0 1 -6 -6 z" fill="none" stroke="currentColor" stroke-width="2"/>
        <!-- drops -->
        <circle class="phin-drop d1" cx="126" cy="156" r="2.8" fill="#3A1E0C"/>
        <circle class="phin-drop d2" cx="134" cy="178" r="2.5" fill="#5A3014"/>
        <!-- phin body & coffee bed -->
        <g clip-path="url(#phinChamberClip)">
          <rect class="phin-water-lvl" x="89" y="72" width="82" height="54" fill="#9E6234" opacity="0.65"/>
          <rect x="89" y="126" width="82" height="20" fill="#3A1E0C"/>
        </g>
        <rect x="88" y="64" width="84" height="84" fill="none" stroke="currentColor" stroke-width="2"/>
        <path d="M172 82 h14 q10 0 10 14 v14 q0 14 -10 14 h-14" fill="none" stroke="currentColor" stroke-width="2"/>
        <!-- gravity press -->
        <line x1="130" y1="90" x2="130" y2="124" stroke="currentColor" stroke-width="2"/>
        <line x1="94" y1="124" x2="166" y2="124" stroke="currentColor" stroke-width="2.5"/>
        <!-- phin base plate -->
        <line x1="72" y1="148" x2="188" y2="148" stroke="currentColor" stroke-width="2.5"/>
        <!-- lid & pour stream -->
        <path class="phin-stream" d="M156 18 Q134 40 130 74" fill="none" stroke="#1E4E5F" stroke-width="2.4"/>
        <g class="phin-lid">
          <path d="M82 64 h96 l-6 -8 H88 z" fill="var(--surface)" stroke="currentColor" stroke-width="2"/>
          <rect x="123" y="48" width="14" height="8" rx="2" fill="var(--surface)" stroke="currentColor" stroke-width="2"/>
        </g>
      </svg>`
  }

  if (methodId === "moka") {
    return `
      <svg class="brew-svg" viewBox="0 0 260 280" aria-hidden="true">
        <defs>
          <clipPath id="mokaUpperClip"><path d="M86 52 h88 l-10 80 H96 z"/></clipPath>
          <clipPath id="mokaBoilerClip"><path d="M92 148 h76 l10 88 H82 z"/></clipPath>
        </defs>
        <!-- stove stand & flame -->
        <line x1="70" y1="244" x2="190" y2="244" stroke="currentColor" stroke-width="2"/>
        <line x1="96" y1="244" x2="88" y2="268" stroke="currentColor" stroke-width="2"/>
        <line x1="164" y1="244" x2="172" y2="268" stroke="currentColor" stroke-width="2"/>
        <g class="moka-flame">
          <path d="M112 268 Q120 246 130 242 Q140 246 148 268 Z" fill="#B4532A"/>
          <path d="M120 268 Q125 254 130 250 Q135 254 140 268 Z" fill="#FBBF24"/>
        </g>
        <!-- lower boiler -->
        <g clip-path="url(#mokaBoilerClip)">
          <rect class="moka-boiler-liq" x="80" y="168" width="100" height="68" fill="#1E4E5F" opacity="0.38"/>
          <g class="moka-bubbles">
            <circle cx="108" cy="214" r="3" fill="#1E4E5F"/>
            <circle cx="136" cy="204" r="2.5" fill="#1E4E5F"/>
            <circle cx="152" cy="218" r="3.2" fill="#1E4E5F"/>
          </g>
        </g>
        <path d="M92 148 h76 l10 88 H82 z" fill="none" stroke="currentColor" stroke-width="2"/>
        <!-- safety valve -->
        <circle cx="176" cy="166" r="3.5" fill="#B4532A"/>
        <!-- funnel basket + siphon tube -->
        <rect x="86" y="132" width="88" height="16" fill="#3A1E0C" opacity="0.88" stroke="currentColor" stroke-width="2"/>
        <rect x="125" y="148" width="10" height="78" fill="none" stroke="currentColor" stroke-width="1.8"/>
        <!-- upper collector & siphon stream -->
        <g clip-path="url(#mokaUpperClip)">
          <rect class="moka-upper-liq" x="86" y="84" width="88" height="48" fill="#3A1E0C"/>
          <path class="moka-siphon" d="M126 76 Q114 82 110 112" fill="none" stroke-width="2.5"/>
          <path class="moka-siphon" d="M134 76 Q146 82 150 112" fill="none" stroke-width="2.5"/>
          <path d="M122 132 L125 74 h10 L138 132" fill="var(--surface)" stroke="currentColor" stroke-width="1.8"/>
        </g>
        <path d="M86 52 h88 l-10 80 H96 z" fill="none" stroke="currentColor" stroke-width="2"/>
        <!-- spout & handle -->
        <path d="M86 54 L70 64 L88 76" fill="none" stroke="currentColor" stroke-width="2"/>
        <path d="M174 64 h16 q12 0 12 18 v20 q0 14 -12 14 h-20" fill="none" stroke="currentColor" stroke-width="2"/>
        <!-- hinged lid -->
        <g class="moka-lid">
          <path d="M84 52 L130 34 L176 52 Z" fill="var(--surface)" stroke="currentColor" stroke-width="2"/>
          <rect x="123" y="24" width="14" height="10" rx="2" fill="var(--surface)" stroke="currentColor" stroke-width="2"/>
        </g>
      </svg>`
  }

  // default: Pour-over V60
  return `
    <svg class="brew-svg" viewBox="0 0 260 280" aria-hidden="true">
      <defs>
        <clipPath id="v60ConeClip"><path d="M84 82 h92 l-32 66 H116 z"/></clipPath>
        <clipPath id="v60CarafeClip"><path d="M94 170 h72 l14 78 a8 8 0 0 1 -8 8 H88 a8 8 0 0 1 -8 -8 z"/></clipPath>
      </defs>
      <!-- gooseneck kettle -->
      <g class="v60-kettle">
        <path d="M188 30 h44 l6 36 h-56 z" fill="var(--surface-2)" stroke="currentColor" stroke-width="2"/>
        <path d="M188 54 C166 56 164 42 152 44" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M232 36 h12 q8 0 8 10 v10 q0 8 -8 8 h-8" fill="none" stroke="currentColor" stroke-width="2"/>
      </g>
      <!-- water stream & drip -->
      <path class="v60-stream" d="M137 52 Q131 74 130 112" fill="none" stroke="#1E4E5F" stroke-width="2.2"/>
      <line class="v60-drip" x1="130" y1="150" x2="130" y2="176" stroke="#5A3014" stroke-width="2.2"/>
      <!-- V60 cone & slurry -->
      <g clip-path="url(#v60ConeClip)">
        <rect class="v60-slurry" x="84" y="102" width="92" height="46" fill="#5A3014" opacity="0.88"/>
      </g>
      <g class="v60-co2">
        <circle cx="118" cy="116" r="2.6" fill="#FBF4E4"/>
        <circle cx="131" cy="112" r="3" fill="#FBF4E4"/>
        <circle cx="143" cy="118" r="2.4" fill="#FBF4E4"/>
      </g>
      <path d="M84 82 h92 l-32 66 H116 z" fill="none" stroke="currentColor" stroke-width="2"/>
      <line x1="78" y1="148" x2="182" y2="148" stroke="currentColor" stroke-width="2.5"/>
      <!-- glass carafe -->
      <g clip-path="url(#v60CarafeClip)">
        <rect class="v60-carafe-liq" x="80" y="188" width="100" height="68" fill="#5A3014"/>
      </g>
      <path d="M94 170 h72 l14 78 a8 8 0 0 1 -8 8 H88 a8 8 0 0 1 -8 -8 z" fill="none" stroke="currentColor" stroke-width="2"/>
      <path d="M170 184 h14 q12 0 12 18 v16 q0 12 -12 12 h-8" fill="none" stroke="currentColor" stroke-width="2"/>
    </svg>`
}

export function renderRoam(root, lang) {
  const r = ROAM[lang]
  const Lx = L[lang]
  const firstTrail = TRAILS[0]
  const defaultMethod = COFFEE_LAB[0]
  const renderType = (type) => {
    if (type === "trekking") {
      return esc(Lx.trekking)
    } else if (type === "hiking") {
      return esc(Lx.hiking)
    } else {
      return esc(Lx.selfDrive)
    }
  }

  root.innerHTML = `
  <div class="roam-journal" id="roam-journal">
    <div class="roam-scroll-bar" aria-hidden="true"></div>

    <!-- ACT I: DEPARTURE HERO -->
    <section class="roam-hero" id="top">
      <div class="hero-contours" aria-hidden="true">
        <svg viewBox="0 0 1200 600" preserveAspectRatio="xMidYMid slice">
          <g fill="none" stroke="#3F6212" stroke-width="1">
            <path d="M-40 480 Q240 260 560 340 T1240 180"/>
            <path d="M-40 520 Q260 310 600 390 T1240 240"/>
            <path d="M-40 560 Q280 360 640 440 T1240 300"/>
            <path d="M120 620 Q400 410 720 470 T1240 370"/>
            <path d="M-40 360 Q220 150 520 220 T1180 60"/>
          </g>
        </svg>
      </div>
      <div class="container roam-hero-grid">
        <div>
          <p class="kicker">${esc(r.kicker)}</p>
          <h1>${esc(r.headline)}</h1>
          <p class="lead">${esc(r.sub)}</p>
          <p class="lead hand" style="font-size:1.38rem;margin-top:.6rem">${esc(r.intro)}</p>
          <div class="hero-cta">
            <a class="btn btn-primary roam-link" href="${esc(CHANNEL.url)}" target="_blank" rel="noopener">${esc(Lx.roamCtaChannel)} ↗</a>
            <a class="btn btn-ghost" href="#diary">${esc(Lx.roamCtaDiary)}</a>
            <a class="btn btn-ghost" href="#coffee">${esc(Lx.roamNavCoffee)}</a>
          </div>
          <p class="hidden-hint hand" style="margin-top:1.3rem">${clue(lang === "vi" ? "Vẫn có một lối về workspace. Gõ `dev`, hoặc bấm la bàn." : "A trail back to the workspace. Type `dev`, or tap the compass.", "?")}
            ${lang === "vi" ? "người đứng sau kênh" : "the one behind the channel"} <b>${esc(CHANNEL.name)}</b></p>
          <div class="scroll-cue"><span class="scroll-cue-line"></span><span>${esc(Lx.roamScrollHint)}</span></div>
        </div>
        <aside class="alt-gauge is-peak-hit" id="alt-gauge" aria-label="${esc(Lx.roamAltitude)}">
          <div class="alt-gauge-head">
            <span class="alt-gauge-label"><i class="alt-beacon" aria-hidden="true"></i>${esc(Lx.roamAltitude)}</span>
            <span class="alt-gauge-stage" id="alt-gauge-stage">${esc(t(ELEVATION_MILESTONES[0].name, lang))}</span>
          </div>
          <div class="alt-gauge-main">
            <div class="alt-gauge-num"><span id="roam-alt-num" style="margin-left:0;font-family:inherit;color:inherit">3,143</span><span class="alt-unit">m</span></div>
            <svg class="alt-profile" viewBox="0 0 120 34" aria-hidden="true">
              <path class="alt-profile-area" d="M2 31 L24 27 L48 20 L70 15 L92 18 L118 4 L118 33 L2 33 Z"/>
              <path class="alt-profile-line" d="M2 31 L24 27 L48 20 L70 15 L92 18 L118 4"/>
              <circle class="alt-profile-dot" id="alt-profile-dot" cx="118" cy="4" r="3"/>
            </svg>
          </div>
          <p class="alt-peak-note" id="alt-gauge-note">${esc(t(ELEVATION_MILESTONES[0].note, lang))}</p>
          <div class="alt-gauge-bar">
            <div class="alt-gauge-fill"></div>
            <span class="alt-tick" style="left:31.8%"></span>
            <span class="alt-tick" style="left:63.6%"></span>
          </div>
          <div class="alt-gauge-coords"><span>${esc(t(ELEVATION_MILESTONES[0].region, lang))}</span><span>3,143m → 0m</span></div>
        </aside>
      </div>
    </section>

    <!-- ACT II: PINNED SPLIT TRAIL ATLAS -->
    <section class="trail-act" id="diary">
      <div class="container">
        <div class="sec-head reveal">
          <p class="kicker">01</p>
          <h2 class="sec-title">${esc(r.diaryTitle)}</h2>
          <p class="sec-sub">${esc(r.diarySub)}</p>
          <span class="badge" style="margin-top:.6rem">${esc(Lx.sample)}</span>
        </div>

        <div class="trail-stage">
          <aside class="trail-pin" id="trail-pin">
            <div class="trail-pin-head">
              <span class="trail-stage-idx" id="trail-pin-idx">${esc(Lx.roamStop)} 01 / ${String(TRAILS.length).padStart(2, "0")}</span>
              <span class="route-badge ${firstTrail.type}" id="trail-pin-badge">${firstTrail.type === "trekking" ? esc(Lx.trekking) : esc(Lx.selfDrive)}</span>
            </div>
            <h3 id="trail-pin-name">${esc(t(firstTrail.name, lang))}</h3>
            <p class="tl-meta" id="trail-pin-region" style="color:var(--muted);margin-bottom:.75rem">${esc(t(firstTrail.region, lang))}</p>
            <div id="trail-pin-svg">${trailAtlasSvg(firstTrail)}</div>
            <div class="trail-pin-stats">
              <div class="trail-stat"><small>${esc(Lx.km)}</small><b id="trail-pin-km">${firstTrail.km}</b></div>
              <div class="trail-stat"><small>${esc(Lx.elevation)}</small><b id="trail-pin-elev">${firstTrail.elevation}m</b></div>
              <div class="trail-stat"><small>${esc(Lx.days)}</small><b id="trail-pin-days">${firstTrail.days}</b></div>
              <div class="trail-stat"><small>${esc(Lx.difficulty)}</small><b id="trail-pin-diff">${esc(t(firstTrail.difficulty, lang))}</b></div>
            </div>
            <p class="trail-pin-note"><span class="margin-note">${esc(Lx.trailNote)}:</span> <span id="trail-pin-note">${esc(t(firstTrail.note, lang))}</span></p>
          </aside>

          <div class="trail-chapters" id="trail-chapters">
            ${TRAILS.map(
              (tr, i) => `
              <button class="trail-chapter${i === 0 ? " is-active" : ""}" type="button" data-trail-idx="${i}">
                <div class="trail-chapter-top">
                  <span class="trail-chapter-num">${String(i + 1).padStart(2, "0")}</span>
                  <span class="route-badge ${tr.type}">${renderType(tr.type)}</span>
                </div>
                <h3>${esc(t(tr.name, lang))}</h3>
                <div class="trail-chapter-meta">${esc(t(tr.region, lang))} · ${tr.km} ${esc(Lx.km)} · ${tr.elevation}m</div>
                <p class="trail-chapter-note">${esc(t(tr.note, lang))}</p>
              </button>`,
            ).join("")}
          </div>
        </div>
      </div>
    </section>

    <!-- ACT III: 3D CAMPFIRE REEL STAGE -->
    <section class="reel-act" id="channel">
      <div class="reel-stage" id="reel-stage">
        <canvas class="reel-webgl" id="reel-webgl" aria-hidden="true"></canvas>
        <div class="reel-vignette" aria-hidden="true"></div>
        <div class="reel-stage-inner">
          <div class="reel-header">
            <div class="reel-head-copy reel-head-anim">
              <p class="kicker">02 · ${esc(CHANNEL.platform)} ${esc(CHANNEL.handle)}</p>
              <h2 class="sec-title">${esc(r.channelTitle)}</h2>
              <p class="sec-sub">${esc(r.channelSub)}</p>
            </div>
            <div class="reel-telemetry reel-head-anim" aria-live="polite">
              <div class="reel-telemetry-top">
                <span class="reel-active-num" id="reel-active-num">01 / ${String(EPISODES.length).padStart(2, "0")}</span>
                <span class="reel-active-tag" id="reel-active-tag">${esc(EPISODES[0].tag)} · ${esc(EPISODES[0].id.toUpperCase())}</span>
              </div>
              <div class="reel-active-title" id="reel-active-title">${esc(t(EPISODES[0].title, lang))}</div>
              <div class="reel-nav-btns">
                <button class="reel-step-btn" id="reel-prev" type="button" aria-label="${esc(Lx.reelPrev)}">←</button>
                <button class="reel-step-btn" id="reel-next" type="button" aria-label="${esc(Lx.reelNext)}">→</button>
              </div>
            </div>
          </div>

          <div class="reel-perspective">
            <div class="reel-cards-stage" id="reel-cards-stage">
              ${EPISODES.map(
                (ep, idx) => `
                <a class="reel-card${idx === 0 ? " is-active" : ""}" href="${renderVideoLink(esc(CHANNEL.url), esc(ep.tiktokVideoId))}" target="_blank" rel="noopener" data-reel-idx="${idx}" aria-label="${esc(t(ep.title, lang))} — ${esc(Lx.watchOnTiktok)}">
                  <div class="reel-card-sprockets" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span><span></span></div>
                  <div class="reel-card-media">
                    ${ep.image ? `<img src="${esc(ep.image)}" alt="${esc(t(ep.title, lang))}" loading="eager" decoding="async">` : `<div class="ph" data-label="${esc(Lx.placeholderImg)}"></div>`}
                    <div class="reel-card-glare" aria-hidden="true"></div>
                    <div class="reel-card-scrim" aria-hidden="true"></div>
                  </div>
                  <div class="reel-card-top">
                    <span class="reel-card-idx">${esc(ep.id.toUpperCase())}</span>
                    <span class="reel-card-play" aria-hidden="true">▶</span>
                  </div>
                  <div class="reel-card-body">
                    <span class="reel-card-tag">${esc(ep.tag)}</span>
                    <h3 class="reel-card-title">${esc(t(ep.title, lang))}</h3>
                    <span class="reel-card-cta">${esc(Lx.watchOnTiktok)} ↗</span>
                  </div>
                </a>`,
              ).join("")}
            </div>
          </div>

          <div class="reel-foot">
            <div class="reel-foot-left">
              <a class="btn btn-primary reel-cta-btn" href="${esc(CHANNEL.url)}" target="_blank" rel="noopener">${esc(Lx.roamCtaChannel)} · ${esc(CHANNEL.handle)} ↗</a>
              <span class="reel-count-pill">${EPISODES.length} ${esc(Lx.episodes)}</span>
            </div>
            <div class="reel-dots" role="navigation" aria-label="${esc(r.channelTitle)}">
              ${EPISODES.map(
                (ep, idx) => `
                <button class="reel-dot${idx === 0 ? " is-active" : ""}" type="button" data-reel-dot="${idx}" aria-label="${esc(t(ep.title, lang))}">
                  <span>${String(idx + 1).padStart(2, "0")}</span>
                </button>`,
              ).join("")}
            </div>
            <div class="reel-foot-right">
              <span class="reel-scroll-cue">${esc(Lx.reelScrollCue)}</span>
              <div class="reel-meter" aria-hidden="true"><div class="reel-meter-fill" id="reel-meter-fill"></div></div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ACT IV (PEAK): FIELD COFFEE LAB (1:1 REAL-TIME BREW) -->
    <section class="coffee-act" id="coffee">
      <div class="container">
        <div class="sec-head reveal">
          <p class="kicker">03</p>
          <h2 class="sec-title">${esc(Lx.coffeeTitle)}</h2>
          <p class="sec-sub">${esc(r.coffeeSub)}</p>
        </div>

        <div class="brew-tabs" role="tablist" aria-label="${esc(Lx.coffeeTitle)}">
          ${COFFEE_LAB.map(
            (m, idx) => `
            <button class="brew-tab${idx === 0 ? " is-active" : ""}" type="button" role="tab" aria-selected="${idx === 0}" data-brew-method="${esc(m.id)}">
              <span>${esc(t(m.name, lang))}</span>
              <small>${esc(t(m.badge, lang))}</small>
            </button>`,
          ).join("")}
        </div>

        <div class="brew-lab-grid" id="brew-lab" data-method="${esc(defaultMethod.id)}" data-phase="${esc(defaultMethod.steps[0].phase)}" data-playing="false" data-iced="false">
          <div class="brew-stage-card">
            <div class="brew-stage-top">
              <span class="brew-clock" id="brew-clock">00:00 / ${formatSec(defaultMethod.totalSec)}</span>
              <span class="brew-phase-pill" id="brew-phase-pill">${esc(t(defaultMethod.steps[0].title, lang))}</span>
            </div>
            <div class="brew-svg-wrap" id="brew-svg-host">
              ${brewSvgFor(defaultMethod.id)}
            </div>
            <div class="brew-controls">
              <div class="brew-btn-row">
                <button class="btn btn-primary" id="brew-play-btn" type="button">${esc(Lx.brewStart)}</button>
                <button class="btn btn-ghost" id="brew-reset-btn" type="button">${esc(Lx.brewReset)}</button>
                <span class="tl-meta" id="brew-water-live" style="margin:0 0 0 auto">0 / ${defaultMethod.defaults.water} ml</span>
              </div>
              <input class="brew-scrubber" id="brew-scrubber" type="range" min="0" max="${defaultMethod.totalSec}" value="0" step="1" aria-label="Brew timeline">
              <p class="brew-scrub-hint" id="brew-status-msg">${esc(Lx.brewScrubHint)}</p>
            </div>
          </div>

          <div class="brew-blueprint" id="brew-blueprint">
            <div>
              <h3 id="brew-title">${esc(t(defaultMethod.name, lang))}</h3>
              <p style="color:var(--muted);margin-top:.25rem" id="brew-tagline">${esc(t(defaultMethod.tagline, lang))}</p>
            </div>
            <div class="brew-specs">
              <div class="brew-spec-cell"><small>${esc(Lx.grindLabel)}</small><b id="brew-spec-grind">${esc(t(defaultMethod.grind, lang))}</b></div>
              <div class="brew-spec-cell"><small>${esc(Lx.tempLabel)}</small><b id="brew-spec-temp">${esc(defaultMethod.temp)}</b></div>
              <div class="brew-spec-cell"><small>${esc(Lx.timeLabel)}</small><b id="brew-spec-time">${formatSec(defaultMethod.totalSec)}</b></div>
              <div class="brew-spec-cell"><small>${esc(Lx.ratio)}</small><b id="brew-spec-ratio">1:15</b></div>
            </div>
            <div class="brew-sliders">
              <label class="brew-slider-label">
                <span>${esc(Lx.coffeeAmt)}: <b id="brew-coffee-val">${defaultMethod.defaults.coffee}g</b></span>
                <input id="coffee" type="range" min="${defaultMethod.defaults.minCoffee}" max="${defaultMethod.defaults.maxCoffee}" value="${defaultMethod.defaults.coffee}" step="1">
              </label>
              <label class="brew-slider-label">
                <span>${esc(Lx.water)}: <b id="brew-water-val">${defaultMethod.defaults.water}ml</b></span>
                <input id="water" type="range" min="${defaultMethod.defaults.minWater}" max="${defaultMethod.defaults.maxWater}" value="${defaultMethod.defaults.water}" step="5">
              </label>
            </div>
            <div id="brew-iced-wrap" hidden>
              <label class="brew-iced-toggle">
                <input type="checkbox" id="brew-iced-toggle">
                <span>${esc(Lx.serveIcedMilk)}</span>
              </label>
            </div>
            <div class="brew-steps" id="brew-steps"></div>
          </div>
        </div>
      </div>
    </section>

    <!-- ACT V: NIGHT CAMP QUIET CLOSE -->
    <section class="roam-close" id="night-camp">
      <div class="container">
        <p class="hand">${esc(r.footerNote)}</p>
        <div style="margin-top:1.25rem;display:flex;justify-content:center;gap:.8rem;flex-wrap:wrap">
          <a class="btn btn-primary" href="${esc(CHANNEL.url)}" target="_blank" rel="noopener">${esc(CHANNEL.name)} ↗</a>
          <a class="btn btn-ghost" href="index.html?lang=${lang}" data-mode-switch="dev">${esc(Lx.navDev)} →</a>
        </div>
      </div>
    </section>

    <button type="button" class="alt-sticky-hud is-peak-hit" id="alt-sticky-hud" aria-hidden="true" tabindex="-1" title="${lang === "vi" ? "Về đầu trang" : "Back to top"}">
      <span class="alt-sticky-top">
        <span class="alt-sticky-title"><i class="alt-beacon" aria-hidden="true"></i>${esc(Lx.roamAltitude)}</span>
        <span class="alt-sticky-region" id="alt-sticky-region">${esc(t(ELEVATION_MILESTONES[0].region, lang))}</span>
      </span>
      <span class="alt-sticky-mid">
        <span class="alt-sticky-val"><b id="alt-sticky-num">3,143</b><small>m</small></span>
        <span class="alt-sticky-stage" id="alt-sticky-stage">${esc(t(ELEVATION_MILESTONES[0].name, lang))}</span>
      </span>
      <span class="alt-sticky-note" id="alt-sticky-note">${esc(t(ELEVATION_MILESTONES[0].note, lang))}</span>
      <span class="alt-sticky-bar" aria-hidden="true"><span class="alt-sticky-fill" id="alt-sticky-fill"></span></span>
    </button>
  </div>
  `
}

export { CHANNEL, PERSON, L }
