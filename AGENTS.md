# Agent Guidelines for `opendash-plugins`

This repository hosts standalone OpenDash CMS `Plugin V1–V4` packages. Review [README.md](README.md) and [plugins/README.md](plugins/README.md) before authoring files.

## 1. Quy trình EGM Tinh gọn (7 Bước)

`opendash-plugins` áp dụng **quy trình 7 bước EGM Tinh gọn** cho các thay đổi có phạm vi thiết kế (xem hướng dẫn chi tiết tại [docs/designs/README.md](docs/designs/README.md)):

1. **Đề bài (Owner):** Chủ dự án nêu plugin mới, nâng cấp ABI/manifest hoặc thay đổi runtime cần xây dựng.
2. **Nghiên cứu EGM (Agent — Elephant + Goldfish):**
   - Nạp ngữ cảnh qua [`.agents/skills/opendash-plugins-elephant/SKILL.md`](.agents/skills/opendash-plugins-elephant/SKILL.md), [README.md](README.md), [plugins/README.md](plugins/README.md) và [docs/designs/SITEMAP.md](docs/designs/SITEMAP.md).
   - Soạn `docs/designs/<feature>.md` (kèm `## Detailed Implementation Plan`, chia `### Slice S01..Sn` nội bộ khi nhiều phần & `### Verification Plan`) và đăng ký vào [docs/designs/SITEMAP.md](docs/designs/SITEMAP.md).
   - **Chọn cỡ Goldfish:** Plugin mới, nâng cấp `manifest_schema`, migration SQLite cô lập, custom routes/jobs/hooks, permissions hoặc Wasmi chạy 1–2 vòng `/egm-review-loop` + `/egm-resolve`; thay đổi nhỏ/vừa trên plugin sẵn có chạy 1 vòng gọn (hoặc bỏ qua nếu Owner yêu cầu làm nhanh).
3. **Giải thích bằng ngôn ngữ tự nhiên (Agent):** Tóm tắt cho Owner: **plugin làm gì, thay đổi gì ở manifest/DB/routes/assets, phần không làm, và rủi ro/đánh đổi**.
4. **Duyệt hướng (Owner):** Owner chốt phương án → ghi `**Status:** Approved` kèm đủ 3 trường provenance (`**Approved By:**`, `**Approval Evidence:**`, `**Goldfish Review:**`) và không còn `Open Questions` mở hay `TODO`/`TBD`.
5. **Triển khai & Kiểm chứng:** Code theo spec, chạy đầy đủ `check_plugin_quality.py`, `"$OPENDASH_BIN" check plugin`, kiểm thử trên site tạm cô lập, `python3 scripts/check-plans.py`, `git diff --check`, kèm 1 lượt kiểm tra drift gọn (`/egm-drift-report`).
6. **Báo cáo bằng ngôn ngữ tự nhiên (Agent):** Báo cáo rõ ràng **hạng mục đã xong, kết quả kiểm chứng thực chạy, giới hạn còn lại (nếu có) và branch/SHA/PR**.
7. **Chốt, Merge & Cập nhật SITEMAP (Owner duyệt → Agent thực hiện):** Merge vào `main` (qua PR hoặc commit/merge nhánh linh hoạt), cập nhật trạng thái trong [docs/designs/SITEMAP.md](docs/designs/SITEMAP.md).

- **Ngưỡng miễn spec (Fast-Track):** Sửa lỗi nhỏ cô lập trong `plugin.js`/CSS, cập nhật chuỗi dịch `.pot`/`.po` hoặc chỉnh tài liệu nhỏ có thể làm thẳng không cần mở spec mới.
- **Tiết kiệm Token EGM:** Lọc `GoldfishContext` theo phạm vi và truyền `file#Lstart-Lend`; tối đa **2 vòng** `/egm-review-loop`; truyền `Model: "flash"` cho `research`, `browser`, `egm-structural`, `egm-style`, `egm-comprehension`.

## 2. Plugin V1–V4 Authoring & Runtime Guardrails

- **Package ID Rules (`validate_package_id`):** Use lowercase `[a-z0-9-]`, `3..=64` characters, and **no underscores `_`**. Tighten `<slug>` to **`<= 32` characters** whenever the plugin ships custom Studio `blocks/`.
- **Runtime Choice:** Prefer zero-build Boa JS (`entrypoint: "plugin.js"`, `manifest_schema: 3` or `4`; use `manifest_schema: 4` when declaring `public_assets`) unless native compiled Wasm (`plugin.wasm` running on Wasmi `=2.0.0`) is required.
- **Boa JS Script Mode Constraints:** Keep `plugin.js` restricted to top-level handler/hook registration only. **No** ES module `import` / `export` syntax, and **no** top-level `od.kv` / `od.db` calls outside request/hook/job callbacks.
- **Package Ceilings:** Keep each packed plugin `ZIP <= 5 MiB`, total decoded payload `<= 10 MiB`, and file count `<= 104` files (`blocks/` capped at `32` `csec` blocks with no `<helper>.html` partials).
- **Zero External Runtime CDN Requests:** Bundle all CSS, JS, fonts, and icons locally inside `assets/` (`public_assets`) instead of referencing external CDNs.

## 3. Static & Isolated Live QA

1. **Static Gate:** Run `check_plugin_quality.py` (from `opendash-plugin-authoring`) and `"$OPENDASH_BIN" check plugin plugins/<slug>` until diagnostics report **0 errors**. Re-run `check plugin` on any packed `dist/<slug>.zip`.
2. **Isolated Live Verification:** Boot an isolated temporary site (`--site <temp_dir>` or `--site-root <temp_dir>` on an ephemeral/non-colliding port — never touch shared live/demo databases), install and enable the plugin, and verify routes, jobs, admin pages/metaboxes, and clean uninstall/disable behavior without breaking host data.

## 4. Git & Artifact Hygiene

- Never commit build staging (`plugins/*/.staging/`), `target/`, `node_modules/`, `.sqlite`/`.db` files, runtime logs, secrets, or packed `/dist/*.zip` bundles.
- Keep `git diff --check` clean on every commit.
- Keep repo-local Git identity unchanged unless working in an explicit agent-configured worktree.

## 5. `OPENDASH_BIN` & Schema Discovery

- **Binary Discovery:** Resolve the OpenDash CLI via `OPENDASH_BIN` or the sibling workspace build inside `opendash-workspace/repos/{opendash-cms,opendash-plugins}`: `../opendash-cms/cms/target/debug/opendash` (macOS/Linux) or `../opendash-cms/cms/target/debug/opendash.exe` (Windows).
- **Contract Probe:** Run `"$OPENDASH_BIN" docs --ai` and `"$OPENDASH_BIN" schema plugin` (or read MCP resources `opendash://docs/ai` and `opendash://schemas/plugin`) before writing new manifests or handlers.

## 6. Response Summary Protocol (Mandatory)

- **Required block at the end of every response:** Always conclude with a `Bước tiếp theo (Next Step)` section containing 3 concise items:
  - **Đã xong (Done):** Summary of completed work with relevant file paths, PR links, branch, or commit SHA.
  - **Đang chờ (Waiting):** What decision, review, or input is awaited and from whom (write `"Không có"` / `"None"` if unblocked).
  - **Bước tiếp theo đề xuất (Suggested Next Step):** 1–2 concrete actionable next steps with a clear default recommendation (avoid passive endings).
