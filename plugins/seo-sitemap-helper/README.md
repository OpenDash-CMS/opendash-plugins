# SEO & Sitemap Helper (`seo-sitemap-helper`)

First-party OpenDash CMS **Plugin V4** (`manifest_schema: 4`, zero-build Boa JS `entrypoint: "plugin.js"`) maintained in [opendash-plugins](https://github.com/OpenDash-CMS/opendash-plugins).

## Capabilities

- **Publish-Time Metadata Audit (`content/after_publish`, `content/after_save`):** Checks entry title length (`<= 70` chars), meta description bounds, and canonical URL scheme/trailing-slash hygiene inside the isolated Boa JS worker.
- **Canonical Override Filter (`filter:seo/head`):** Normalizes canonical URLs cleanly when `canonical_origin` is configured and no per-entry override exists.
- **Admin Audit Workspace (`admin_extensions` + `public_assets`):** Adds **Tools → SEO Audit** (`/audit` iframe route) styled with self-hosted `assets/seo-audit.css` plus a **Run Canonical & Meta Audit** action and dashboard widget.
- **Configurable Settings (`settings_schema`):** `canonical_origin`, `enforce_trailing_slash`, `min_description_chars`, `max_description_chars`, and `audit_content_types`.

## Validation & Packaging

```bash
opendash check plugin plugins/seo-sitemap-helper
opendash pack plugin plugins/seo-sitemap-helper --out dist/seo-sitemap-helper.zip
opendash check plugin dist/seo-sitemap-helper.zip
```
