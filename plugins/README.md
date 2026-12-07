# Plugin Package Layout (`plugins/<slug>/`)

Each directory under `plugins/<slug>/` is a self-contained OpenDash CMS Plugin V1–V4 package:

```text
plugins/<slug>/
├── manifest.json          # Required: id, name, version, manifest_schema (1..=4), permissions, routes, jobs, admin_extensions
├── plugin.js              # Boa JS script-mode entrypoint (preferred for manifest_schema >= 3)
├── plugin.wasm            # Optional: compiled Wasmi (=2.0.0) entrypoint when native Wasm is required
├── templates/             # Optional: plugin-scoped HTML templates (*.html)
├── assets/                # Optional: local CSS/JS/images exposed via manifest.public_assets (manifest_schema: 4)
├── blocks/                # Optional: up to 32 csec Studio blocks (requires package slug <= 32 chars)
└── languages/             # Optional: localization catalogs (*.pot, *.po, *.mo)
```

## Notes

- Compiled Wasm plugin source crates (`Cargo.toml`, `src/`, `target/`, `node_modules/`) should either live outside the distributable `plugins/<slug>/` runtime directory or be packaged cleanly via `opendash pack plugin` so runtime checks and `<= 5 MiB` ZIP limits pass cleanly.
- Before packing, run `opendash check plugin plugins/<slug>`; after packing, re-run `opendash check plugin dist/<slug>.zip`.
