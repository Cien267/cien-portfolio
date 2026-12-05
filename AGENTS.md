# AGENTS.md

Tài liệu hướng dẫn cho AI agent và lập trình viên làm việc trên repository `cien-portfolio`.

## 1. Tổng quan dự án

`cien-portfolio` là trang portfolio cá nhân song ngữ (**Tiếng Việt** mặc định / **English**) của **Cien (Kien Nguyen Duc)** với kiến trúc **Dual-Identity**:

- **Developer mode** ([index.html](index.html), `data-mode="dev"`): Giao diện tối (blueprint grid), trình bày CV thật (kinh nghiệm, kỹ năng, dự án, điểm giao thoa, liên hệ).
- **The Roameller mode** ([roameller.html](roameller.html), `data-mode="roam"`): Giao diện sáng (giấy kraft, đường đồng mức địa hình), trình bày nhật ký đường mòn, kênh TikTok **Cien không ở nhà** (`@cien.khong.o.nha`), checklist trang bị tương tác, góc pha cà phê pour-over và điểm giao thoa.

Dự án chạy hoàn toàn bằng **HTML/CSS/JS thuần**, **không build step**, **không runtime/dev dependency**, không tracking và không cookie.

## 2. Tech stack & Ràng buộc kiến trúc

- **Frontend**: HTML5, CSS3 (CSS custom properties, Grid/Flexbox, keyframe animations), Vanilla JavaScript ES Modules (`<script type="module">`). Font tải từ Google Fonts (`Space Grotesk`, `Inter`, `JetBrains Mono`, `Fraunces`, `Newsreader`, `Caveat`).
- **Dev/Static Server**: Node.js (`>= 18`, `"type": "module"` trong [package.json](package.json)), sử dụng duy nhất built-in modules (`node:http`, `node:fs/promises`, `node:path`, `node:url`) trong [server.js](server.js).
- **Zero-dependency**: Không tự ý cài thêm package (`npm install`), bundler (Vite/Webpack), CSS preprocessor, hay framework trừ khi người dùng yêu cầu rõ ràng.

## 3. Cấu trúc thư mục & Vai trò từng file

```text
.
├── index.html                  # Entry point chế độ Developer (data-mode="dev")
├── roameller.html              # Entry point chế độ The Roameller (data-mode="roam")
├── server.js                   # Static HTTP server + alias routes + SPA fallback
├── package.json                # Khai báo ESM ("type": "module") và npm scripts
├── README.md                   # Tài liệu giới thiệu & hướng dẫn sử dụng
└── assets/
    ├── css/
    │   ├── base.css            # Reset, layout (.container, .section, .grid), reveal, components chung, reduced-motion, print
    │   ├── dev.css             # Theme Developer (:root[data-mode="dev"]), terminal block, timeline, skills, projects
    │   ├── roam.css            # Theme Roameller (:root[data-mode="roam"]), kraft/contour bg, trail diary, stamps, gear, pour-over
    │   └── transition.css      # Overlay chuyển cảnh (pour / compile), compass, clue HUD, terminal palette
    ├── js/
    │   ├── content.js          # Single source of truth cho toàn bộ dữ liệu & copy song ngữ (vi/en)
    │   ├── render.js           # Render nội dung động vào <main id="main"> (renderDev, renderRoam)
    │   ├── app.js              # Khởi động app, i18n, URL query aliases, reveal observer, điều phối switch mode
    │   ├── transition.js       # Hiệu ứng overlay chuyển trang (pour-over ↔ compile)
    │   ├── fx.js               # La bàn, hệ thống manh mối (.clue), pack list, mô phỏng pha pour-over & tính tỉ lệ
    │   └── terminal.js         # Terminal ẩn (Ctrl/Cmd+K hoặc `), gõ nhanh `roam`/`dev`
    └── img/
        ├── channel/            # Ảnh thumbnail kênh Cien không ở nhà
        ├── dev/                # Ảnh dự án / chân dung Developer
        └── roam/               # Ảnh thực địa / đường mòn / cà phê
```

## 4. Lệnh chạy, Build & Test

### Chạy local server

```bash
npm run dev        # Chạy `node server.js` tại http://localhost:4173
npm start          # Tương đương `node server.js`
npm run serve      # Tương đương `node server.js`
```

Có thể đổi port qua biến môi trường `PORT` (ví dụ `PORT=3000 node server.js`).

Các route alias được [server.js](server.js) hỗ trợ sẵn:
- Developer: `/`, `/dev`, `/developer` → `index.html` (hoặc `?mode=dev`).
- The Roameller: `/roameller.html`, `/roameller`, `/roam`, `/khong-o-nha`, `/cien-khong-o-nha` → `roameller.html` (hoặc `/?mode=roam`).
- Ngôn ngữ: `?lang=vi` hoặc `?lang=en`.

### Build, Lint & Test

- **Build**: Không có bước build; mọi file trong `assets/` được phục vụ trực tiếp.
- **Test / Lint**: Hiện **chưa có** automated test suite, linter, hay formatter trong repository.
- **Kiểm tra thủ công bắt buộc sau khi chỉnh sửa**:
  1. Khởi chạy `npm run dev` và kiểm tra server không báo lỗi.
  2. Mở cả `/` (Developer) và `/roameller` (The Roameller) ở cả `?lang=vi` và `?lang=en`.
  3. Kiểm tra không có lỗi trên Browser Console (ES module imports, null DOM refs).
  4. Nếu sửa tương tác/hiệu ứng: kiểm tra chuyển chế độ qua header nav, la bàn (`#compass`), gõ nhanh `roam`/`dev`, terminal ẩn (`Ctrl/Cmd+K` hoặc `` ` ``), nút đổi ngôn ngữ (`#lang-toggle`), và chế độ `prefers-reduced-motion: reduce`.

