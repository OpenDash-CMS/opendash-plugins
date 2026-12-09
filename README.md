# OpenDash Plugins

Official and showcase first-party **OpenDash CMS Plugins (`Plugin V1–V4`)** (`manifest_schema: 1..=4`), covering both zero-build Boa JS (`plugin.js`) and compiled Wasmi (`plugin.wasm`) packages from [OpenDash-CMS/opendash-plugins](https://github.com/OpenDash-CMS/opendash-plugins).

- **Authoring Guide & Rules:** [AGENTS.md](AGENTS.md)
- **Plugin Package Layout:** [plugins/README.md](plugins/README.md)
- **EGM Design Specifications:** [docs/designs/SITEMAP.md](docs/designs/SITEMAP.md)

## Official Plugin Catalog (`manifest_schema: 4`)

| Slug | Version | Runtime | Summary | Source |
| :--- | :---: | :---: | :--- | :--- |
| `seo-sitemap-helper` | `1.2.0` | `js` | Publish-time canonical URL, title, and meta description audit + `filter:seo/head` normalization + Admin SEO Audit view | [plugins/seo-sitemap-helper](plugins/seo-sitemap-helper/README.md) |
| `announcement-bar` | `1.0.0` | `js` | Customizable, dismissible site-wide banner via `filter:render/footer` and self-hosted `public_assets` CSS/JS | [plugins/announcement-bar](plugins/announcement-bar/README.md) |

## Repository Structure

```text
opendash-plugins/
├── .agents/
│   └── skills/opendash-plugins-elephant/  # EGM context loader skill
├── README.md                  # Repository overview and CLI quickstart
├── AGENTS.md                  # EGM workflow, Plugin V1-V4 authoring, security, and QA rules
├── docs/designs/              # EGM design specs & SITEMAP.md
├── scripts/check-plans.py     # Markdown links & EGM spec gate validator
├── plugins/
│   ├── README.md              # Per-plugin package specification
│   └── <slug>/                # Self-contained Plugin V1-V4 package
└── dist/                      # (.gitignore) Packed <slug>.zip release bundles
```

## Quickstart (Local Authoring, Validation & Packaging)

Resolve the OpenDash CLI via `OPENDASH_BIN` or the sibling workspace build (`../opendash-cms/cms/target/debug/opendash` on macOS/Linux, `..\opendash-cms\cms\target\debug\opendash.exe` on Windows):

```bash
# macOS / Linux
export OPENDASH_BIN="${OPENDASH_BIN:-../opendash-cms/cms/target/debug/opendash}"

# 1. Scaffold a new plugin package
"$OPENDASH_BIN" new plugin plugins/<slug>

# 2. Validate manifest, permissions, capabilities, and security gates
"$OPENDASH_BIN" check plugin plugins/<slug>

# 3. Package a distributable archive and re-validate the packed ZIP
"$OPENDASH_BIN" pack plugin plugins/<slug> --out dist/<slug>.zip
"$OPENDASH_BIN" check plugin dist/<slug>.zip
```

```powershell
# Windows PowerShell
$OPENDASH_BIN = if ($env:OPENDASH_BIN) { $env:OPENDASH_BIN } else { "..\opendash-cms\cms\target\debug\opendash.exe" }
& $OPENDASH_BIN new plugin plugins/<slug>
& $OPENDASH_BIN check plugin plugins/<slug>
& $OPENDASH_BIN pack plugin plugins/<slug> --out dist/<slug>.zip
& $OPENDASH_BIN check plugin dist/<slug>.zip
```

## Skills (`opendash-theme-kit`)

When authoring plugins outside the core `opendash-cms` repository, install the `opendash-theme-kit` bundle from [opendash-cms/cms/packages/opendash-theme-kit](https://github.com/OpenDash-CMS/opendash-cms/tree/main/cms/packages/opendash-theme-kit) (which includes `opendash-plugin-authoring`) into `~/.gemini/config/plugins/opendash-theme-kit`:

```bash
python3 ../opendash-cms/cms/packages/opendash-theme-kit/pack-plugin.py --out ~/.gemini/config/plugins/opendash-theme-kit
```
