# OpenDash Plugins

Official and showcase first-party **OpenDash CMS Plugins (`Plugin V1–V4`)** (`manifest_schema: 1..=4`), covering both zero-build Boa JS (`plugin.js`) and compiled Wasmi (`plugin.wasm`) packages.

- **Authoring Guide & Rules:** [AGENTS.md](AGENTS.md)
- **Plugin Package Layout:** [plugins/README.md](plugins/README.md)

## Repository Structure

```text
opendash-plugins/
├── README.md                  # Repository overview and CLI quickstart
├── AGENTS.md                  # Plugin V1-V4 authoring, security, and QA rules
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

When authoring plugins outside the core `opendash-cms` repository, install the `opendash-theme-kit` bundle from `repos/opendash-cms/cms/packages/opendash-theme-kit` (which includes `opendash-plugin-authoring`) into `~/.gemini/config/plugins/opendash-theme-kit`:

```bash
python3 ../opendash-cms/cms/packages/opendash-theme-kit/pack-plugin.py --out ~/.gemini/config/plugins/opendash-theme-kit
```
