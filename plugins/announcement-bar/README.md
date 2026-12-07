# Announcement Bar (`announcement-bar`)

First-party OpenDash CMS **Plugin V4** (`manifest_schema: 4`, zero-build Boa JS `entrypoint: "plugin.js"`) maintained in [opendash-plugins](https://github.com/OpenDash-CMS/opendash-plugins).

## Capabilities

- **Self-Hosted Public Assets (`public_assets`):** Serves `assets/announcement-bar.css` and `assets/announcement-bar.mjs` from `/plugins/announcement-bar/assets/...` with zero external CDN requests.
- **Footer Render Injection (`filter:render/footer`):** Renders a responsive, accessible `<aside>` banner (`contrast`, `primary`, or `subtle` tone; `bottom` or `top` placement) with `44×44px` interactive targets and `localStorage`-backed visitor dismissal.
- **Settings & Revision Action (`settings_schema`, `actions`):** Configure `enabled`, `badge_text`, `message`, `cta_label`, `cta_url`, `tone`, `position`, and `dismissible`; run **Bump Banner Revision** (`reset_banner_state`) to re-display updated notices.

## Validation & Packaging

```bash
opendash check plugin plugins/announcement-bar
opendash pack plugin plugins/announcement-bar --out dist/announcement-bar.zip
opendash check plugin dist/announcement-bar.zip
```
