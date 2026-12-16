# SCORPION X 5.0 — Authoritative Module Registry Reconciliation

- **Reconciliation Date:** 2026-12-16
- **Authoritative Registry File:** `data/module_registry.json` (`schema_version: 5.0.0`)
- **Total Verified Active Modules:** **30** (`MOD-01` through `MOD-30`)

## Why Authoritative IDs Are Sequential (`MOD-01`–`MOD-30`) Rather Than `MOD-71`–`MOD-90`
Earlier expansion prompts proposed numbering ranges (`MOD-29`–`MOD-48`, `MOD-49`–`MOD-70`, `MOD-71`–`MOD-90`) assuming separate empty shells for each concept. Per the non-negotiable engineering rule against duplicate modules, empty shells, and arbitrary renumbering, SCORPION X consolidated genuinely implementable capabilities sequentially into **30 non-duplicate, working, data-backed modules (`MOD-01`–`MOD-30`)**. Proposed capabilities requiring unacquired external datasets (e.g., single-cell venom gland atlases, GROMACS/OpenMM MD trajectories, live clinical epidemiology feeds) or server infrastructure (RBAC/PostgreSQL) are **not** falsely registered as implemented modules; they are explicitly tracked as `PENDING_EXTERNAL_DATA` or `PENDING_BACKEND_INFRA`.