## 5. Conventions & Quy ước kỹ thuật

### Code style (JS/HTML/CSS)

- **JavaScript**: ES Modules (`import`/`export`), import nội bộ bắt buộc có đuôi `.js` (ví dụ `import { L } from './content.js';`). Indent 2 spaces, dùng single quotes `'...'` và dấu chấm phẩy `;`.
- **HTML shell đồng bộ**: [index.html](index.html) và [roameller.html](roameller.html) dùng chung khung chrome (`<header class="site-header">`, `<main id="main">`, `<footer>`, `#clue-hud`, `#terminal-overlay`) và thứ tự load 4 module (`app.js`, `transition.js`, `fx.js`, `terminal.js`). Khi thay đổi ID/class shell dùng chung hoặc thêm module mới, cập nhật đồng bộ cả 2 file HTML.
- **CSS theming**: Tách riêng token theo `:root[data-mode="dev"]` ([dev.css](assets/css/dev.css)) và `:root[data-mode="roam"]` ([roam.css](assets/css/roam.css)). Các component dùng chung trong [base.css](assets/css/base.css) và [transition.css](assets/css/transition.css) phải dùng CSS custom properties (`--surface`, `--line`, `--ink`, `--muted`, `--accent`, `--accent-ink`, `--radius`, `--font-mono`, …), tránh hardcode màu riêng lẻ của từng mode.

### Dữ liệu & Song ngữ (i18n)

- Toàn bộ nội dung nằm trong [assets/js/content.js](assets/js/content.js):
  - `CHANNEL`, `PERSON`, `L`, `DEV`, `ROAM`, `SKILLS`, `EXPERIENCE`, `PROJECTS`, `INTERSECTION`, `TRAILS`, `EPISODES`, `GEAR`, `COFFEE`.
  - Văn bản tĩnh trong HTML gắn `data-i18n="<key>"` khớp với `L.vi` / `L.en`; `applyChrome()` trong [app.js](assets/js/app.js) sẽ gán qua `textContent`.
  - Object nội dung động dùng cấu trúc `{ vi: '...', en: '...' }` và đọc bằng helper `t(obj, lang)` trong [render.js](assets/js/render.js).
- **Bảo toàn dữ liệu thật vs. dữ liệu mẫu**:
  - `PERSON`, `EXPERIENCE`, `SKILLS`, `PROJECTS` là **dữ liệu CV thật** — không tự ý sửa đổi nội dung cá nhân nếu không được yêu cầu.
  - Nội dung Roameller là dữ liệu mẫu có gắn `sample: true` (hoặc `real: false` trong `INTERSECTION`).

### Render, Events & State

- **Chống XSS khi render template string**: Mọi dữ liệu chuỗi đưa vào `innerHTML` trong [render.js](assets/js/render.js), [fx.js](assets/js/fx.js), [terminal.js](assets/js/terminal.js) phải đi qua `esc(...)` / `escapeHtml(...)`.
- **Re-render khi đổi ngôn ngữ**: Khi nhấn `#lang-toggle` hoặc gọi `window.Cien.setLang()`, `render()` ghi đè lại `main.innerHTML` và phát `CustomEvent('cien:rendered', { detail: { lang, mode } })` trên `window`.
  - Mọi handler gắn trực tiếp vào DOM bên trong `<main>` (như `#pour-btn`, `.clue`) phải được khởi tạo lại trong listener `cien:rendered`.
  - Các handler gắn lên `document` hoặc phần tử cố định ngoài `<main>` (như `#compass`, pack delegation) phải đặt cờ guard (`compassBound`, `packBound`) để không bị bind trùng mỗi lần đổi ngôn ngữ.
- **Custom Events & Globals**:
  - `window` events: `cien:rendered`, `cien:switch` (`{ detail: { mode, href } }`).
  - Globals: `window.Cien` (`lang`, `mode`, `render`, `setLang`), `window.CienSwitch`.
- **`localStorage` keys** (luôn dùng prefix `cien.`):
  - `cien.lang` (`'vi' | 'en'`)
  - `cien.clues` (JSON array các ID `${location.pathname}#${i}`)
  - `cien.pack` (JSON array các item trang bị đã thêm vào ba lô)

### Accessibility, Motion & Media

- **Reduced motion**: Luôn kiểm tra `prefers-reduced-motion: reduce` trong cả CSS (`@media (prefers-reduced-motion: reduce)`) và JS (`window.matchMedia('(prefers-reduced-motion: reduce)').matches`) cho mọi animation mới (reveal, transition, sweep, pour-over).
- **Placeholder ảnh**: Khi `image` là `null` hoặc file ảnh lỗi load, `media()` trong [render.js](assets/js/render.js) tự fallback sang `.ph` placeholder. Khi thêm ảnh thật vào `assets/img/{dev,roam,channel}/`, điền đường dẫn vào trường `image` tương ứng trong [assets/js/content.js](assets/js/content.js).
