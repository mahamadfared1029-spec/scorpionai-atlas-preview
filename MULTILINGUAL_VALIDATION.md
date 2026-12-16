# SCORPION X 5.0 — Multilingual Interface Validation Report (AR / EN / CKB)

- **Date:** 2026-12-16
- **Supported Languages:** Arabic (`ar`, `RTL`), English (`en`, `LTR`), Kurdish Sorani (`ckb`, `RTL`).

## Verified Results
1. **Core HTML i18n Completeness (PASS — Automated):** All **56** `data-i18n` HTML keys verified present in `locales/ar.json`, `locales/en.json`, and `locales/ckb.json` with **0 missing keys**.
2. **Workstation Shell Trilingual Dictionary (PASS — Automated):** `UI_I18N` in `workstation_v5.js` provides complete translations for `ar`, `en`, and `ckb` across Command Center headings, search placeholders, Master–Detail pane headers, pagination controls, loading/empty/partial/error/retry states, Truth Mode label, and Diagnostics popover, reacting via `MutationObserver` on `document.documentElement`.
3. **Direction & Scientific Identifier Integrity:**
   - Logical CSS properties (`inset-inline-start`, `inset-inline-end`, `border-inline-end`, `padding-inline-start`) ensure sidebar, mobile drawer, and breadcrumbs flip cleanly between `RTL` (`ar`/`ckb`) and `LTR` (`en`).
   - Peptide sequences (`.ws-seq-box`), species Latin binomials, `atlas_id`, `PMID`, `DOI`, and `UniProt` accessions retain `dir="ltr"` and monospace formatting without translation.
- **Browser-Level Note:** Live Chromium DOM switching assertions are implemented in `tests/browser_validate.py` and pending execution outside the managed VM policy block.
