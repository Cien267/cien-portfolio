// terminal.js — hidden command palette + fake shell.
import { CHANNEL, PERSON } from "./content.js"

const overlay = () => document.getElementById("terminal-overlay")
const inputEl = () => document.getElementById("terminal-input")
const outEl = () => document.getElementById("terminal-out")

const reduceMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches

const COMMANDS = [
  "help",
  "roam",
  "sudo roam",
  "dev",
  "exit",
  "home",
  "whoami",
  "coffee",
  "compass",
  "clues",
  "contact",
  "lang",
  "lang vi",
  "lang en",
  "ls",
  "clear",
  "channel",
  "status",
  "stack",
  "copy",
  "print",
]

function mode() {
  return window.Cien?.mode || "dev"
}
function lang() {
  return window.Cien?.lang || "vi"
}
function t(vi, en) {
  return lang() === "vi" ? vi : en
}

let history = []
let histIdx = -1

// ---------- open/close ----------
export function openTerminal() {
  const ov = overlay()
  if (!ov) return
  ov.classList.add("is-open")
  const i = inputEl()
  if (i) {
    i.value = ""
    setTimeout(() => i.focus(), 30)
  }
}
export function closeTerminal() {
  overlay()?.classList.remove("is-open")
}

// ---------- output ----------
function print(html, cls = "t-out") {
  const o = outEl()
  if (!o) return
  const div = document.createElement("div")
  div.className = cls
  div.innerHTML = html
  o.appendChild(div)
  o.scrollTop = o.scrollHeight
}
function echoCmd(cmd) {
  print(`<span class="t-prompt">$</span> ${escapeHtml(cmd)}`, "")
}

// ---------- commands ----------
function run(raw) {
  const cmd = raw.trim()
  if (!cmd) return
  history.push(cmd)
  histIdx = history.length
  echoCmd(cmd)
  const c = cmd.toLowerCase()

  if (c === "clear") {
    const o = outEl()
    if (o) o.innerHTML = ""
    return
  }

  if (c === "help" || c === "?") {
    print(t("Các lệnh:", "Commands:"), "t-out")
    print(`
      <b>roam</b> / <b>sudo roam</b> — ${t("sang The Roameller", "go to The Roameller")}<br>
      <b>dev</b> / <b>exit</b> / <b>home</b> — ${t("về workspace Lập trình viên", "back to Developer workspace")}<br>
      <b>whoami</b> · <b>stack</b> · <b>status</b> · <b>contact</b> · <b>channel</b><br>
      <b>coffee</b> · <b>compass</b> · <b>clues</b> · <b>ls</b><br>
      <b>copy</b> · <b>print</b> · <b>lang vi</b> / <b>lang en</b> · <b>clear</b>`)
    return
  }

  if (
    c === "roam" ||
    c === "sudo roam" ||
    c === "roameller" ||
    c === "sudo roameller"
  ) {
    if (mode() === "roam") {
      print(t("Bạn đang ở The Roameller.", "You are already on The Roameller."))
      return
    }
    closeTerminal()
    print(
      t("→ khởi động chế độ khám phá…", "→ launching exploration mode…"),
      "t-prompt",
    )
    setTimeout(() => window.CienSwitch?.("roam"), 350)
    return
  }

  if (
    c === "dev" ||
    c === "exit" ||
    c === "home" ||
    c === "sudo dev" ||
    c === "cd ~" ||
    c === "cd home"
  ) {
    if (mode() === "dev") {
      print(t("Bạn đang ở workspace.", "You are already in the workspace."))
      return
    }
    closeTerminal()
    print(t("→ quay về workspace…", "→ back to workspace…"), "t-prompt")
    setTimeout(() => window.CienSwitch?.("dev"), 350)
    return
  }

  if (c === "whoami") {
    print(
      t(
        `${PERSON.name} (${PERSON.fullName}) — Full-stack Developer + The Roameller`,
        `${PERSON.name} (${PERSON.fullName}) — Full-stack Developer + The Roameller`,
      ),
    )
    return
  }
  if (c === "stack") {
    print(
      "Vue 3 · React · TypeScript · NestJS · .NET · Vite · Pinia · IndexedDB",
    )
    return
  }
  if (c === "status") {
    print(
      t(
        "đang nhận việc · phản hồi trong 24h",
        "available · replies within 24h",
      ),
    )
    return
  }
  if (c === "contact") {
    print(`${PERSON.email} · ${PERSON.phone}`)
    return
  }
  if (c === "channel" || c === "tiktok") {
    print(
      `<a href="${CHANNEL.url}" target="_blank" rel="noopener">${CHANNEL.url}</a>`,
    )
    return
  }
  if (c === "ls") {
    print(
      mode() === "roam"
        ? "diary/  channel/  coffee/  README.fieldnotes"
        : "experience/  skills/  projects/  contact/  README.workspace",
    )
    return
  }
  if (c === "coffee" || c === "pour") {
    print(
      t(
        "☕ v60 (02:30) · phin (04:30) · moka (03:30).",
        "☕ v60 (02:30) · phin (04:30) · moka (03:30).",
      ),
    )
    if (mode() === "roam") {
      document.getElementById("brew-play-btn")?.click()
    } else {
      print(
        t(
          "Sang The Roameller để pha. `roam`",
          "Go to The Roameller to brew. `roam`",
        ),
      )
    }
    return
  }
  if (c === "compass") {
    const comp = document.getElementById("compass")
    if (!comp) {
      print(t("Không khả dụng ở chế độ này.", "Not available in this mode."))
      return
    }
    comp.click()
    print(t("la bàn đã chỉ hướng…", "compass points the way…"))
    return
  }
  if (c === "clues") {
    const n = document.querySelectorAll(".clue.found").length,
      total = document.querySelectorAll(".clue").length
    print(t(`manh mối: ${n}/${total}`, `clues: ${n}/${total}`))
    return
  }
  if (c.startsWith("lang")) {
    const l = c.split(/\s+/)[1]
    if (l === "vi" || l === "en") {
      window.Cien?.setLang(l)
      print(`lang → ${l}`)
    } else print("lang vi | lang en")
    return
  }
  if (c === "copy") {
    navigator.clipboard?.writeText(PERSON.email).catch(() => {})
    print(
      `${t("Đã sao chép email:", "Copied email:")} ${PERSON.email}`,
      "t-prompt",
    )
    return
  }
  if (c === "print") {
    closeTerminal()
    setTimeout(() => window.print(), 120)
    return
  }

  print(
    t(
      `không rõ lệnh: ${escapeHtml(cmd)} — gõ \`help\``,
      `unknown command: ${escapeHtml(cmd)} — type \`help\``,
    ),
    "t-err",
  )
}

