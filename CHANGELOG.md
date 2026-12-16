## [5.0.0] — 2026-12-16 (The Scientific Discovery Ecosystem)
### Added
- **MOD-26**: Evidence Conflict & Negative/Untested Results Audit Engine (`atlas_v5_council.js`).
- **MOD-27**: Live Dataset Quality Guardian with real-time integrity checks and JSON report export.
- **MOD-28**: Deterministic 5-Agent Scientific AI Council & Evidence Auditor (`SYSTEM B`) with automatic unsupported-claim blocking.
- **MOD-29**: Hypothesis Validation Matrix (`UNVALIDATED_HYPOTHESIS`) & SHA-256 Reproducibility Audit Engine (`data/v5_manifest.json`).
- **MOD-30**: Scientific Publication Studio (ZJPAS / Full Atlas Markdown manuscript generator with 100% dataset-extracted PMIDs/DOIs).
- Complete Phase-0 and final audit documentation (`PROJECT_INVENTORY.md`, `EXISTING_MODULES_AUDIT.md`, `DATA_INTEGRITY_AUDIT.md`, `SCIENTIFIC_DATA_VALIDATION.md`, `ARCHITECTURE_AUDIT.md`, `DEPENDENCY_AUDIT.md`, `LIMITATIONS.md`, `API_DOCUMENTATION.md`, `V5_IMPLEMENTATION_ROADMAP.md`, `SECURITY_FINAL_REPORT.md`, `DEPLOYMENT_REPORT.md`, `.env.example`).
### Fixed
- Restored all missing DOM section containers for `MOD-13` through `MOD-25` in `index.html` and added automated DOM + navigation anchor integrity testing (16/16 checks) to `tests/verify_platform.py`.

# Changelog — SCORPION X

## v4.0 (2026-12-16) — Universal Biological Intelligence & Data Exchange Release
- **Added `MOD-21` (Peptide Fragmentation Intelligence):** Exact monoisotopic CID/HCD `b+`/`b2+` and `y+`/`y2+` MS/MS ion ladders with C-terminal amidation shift and Skyline-compatible CSV export.
- **Added `MOD-22` (Protein Folding, CSαβ Motif & SVG Helical Wheel Studio):** Chou–Fasman secondary structure propensities, canonical CSαβ cysteine motif scanner, trypsin/chymotrypsin cleavage detector, and interactive 100° SVG helical wheel projection.
- **Added `MOD-23` (Universal Research Graph):** Dynamic layered SVG provenance subgraph connecting Family → Species → Peptides → PubMed with BioSchemas `JSON-LD` and Cytoscape `GraphML` exports.
- **Added `MOD-24` (Active Learning & Literature Surveillance Hub):** Uncertainty-based experiment prioritization over PU-learning scores, pre-registered wet-lab assay JSON template, and live PubMed/Europe PMC/OpenAlex/Crossref query builder.
- **Added `MOD-25` (Global Scientific Data Exchange & v4.0 Verified Matrix):** GBIF-compatible Darwin Core TSV exporter for 147 species and transparent `v4_manifest.json` implementation matrix separating implemented local systems from external-data/GPU-backend domains.

## v3.0 (2026-12-16) — Integrated Scientific Discovery Ecosystem
- **Added `MOD-16` (Unified Scientific Discovery Center):** Assembles a 10-link provenance profile connecting Taxonomy → Species → Geography → Peptide → Sequence → 3D Structure → Targets → MIC Evidence → Research Gaps → PubMed Citations with automated missing-evidence flags.
- **Added `MOD-17` (Chemical Modification Atlas & Theoretical LC-MS/MS `m/z` Explorer):** Real C-terminal amidation/disulfide/signal-peptide counts + monoisotopic/average ESI `[M+H]+` to `[M+5H]5+` calculator + reverse mass-to-peptide lookup (`±2.0 Da`) across 1,232 peptides.
- **Added `MOD-18` (Global Peptide Comparison & Alignment Lab):** In-browser Needleman–Wunsch global pairwise sequence alignment with conserved cysteine check and biophysical delta table.
- **Added `MOD-19` (Scientific Discovery Radar & Uncertainty Engine):** Transparent dataset coverage calibration bars + automated hypothesis radar scanning untested amphipathic cationic NDBP peptides.
- **Added `MOD-20` (Open Scientific API, SHA-256 Versioning & External Omics Readiness Hub):** Static JSON/CSV/FASTA endpoint directory, SHA-256 dataset manifest (`data/v3_manifest.json`), and explicit `PENDING_EXTERNAL_DATA` governance table without fabricating external omics or clinical records.

## v2.0 (2026-12-16) — Scientific Expansion Release
- **Added Global Unified Intelligence Search:** Instant cross-domain search across all 1,232 peptides (including sequence substrings, UniProt, PMID, DOI), 147 scorpion species, 11 molecular targets, and 23 3D structures.
- **Added `MOD-13` (Peptide Sequence Intelligence & Biophysics Engine):** Interactive biophysical calculator (MW with C-terminal amidation correction, pI, net charge at pH 7.4/5.5, Kyte-Doolittle GRAVY, Eisenberg α-helical hydrophobic moment, Boman & aliphatic indices, cysteine disulfide scaffold classification, 3-mer Jaccard similarity search across all 1,232 sequences, and JSON/FASTA export).
- **Added `MOD-14` (Venom Composition Analytics & Iraq/Kurdistan Fauna Spotlight):** Live cysteine-scaffold & family analytics across 1,232 peptides + curated regional dataset (`data/iraq_kurdistan_scorpions.json`) profiling 16 Iraqi/Kurdistan/Zagros species (161 linked atlas peptides + 4 documented venomomics gaps including *Androctonus ishtar* and *Hottentotta saulcyi*).
- **Added `MOD-15` (Reproducible Research Workbench & Report Generator):** Multi-filter cohort builder with live statistics and one-click provenance-tagged exports (Markdown scientific report, CSV, FASTA, JSON).

## v1.5.1 (2026-12-16) — Technical Repair, Security Hardening & Verification Release
- **Fixed (`venomlab.js`):** Decoupled `loadRegistry()` from synchronous `initThree()` and added WebGL `try/catch` fallback so peptide selection, metadata, and PDB downloads never hang when WebGL is unavailable.
- **Fixed (`app.js`):** Replaced `basemaps.cartocdn.com` tile layer (which returned `API KEY REQUIRED`) with key-free Esri World Dark Gray Base + automatic OpenStreetMap fallback.
- **Fixed (`locales/{ar,en,ckb}.json`, `i18n.js`):** Added missing `atlas.search_placeholder` translation key across all three languages and embedded fallback dictionaries.
- **Fixed (`agent.js`, `app.js`, `index.html`):** Patched DOM XSS risk in `agent.js` (`directAnswer` HTML escaping), added `rel="noopener noreferrer"` to external links, added Content Security Policy meta tag, and standardized `MOD-01`–`MOD-12` numbering.
- **Fixed (`index.html`, `agent.js`):** Replaced "Zero-Hallucination / 0 هلوسة" wording with accurate "Evidence-Grounded Retrieval" terminology.
- **Added (`stats_engine.js`, `data/module_registry.json`, `tests/verify_platform.py`):** Centralized statistics & module health engine, structured 12-module registry, full audit documentation (`README.md`, `SECURITY_AUDIT.md`, `STATISTICAL_AUDIT.md`, `TEST_REPORT.md`), and automated verification suite.
