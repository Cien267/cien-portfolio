// app.js — i18n, render, reveal, mode plumbing.
import { renderDev, renderRoam, t } from "./render.js"
import { L, CHANNEL, PERSON } from "./content.js"
import { playDevBootLoader } from "./transition.js"

const root = document.documentElement
const MODE = root.dataset.mode === "roam" ? "roam" : "dev"
const main = document.getElementById("main")

const STORAGE_LANG = "cien.lang"
const reduceMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches

// ---------- language ----------
function detectLang() {
  const params = new URLSearchParams(location.search)
  const q = params.get("lang")
  if (q === "en" || q === "vi") return q
  const saved = localStorage.getItem(STORAGE_LANG)
  if (saved === "en" || saved === "vi") return saved
  return (navigator.language || "vi").toLowerCase().startsWith("en")
    ? "en"
    : "vi"
}

export let lang = detectLang()
document.documentElement.lang = lang

function applyChrome() {
  const Lx = L[lang]
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.dataset.i18n
    if (Lx[key] != null) el.textContent = Lx[key]
  })
  document.title =
    MODE === "roam"
      ? `${PERSON.name} - ${ROAM_TITLE(lang)}`
      : `${PERSON.fullName} - ${PERSON.role[lang]}`
  const toggle = document.getElementById("lang-toggle")
  if (toggle) toggle.textContent = lang === "vi" ? "EN" : "VI"
  const lt = document.getElementById("lang-label")
  if (lt) lt.textContent = lang.toUpperCase()
}

function ROAM_TITLE(l) {
  return l === "vi" ? "The Roameller" : "The Roameller"
}

// ---------- render ----------
function render() {
  if (MODE === "roam") renderRoam(main, lang)
  else renderDev(main, lang)
  applyChrome()
  setupReveal()
  // re-bind FX that live inside rendered content
  window.dispatchEvent(
    new CustomEvent("cien:rendered", { detail: { lang, mode: MODE } }),
  )
}

// ---------- reveal on scroll ----------
let io
function setupReveal() {
  if (reduceMotion) {
    document.querySelectorAll(".reveal").forEach((el) => el.classList.add("in"))
    return
  }
  io?.disconnect()
  io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("in")
          io.unobserve(e.target)
        }
      })
    },
    { threshold: 0.12, rootMargin: "0px 0px -8% 0px" },
  )
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el))
}

// ---------- language toggle ----------
document.getElementById("lang-toggle")?.addEventListener("click", () => {
  lang = lang === "vi" ? "en" : "vi"
  localStorage.setItem(STORAGE_LANG, lang)
  document.documentElement.lang = lang
  // preserve shareable URL
  const url = new URL(location.href)
  url.searchParams.set("lang", lang)
  history.replaceState(null, "", url)
  render()
})

// ---------- mode switching inside page (intercept links) ----------
document.addEventListener("click", (e) => {
  const link = e.target.closest("[data-mode-switch], a.roam-link")
  if (!link) return
  const target =
    link.dataset.modeSwitch ||
    (link.classList.contains("roam-link") ? "roam" : null)
  if (!target) return
  // external links (tiktok) should not be intercepted
  const href = link.getAttribute("href") || ""
  if (/^https?:\/\//.test(href) && !href.includes(location.host)) return
  e.preventDefault()
  window.dispatchEvent(
    new CustomEvent("cien:switch", { detail: { mode: target, href } }),
  )
})

// ---------- entering animation ----------
const initialParams = new URLSearchParams(location.search)
const enteredViaSwitch = initialParams.get("enter") === "1"
if (document.body && !reduceMotion && enteredViaSwitch) {
  document.body.classList.add("entering")
  const url = new URL(location.href)
  url.searchParams.delete("enter")
  history.replaceState(null, "", url)
  setTimeout(() => document.body.classList.remove("entering"), 400)
}

// expose
window.Cien = {
  get lang() {
    return lang
  },
  get mode() {
    return MODE
  },
  render,
  setLang(l) {
    lang = l
    localStorage.setItem(STORAGE_LANG, l)
    document.documentElement.lang = l
    render()
  },
}

// ---------- boot ----------
// honor ?mode= alias on index page
;(function modeAlias() {
  const params = new URLSearchParams(location.search)
  const m = params.get("mode")
  if (MODE === "dev" && m === "roam") {
    const target =
      `roameller.html?lang=${lang}` +
      (params.get("enter") === "0" ? "" : "&enter=1")
    location.replace(target)
    return
  }
  if (MODE === "dev" && !enteredViaSwitch && !reduceMotion) {
    let booted = false
    try {
      booted = sessionStorage.getItem("cien.booted") === "1"
      if (!booted) sessionStorage.setItem("cien.booted", "1")
    } catch {
      booted = true
    }
    if (!booted) playDevBootLoader(lang)
  }
  render()
})()

window.addEventListener("cien:rendered", () => {
  /* hooks */
})
