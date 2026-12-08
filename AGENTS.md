# Agent Guidelines for `opendash-plugins`

This repository hosts standalone OpenDash CMS `Plugin V1–V4` packages. Review [README.md](README.md) and [plugins/README.md](plugins/README.md) before authoring files.

## 1. Plugin V1–V4 Authoring & Runtime Guardrails

- **Package ID Rules (`validate_package_id`):** Use lowercase `[a-z0-9-]`, `3..=64` characters, and **no underscores `_`**. Tighten `<slug>` to **`<= 32` characters** whenever the plugin ships custom Studio `blocks/`.
- **Runtime Choice:** Prefer zero-build Boa JS (`entrypoint: "plugin.js"`, `manifest_schema: 3` or `4`; use `manifest_schema: 4` when declaring `public_assets`) unless native compiled Wasm (`plugin.wasm` running on Wasmi `=2.0.0`) is required.
- **Boa JS Script Mode Constraints:** Keep `plugin.js` restricted to top-level handler/hook registration only. **No** ES module `import` / `export` syntax, and **no** top-level `od.kv` / `od.db` calls outside request/hook/job callbacks.
- **Package Ceilings:** Keep each packed plugin `ZIP <= 5 MiB`, total decoded payload `<= 10 MiB`, and file count `<= 104` files (`blocks/` capped at `32` `csec` blocks with no `<helper>.html` partials).
- **Zero External Runtime CDN Requests:** Bundle all CSS, JS, fonts, and icons locally inside `assets/` (`public_assets`) instead of referencing external CDNs.

## 2. Static & Isolated Live QA

1. **Static Gate:** Run `check_plugin_quality.py` (from `opendash-plugin-authoring`) and `"$OPENDASH_BIN" check plugin plugins/<slug>` until diagnostics report **0 errors**. Re-run `check plugin` on any packed `dist/<slug>.zip`.
2. **Isolated Live Verification:** Boot an isolated temporary site (`--site <temp_dir>` or `--site-root <temp_dir>` on an ephemeral/non-colliding port — never touch shared live/demo databases), install and enable the plugin, and verify routes, jobs, admin pages/metaboxes, and clean uninstall/disable behavior without breaking host data.

## 3. Git & Artifact Hygiene

- Never commit build staging (`plugins/*/.staging/`), `target/`, `node_modules/`, `.sqlite`/`.db` files, runtime logs, secrets, or packed `/dist/*.zip` bundles.
- Keep `git diff --check` clean on every commit.
- Keep repo-local Git identity unchanged unless working in an explicit agent-configured worktree.

## 4. `OPENDASH_BIN` & Schema Discovery

- **Binary Discovery:** Resolve the OpenDash CLI via `OPENDASH_BIN` or the sibling workspace build inside `opendash-workspace/repos/{opendash-cms,opendash-plugins}`: `../opendash-cms/cms/target/debug/opendash` (macOS/Linux) or `../opendash-cms/cms/target/debug/opendash.exe` (Windows).
- **Contract Probe:** Run `"$OPENDASH_BIN" docs --ai` and `"$OPENDASH_BIN" schema plugin` (or read MCP resources `opendash://docs/ai` and `opendash://schemas/plugin`) before writing new manifests or handlers.

## 5. Response Summary Protocol (Mandatory)

- **Required block at the end of every response:** Always conclude with a `Bước tiếp theo (Next Step)` section containing 3 concise items:
  - **Đã xong (Done):** Summary of completed work with relevant file paths, PR links, branch, or commit SHA.
  - **Đang chờ (Waiting):** What decision, review, or input is awaited and from whom (write `"Không có"` / `"None"` if unblocked).
  - **Bước tiếp theo đề xuất (Suggested Next Step):** 1–2 concrete actionable next steps with a clear default recommendation (avoid passive endings).