## Complete Authoritative Module Reconciliation Matrix
| Actual ID | Module Name | Version Association | Status | Validation | Notes / Limitations |
|---|---|---|---|---|---|
| `MOD-01` | Scientific Truth Mode & Epistemic Governance | v1.0–v1.5.1 (Core Platform) | `READY` | `VERIFIED` | Client-side toggle separating experimental MIC records from untested background sequences. |
| `MOD-02` | Evidence-Based Venom Knowledge Graph | v1.0–v1.5.1 (Core Platform) | `READY` | `VERIFIED` | Covers 105 unique species present in atlas.json (subset of the 147-species global registry in MOD-08). |
| `MOD-03` | VenomLab 3D Molecular Visualization | v1.0–v1.5.1 (Core Platform) | `READY` | `VERIFIED` | Requires WebGL for 3D rendering; gracefully degrades to sequence/metadata/PDB download mode if WebGL is unavailable. |
| `MOD-04` | Evidence-Grounded Scientific Research Assistant | v1.0–v1.5.1 (Core Platform) | `READY` | `VERIFIED` | Deterministic local retrieval over curated atlas records; not a generative clinical decision system. |
| `MOD-05` | Molecular Target Explorer | v1.0–v1.5.1 (Core Platform) | `READY` | `VERIFIED` | Covers 11 curated molecular target families/channels. |
| `MOD-06` | Research Gap Analyzer | v1.0–v1.5.1 (Core Platform) | `READY` | `VERIFIED` | 151 evaluated records = 146 actionable gaps + 5 non-gap records across 24 covered peptides. |
| `MOD-07` | Evidence-Based Lead Prioritization | v1.0–v1.5.1 (Core Platform) | `READY` | `VERIFIED` | Selectivity Index (SI) intentionally left Null where HC50 hemolysis curves are absent. |
| `MOD-08` | Biogeography & Species Distribution Explorer | v1.0–v1.5.1 (Core Platform) | `READY` | `VERIFIED` | 147 registry species (90 with mapped coordinates, 57 null/broad/disputed); uses key-free Esri Dark Gray Base with OSM fallback. |
| `MOD-09` | Venom-to-Medicine Translation Explorer | v1.0–v1.5.1 (Core Platform) | `READY` | `VERIFIED` | Tracks 20 lead candidates across 8 translational stages (0 clinical trials, 0 approved drugs). |
| `MOD-10` | Explainable AI (Balanced PU Learning) | v1.0–v1.5.1 (Core Platform) | `READY` | `VERIFIED` | Computational predictions (ROC-AUC 0.7420, 95% CI 0.619-0.862) are hypotheses, not experimental validation. |
| `MOD-11` | 3D Molecular Docking Digital Twin | v1.0–v1.5.1 (Core Platform) | `READY` | `VERIFIED` | Educational and case-study visualization of docking poses; not a substitute for wet-lab structural validation. |
| `MOD-12` | Methods, Evidence & Reproducibility Center | v1.0–v1.5.1 (Core Platform) | `READY` | `VERIFIED` | Static archive; external database updates require re-running curation scripts. |
| `MOD-13` | Peptide Sequence Intelligence & Biophysics Engine | v2.0 (Atlas Expansion) | `READY` | `VERIFIED` | Computes MW, pI, net charge (pH 7.4/5.5), GRAVY, Eisenberg hydrophobic moment, Boman/aliphatic indices, cysteine scaffold classification, and 3-mer Jaccard similarity; computational estimates do not replace wet-lab MIC/HC50 assays. |
| `MOD-14` | Venom Composition Analytics & Iraq/Kurdistan Fauna Spotlight | v2.0 (Atlas Expansion) | `READY` | `VERIFIED` | Profiles 16 Iraqi/Kurdistan/Middle East species (161 linked atlas peptides + 4 documented venomomics gaps). Sequence counts reflect database representation rather than quantitative venom proteomic abundance. |
| `MOD-15` | Reproducible Research Workbench & Report Generator | v2.0 (Atlas Expansion) | `READY` | `VERIFIED` | Exports filtered cohorts as Markdown reports, CSV, FASTA, and JSON provenance bundles with real PubMed citations. |
| `MOD-16` | Unified Scientific Discovery Center | v3.0 (Discovery Ecosystem) | `READY` | `VERIFIED` | Connects all curated local entities across 10 links and explicitly flags missing links (NO_3D_STRUCTURE, NO_QUANTITATIVE_MIC, HC50_REQUIRED). |
| `MOD-17` | Peptide Chemical Modification Atlas & Theoretical LC-MS/MS m/z Explorer | v3.0 (Discovery Ecosystem) | `READY` | `VERIFIED` | Theoretical monoisotopic/average ESI m/z calculations and mass-window lookup; raw experimental mzML spectra pending external PRIDE/MassIVE ingestion. |
| `MOD-18` | Global Peptide Comparison & Alignment Laboratory | v3.0 (Discovery Ecosystem) | `READY` | `VERIFIED` | In-browser Needleman-Wunsch global pairwise alignment with physicochemical delta table. |
| `MOD-19` | Scientific Discovery Radar & Uncertainty Engine | v3.0 (Discovery Ecosystem) | `READY` | `VERIFIED` | Transparent dataset coverage calibration and automated untested NDBP hypothesis radar (explicitly labeled as computational hypotheses, not discoveries). |
| `MOD-20` | Open Scientific API, SHA-256 Versioning & External Omics Readiness Hub | v3.0 (Discovery Ecosystem) | `READY` | `VERIFIED` | Static JSON/CSV/FASTA endpoints with SHA-256 checksums and explicit PENDING_EXTERNAL_DATA registry for uningested scRNA-seq, mzML, clinical antivenom, and MD datasets. |
| `MOD-21` | Peptide Fragmentation Intelligence (CID/HCD b/y MS/MS Ions) | v4.0 (Master Ecosystem) | `READY` | `VERIFIED` | Monoisotopic theoretical b/y singly and doubly charged fragment ladders with C-terminal amidation shift; raw mzML experimental spectra pending PRIDE/MassIVE ingestion. |
| `MOD-22` | Protein Folding, CSαβ Motif & SVG Helical Wheel Studio | v4.0 (Master Ecosystem) | `READY` | `VERIFIED` | Chou-Fasman propensities, canonical CSαβ cysteine motif scanner, trypsin/chymotrypsin cleavage detector, and 100-degree Schiffer-Edmundson SVG helical wheel. |
| `MOD-23` | Universal Research Graph & Multi-Format Export (JSON-LD / GraphML) | v4.0 (Master Ecosystem) | `READY` | `VERIFIED` | Dynamic layered SVG subgraph linking Family -> Species -> Peptides -> PubMed with Cytoscape-ready GraphML and Schema.org JSON-LD exports. |
| `MOD-24` | Active Learning Experiment Prioritizer & Literature Surveillance Hub | v4.0 (Master Ecosystem) | `READY` | `VERIFIED` | Uncertainty sampling over PU-learning probabilities + pre-registered wet-lab assay JSON template + live PubMed/Europe PMC/OpenAlex/Crossref query builder (human review mandatory). |
| `MOD-25` | Global Scientific Data Exchange (Darwin Core / BioSchemas) & v4.0 Matrix | v4.0 (Master Ecosystem) | `READY` | `VERIFIED` | GBIF-compatible Darwin Core TSV export and transparent v4.0 verified implementation matrix. |
| `MOD-26` | Evidence Conflict & Negative/Untested Results Audit Engine | v5.0 (Scientific Discovery Ecosystem) | `READY` | `VERIFIED` | Displays multi-pathogen MIC variance, censored inactive thresholds (>150 uM), missing HC50/SI, and untested atlas background without fabricating consensus winners. |
| `MOD-27` | Live Dataset Quality Guardian | v5.0 (Scientific Discovery Ecosystem) | `READY` | `VERIFIED` | Runs live client-side checks for duplicate IDs/sequences, ambiguous residues, species taxonomy cross-links, PMID/UniProt provenance, and exports JSON audit reports. |
| `MOD-28` | Scientific AI Council & Evidence Auditor (SYSTEM B) | v5.0 (Scientific Discovery Ecosystem) | `READY` | `VERIFIED` | Deterministic 5-agent audit trace over verified local JSON/CSV datasets with automatic blocking of unsupported clinical, MIC, HC50, or structural claims. |
| `MOD-29` | Hypothesis Validation Matrix & Reproducibility Audit Engine | v5.0 (Scientific Discovery Ecosystem) | `READY` | `VERIFIED` | Explicitly marks computationally prioritized short cationic NDBPs as UNVALIDATED_HYPOTHESIS and exposes live SHA-256 dataset checksums. |
| `MOD-30` | Scientific Publication Studio (ZJPAS / Manuscript Generator) | v5.0 (Scientific Discovery Ecosystem) | `READY` | `VERIFIED` | Generates reproducible Markdown manuscript drafts populated strictly with real computed counts, SHA-256 checksums, and dataset-extracted PMIDs/DOIs. |

## Deferred V5 Proposed Capabilities (Not Claimed as Implemented)
| Proposed Concept | Governance Status | Reason |
|---|---|---|
| Venom Gland Single-Cell / Spatial Transcriptomics Atlas | `PENDING_EXTERNAL_DATA` | Requires ingested peer-reviewed scRNA-seq matrix |
| Full-Atom Molecular Dynamics Trajectory Studio (GROMACS/OpenMM) | `PENDING_EXTERNAL_DATA` | Requires computed `.xtc`/`.dcd` trajectory datasets |
| Real-Time Clinical Sting Epidemiology & Antivenom Registry | `PENDING_EXTERNAL_DATA` | Requires authorized public health / clinical feeds |
| Multi-Tenant Auth, Server-Side RBAC & Cloud Sync | `PENDING_BACKEND_INFRA` | Static GitHub Pages / Vercel architecture by design |
