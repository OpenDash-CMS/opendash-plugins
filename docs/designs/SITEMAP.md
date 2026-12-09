# OpenDash Plugins — Design Sitemap

Index of EGM design specifications and baseline official plugins for `opendash-plugins`.

## EGM Design Specifications

| Design Document | Date | Author | Status | Components | Description |
| :--- | :--- | :--- | :--- | :--- | :--- |
| [README.md](README.md) | 2026-12-10 | Owner / Antigravity | Active Guide | `docs/designs/`, `scripts/check-plans.py` | Quy trình chuẩn 7 bước EGM Tinh gọn, ngưỡng Fast-Track và cấu trúc đặc tả cho Plugin V1–V4. |

## Baseline Packages (Pre-EGM)

| Baseline Specification / Contract | Version | Runtime | Status | Source | Summary |
| :--- | :---: | :---: | :--- | :--- | :--- |
| [seo-sitemap-helper](../../plugins/seo-sitemap-helper/README.md) | `1.2.0` | `js` (`Schema 4`) | Implemented (`099a141`) | `plugins/seo-sitemap-helper/` | Publish-time canonical URL, title, meta description audit, `filter:seo/head` normalization, Admin SEO Audit page. |
| [announcement-bar](../../plugins/announcement-bar/README.md) | `1.0.0` | `js` (`Schema 4`) | Implemented (`099a141`) | `plugins/announcement-bar/` | Customizable dismissible banner via `filter:render/footer` with self-hosted `public_assets` CSS/JS. |
