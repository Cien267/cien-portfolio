# Cien — Portfolio kép (Dual-Identity)

Một trang portfolio cá nhân cho **Cien (Kien Nguyen Duc)**, nối hai bản thể:

1. **Lập trình viên (mặc định)** — Software Engineer sắc sảo, chỉn chu, đáng tin cậy.
2. **Cien — The Roameller (bản thể ẩn / chế độ khám phá)** — nhật ký xê dịch, phượt xe máy, trekking, cắm trại, pha cà phê dã ngoại, kênh **Cien không ở nhà**.

Không build, không dependency runtime. Thuần HTML + CSS + JS. Song ngữ **Tiếng Việt / English**.

## Chạy

```bash
npm run dev        # http://localhost:4173   (node server.js)
# hoặc bất kỳ static server nào:
npx serve .        # / hoặc python -m http.server
```

## Đường dẫn & truy cập trực tiếp

| Chế độ               | Đường dẫn               | Alias                                                                    |
| -------------------- | ----------------------- | ------------------------------------------------------------------------ |
| Developer (mặc định) | `/` → `index.html`      | `/dev`, `/developer`, `?mode=dev`                                        |
| The Roameller        | `/roameller.html`       | `/roameller`, `/roam`, `/khong-o-nha`, `/cien-khong-o-nha`, `?mode=roam` |
| Chia sẻ ngôn ngữ     | `?lang=vi` / `?lang=en` | lưu `localStorage: cien.lang`                                            |

Ví dụ chia sẻ: `…/roameller.html?lang=en`, `…/?mode=roam`, `…/roameller?lang=vi`.

## Khám phá ẩn (hidden doors)

- **Terminal ẩn:** `Ctrl/Cmd + K` hoặc phím backtick `` ` ``. Gõ `help`. Lệnh `roam` / `sudo roam` → sang The Roameller; `dev` / `exit` → về workspace; `coffee`, `compass`, `clues`, `lang vi|en`, `contact`, `whoami`, `ls`, `clear`.
- **Gõ nhanh:** gõ `roam` (Developer) hoặc `dev` (Roameller) ở bất kỳ đâu khi terminal đóng.
- **La bàn:** bấm icon la bàn ở header để chuyển chế độ. Kim quay theo con trỏ.
- **Manh mối rải rác:** các sticker `.clue` trên trang; bấm để thu thập, mở gợi ý.
- **Cột mốc đường mòn:** marker số ở các mốc.
- **Chuyển cảnh Pour-over:** chuyển sang Roameller = hiệu ứng chiết xuất cà phê pour-over; quay lại = "compile" quét lưới.
- **Tôn trọng `prefers-reduced-motion`.**

## Ngôn ngữ

Nút `VI / EN` ở header. `?lang=`. Mặc định Tiếng Việt.

## Cấu trúc

```
index.html            Chế độ Developer
roameller.html        Chế độ The Roameller
assets/css/base.css   reset, layout, shared, motion, print
assets/css/dev.css    theme Developer (sắc nét, lưới, terminal)
assets/css/roam.css   theme Roameller (kraft, field journal, topographic, postage)
assets/css/transition.css  pour-over + compile + clue HUD + terminal
assets/js/content.js  toàn bộ nội dung song ngữ + dữ liệu (CV thật + nội dung mẫu)
assets/js/render.js   render sections
assets/js/app.js      i18n, mode, motion
assets/js/terminal.js terminal ẩn + command palette
assets/js/fx.js       compass, clues, pour-over, reveal, coffee
assets/img/…          để thêm ảnh thật (xem README trong từng thư mục)
```

## Thêm ảnh thật

Site chạy hoàn toàn với placeholder art. Để thêm ảnh:

- `assets/img/roam/` — ảnh field journal, cung đường, trại, cà phê. Tên gợi ý trong `content.js`.
- `assets/img/channel/`— ảnh thumbnail cho "thước phim" kênh **Cien không ở nhà**.
- `assets/img/dev/` — ảnh chân dung, ảnh dự án.

Điền `image: "/assets/img/…"` vào phần tương ứng trong `assets/js/content.js`; placeholder tự động thay thế khi không có ảnh.

## Kênh

Cien không ở nhà → <https://www.tiktok.com/@cien.khong.o.nha>

## Dữ liệu

Phần Lập trình viên dùng **dữ liệu thật** từ CV (xem `PERSON`, `EXPERIENCE`, `SKILLS`, `PROJECTS`). Phần The Roameller là **nội dung mẫu đúng tinh thần**, chỉnh sửa trong `content.js`. Nội dung mẫu được ghi chú `sample: true`.
