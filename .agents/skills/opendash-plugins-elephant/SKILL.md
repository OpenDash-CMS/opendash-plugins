---
name: opendash-plugins-elephant
description: Nạp ngữ cảnh kiến trúc Plugin V1-V4, hợp đồng Boa JS / Wasmi, ranh giới đóng gói và danh mục thiết kế EGM của opendash-plugins cho Elephant và Goldfish.
---

# OpenDash Plugins Elephant Context Loader (`opendash-plugins-elephant`)

Đọc skill này trước khi chạy `/egm-brainstorm`, `/egm-draft`, `/egm-review`, `/egm-review-loop`, `/egm-resolve` hoặc `/egm-drift-report` trên `opendash-plugins`.

## 1. Bất biến Kiến trúc & Plugin V1–V4

1. **ID & Phạm vi gói ([`AGENTS.md`](../../../AGENTS.md), [`plugins/README.md`](../../../plugins/README.md)):**
   - Package ID (`validate_package_id`): chữ thường `[a-z0-9-]`, dài `3..=64` ký tự, **không dùng dấu gạch dưới `_`**; rút xuống **`<= 32` ký tự** khi plugin cung cấp Studio `blocks/`.
   - **Ngưỡng đóng gói:** File `ZIP <= 5 MiB`, tổng payload giải nén `<= 10 MiB`, tổng số file `<= 104` (`blocks/` tối đa `32` block `csec` và không có partial `<helper>.html`).
2. **Ràng buộc Runtime (Boa JS & Wasmi `=2.0.0`):**
   - Ưu tiên Boa JS zero-build (`entrypoint: "plugin.js"`, `manifest_schema: 3` hoặc `4`; bắt buộc `4` nếu khai báo `public_assets`) trừ khi cần biên dịch Wasm (`plugin.wasm`).
   - **Boa JS Script Mode:** `plugin.js` chỉ đăng ký handler/hook ở top-level; **cấm** cú pháp ES module `import` / `export` và **cấm** gọi `od.kv` / `od.db` ở top-level ngoài callback request/hook/job/action.
   - **Zero External Runtime CDN:** Tự đóng gói toàn bộ CSS, JS (`.mjs`), font và icon trong `assets/` (`public_assets`), tuyệt đối không gọi CDN ngoài.
3. **Vận hành & An toàn Dữ liệu:**
   - Cài đặt/kiểm thử phải chạy trên site tạm cô lập (`--site <temp_dir>` / `--site-root <temp_dir>` với cổng riêng), không chạm dữ liệu site live/demo.
   - Đảm bảo cài đặt, nâng cấp, tắt/bật và gỡ plugin sạch dữ liệu mà không làm hỏng dữ liệu nội dung của CMS.

## 2. Danh sách `GoldfishContext` theo Phạm vi

- **Lõi mặc định (luôn nạp):**
  - [`AGENTS.md`](../../../AGENTS.md)
  - [`README.md`](../../../README.md)
  - [`plugins/README.md`](../../../plugins/README.md)
  - [`docs/designs/SITEMAP.md`](../../../docs/designs/SITEMAP.md) *(khi kiểm tra trùng ID/route/hook giữa các plugin)*
- **Nạp có điều kiện theo phạm vi spec:**
  - Các file `plugins/<slug>/manifest.json`, `plugin.js` (hoặc Rust crate Wasm), `languages/*.pot` liên quan với dải dòng `file#Lstart-Lend`.
  - Hợp đồng upstream `PLUGIN_ABI.md` và skill `opendash-plugin-authoring` (từ `opendash-theme-kit` hoặc repo sibling `../opendash-cms/`) khi đụng permission, DB migration cô lập, job hoặc Wasmi ABI.

### Quy tắc Tiết kiệm Token EGM

- Pre-scope sẵn đường dẫn và dải dòng (`file#Lstart-Lend`) trước khi gọi Goldfish; không đọc toàn bộ file lớn không liên quan.
- Giới hạn tối đa **2 vòng** `/egm-review-loop` (vòng 2 chỉ gọi lại reviewer còn Blocker/Major trên phần diff vừa sửa).
- Truyền `Model: "flash"` cho `research`, `browser`, `egm-structural`, `egm-style`, `egm-comprehension`; giữ model mặc định/cân bằng cho `egm-design`, `egm-codebase-details`, `egm-implementation-readiness`, `egm-zoom-out`.

## 3. Lệnh Chuẩn cho `### Verification Plan`

```bash
python3 <path-to-opendash-plugin-authoring>/scripts/check_plugin_quality.py plugins/<slug>
"$OPENDASH_BIN" check plugin plugins/<slug>
"$OPENDASH_BIN" pack plugin plugins/<slug> --out dist/<slug>.zip
"$OPENDASH_BIN" check plugin dist/<slug>.zip
python3 scripts/check-plans.py
git diff --check
```
*(Kèm kiểm chứng cài đặt/enable/route/job/disable trên site tạm cô lập `--site <temp_dir>` trước khi chốt hoàn thành.)*
