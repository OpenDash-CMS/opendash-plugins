# OpenDash Plugins — Đặc tả Thiết kế theo Chuẩn EGM (`docs/designs/`)

Thư mục này lưu trữ các đặc tả thiết kế kỹ thuật (Design Specifications) của `opendash-plugins` theo quy trình **EGM (Elephant-Goldfish Model)**. Toàn bộ danh mục thiết kế được quản lý tại [`SITEMAP.md`](SITEMAP.md).

## 1. Quy trình Chuẩn 7 Bước EGM Tinh gọn

1. **Bước 1 — Đề bài (Owner):** Chủ dự án nêu plugin mới, nâng cấp ABI/manifest hoặc thay đổi hành vi runtime cần thực hiện.
2. **Bước 2 — Nghiên cứu EGM (`Elephant` + `Goldfish`):**
   - Nạp ngữ cảnh qua [`opendash-plugins-elephant`](../../.agents/skills/opendash-plugins-elephant/SKILL.md), [`AGENTS.md`](../../AGENTS.md), [`plugins/README.md`](../../plugins/README.md) và [`SITEMAP.md`](SITEMAP.md).
   - Soạn `docs/designs/<feature>.md` (kèm `## Detailed Implementation Plan`, chia `### Slice S01..Sn` nội bộ khi nhiều phần & `### Verification Plan`, đăng ký vào [`SITEMAP.md`](SITEMAP.md)).
   - **Chọn cỡ Goldfish:**
     - *Plugin mới, nâng cấp `manifest_schema`, migration SQLite cô lập, custom routes/jobs/hooks, quyền hạn/egress, hoặc chuyển sang Wasmi (`plugin.wasm`):* chạy 1–2 vòng `/egm-review-loop` + `/egm-resolve`.
     - *Tính năng bổ sung nhỏ/vừa trên plugin sẵn có:* chạy 1 vòng Goldfish gọn (hoặc bỏ qua nếu Owner yêu cầu làm nhanh).
3. **Bước 3 — Giải thích bằng Ngôn ngữ Tự nhiên (Agent):** Tóm tắt ngắn gọn trong chat cho Owner: **plugin làm gì, manifest/permissions/DB/routes thay đổi gì, phần không làm, và rủi ro/đánh đổi**.
4. **Bước 4 — Duyệt hướng (`Status: Approved`):** Owner chốt phương án → cập nhật đầu file thiết kế đủ:
   - `**Status:** Approved`
   - `**Approved By:** Owner | <Coordinator> (delegated)`
   - `**Approval Evidence:** <link PR/comment hoặc ngày xác nhận>`
   - `**Goldfish Review:** <preset/personas · ngày · reviewed baseline/SHA>`
   - Không còn `Open Questions` mở hay `TODO`/`TBD` (kiểm tra tự động bằng `python3 scripts/check-plans.py`).
5. **Bước 5 — Triển khai & Kiểm chứng:**
   - Triển khai tuần tự theo đặc tả, giữ nguyên các ràng buộc Plugin V1–V4 trong [`AGENTS.md`](../../AGENTS.md).
   - Chạy đầy đủ kiểm chứng cuối tính năng: `check_plugin_quality.py`, `"$OPENDASH_BIN" check plugin plugins/<slug>` (cả gói nguồn lẫn `dist/<slug>.zip` nếu đóng gói), kiểm thử cài đặt/gỡ sạch trên site tạm cô lập, `python3 scripts/check-plans.py`, `git diff --check`, kèm 1 lượt kiểm tra drift gọn (`/egm-drift-report`).
6. **Bước 6 — Báo cáo Tự nhiên (Agent):** Trình bày rõ ràng trong chat: **plugin/hạng mục đã làm, kết quả `check plugin` & test live cô lập, giới hạn còn lại (nếu có) và branch/SHA/PR**.
7. **Bước 7 — Chốt, Merge & Cập nhật SITEMAP:**
   - Merge vào `main` (qua PR hoặc commit/merge nhánh linh hoạt), cập nhật trạng thái trong [`SITEMAP.md`](SITEMAP.md) (`Implemented (<sha>)` hoặc `**Verified**` kèm bằng chứng `docs/verification/` nếu có).

### Ngưỡng miễn spec (Fast-Track)

- **Bắt buộc mở spec EGM:** Plugin mới, nâng cấp `manifest_schema`, thêm/sửa SQLite schema của plugin, thêm custom routes/jobs/hooks, thay đổi quyền hạn/CSP/`public_assets`, hoặc phát triển module Wasmi.
- **Có thể làm thẳng không cần mở spec mới:** Sửa lỗi nhỏ cô lập trong `plugin.js`/CSS, cập nhật chuỗi i18n `.pot`/`.po`, chỉnh README hoặc ví dụ tài liệu.

## 2. Cấu trúc Chuẩn của một File Thiết kế (`docs/designs/<feature>.md`)

1. **Phần Đặc tả Tính năng & Kiến trúc (`FeatureRange`):** `## Overview`, `## The Problem`, `## Goals`, `## Non-Goals`, `## Open Questions`, `## Critical User Journeys (CUJs)`, `## Technical Plan (Architecture)` (manifest, permissions, DB tables, hooks/routes/jobs, security), `## Alternatives Considered`, `## Non-Functional Requirements`.
2. **Phần Kế hoạch Triển khai Chi tiết (`DetailedRange`):** `## Detailed Implementation Plan` (`### Target Files to Create/Modify` hoặc `### Slice S01..Sn` với đủ `**Dependencies:**`, `**File Ownership:**`, `**Acceptance Criteria:**`, `**Rollback:**`) và `### Verification Plan`.
