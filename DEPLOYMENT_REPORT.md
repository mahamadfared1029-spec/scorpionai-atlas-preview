# SCORPION X v5.0 — Deployment & Reproducibility Verification Report

- **Target Environments:** GitHub Pages, Vercel (`vercel.json`), or any local static HTTP server (`python3 -m http.server 8000`).
- **Zero Build-Step Architecture:** Pure HTML5, CSS3, ES Modules, and verified static JSON/CSV/FASTA/PDB assets.
- **Reproducibility:** SHA-256 checksums for all 13 primary dataset files are published in `data/v5_manifest.json` and rendered live in `MOD-29`.
- **Verification:** Run `python3 tests/verify_platform.py` before every push; all 16 automated checks (JSON/GeoJSON schema, JS Classic+ESM syntax, statistical counts, i18n completeness, security controls, DOM/nav integrity, and local HTTP 200 asset serving) must pass.