// ---------- typed-key detection (type `roam` / `dev` anywhere) ----------
let buffer = ""
const REDUCED = reduceMotion
function onGlobalKey(e) {
  // palette toggles
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
    e.preventDefault()
    toggle()
    return
  }
  if (e.key === "`" && !isTyping(e.target)) {
    e.preventDefault()
    toggle()
    return
  }
  if (e.key === "Escape" && overlay()?.classList.contains("is-open")) {
    closeTerminal()
    return
  }

  if (overlay()?.classList.contains("is-open")) return // let input handle
  if (isTyping(e.target)) return

  if (mode() === "roam" && e.key.length === 1 && /[a-z]/i.test(e.key)) {
    buffer = (buffer + e.key.toLowerCase()).slice(-8)
    if (buffer.endsWith("dev")) {
      buffer = ""
      window.CienSwitch?.("dev")
    }
  }
}
function isTyping(el) {
  return (
    el &&
    (el.tagName === "INPUT" ||
      el.tagName === "TEXTAREA" ||
      el.isContentEditable)
  )
}
function toggle() {
  overlay()?.classList.contains("is-open") ? closeTerminal() : openTerminal()
}

// ---------- input handling ----------
function onInputKey(e) {
  const i = inputEl()
  if (!i) return
  if (e.key === "Enter") {
    run(i.value)
    i.value = ""
  } else if (e.key === "ArrowUp") {
    if (histIdx > 0) {
      histIdx--
      i.value = history[histIdx] || ""
      e.preventDefault()
    }
  } else if (e.key === "ArrowDown") {
    if (histIdx < history.length - 1) {
      histIdx++
      i.value = history[histIdx] || ""
    } else {
      histIdx = history.length
      i.value = ""
    }
    e.preventDefault()
  } else if (e.key === "Tab") {
    // completion
    e.preventDefault()
    const v = i.value.toLowerCase()
    const match = COMMANDS.find((c) => c.startsWith(v))
    if (match) i.value = match
  }
}

function escapeHtml(s) {
  return String(s).replace(
    /[&<>"]/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c],
  )
}

// ---------- init ----------
document.addEventListener("keydown", onGlobalKey)
document
  .getElementById("terminal-input")
  ?.addEventListener("keydown", onInputKey)
overlay()?.addEventListener("click", (e) => {
  if (e.target === overlay()) closeTerminal()
})
document
  .getElementById("terminal-open")
  ?.addEventListener("click", openTerminal)

// intro line
print(
  t("Cien workspace shell. gõ `help`.", "Cien workspace shell. type `help`."),
  "t-out",
)
