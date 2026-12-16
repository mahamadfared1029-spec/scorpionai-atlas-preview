# SCORPION X v5.0 — Implementation Roadmap & Architecture Matrix

- **Release:** v5.0.0 (2026-12-16)
- **Active Verified Modules:** 30 (`MOD-01` through `MOD-30`)
- **Core Principle:** Preserve all working V1–V4 functionality; zero fabricated biological/experimental data; strict evidence-tier separation.

## Implemented v5.0 Expansion Modules (`MOD-26`–`MOD-30`)
| Module ID | Title | Primary Data Sources | Status |
|---|---|---|---|
| **MOD-26** | Evidence Conflict & Negative/Untested Results Audit Engine | `downloads/antimicrobial_evidence.csv`, `data/atlas.json` | VERIFIED |
| **MOD-27** | Live Dataset Quality Guardian | `data/atlas.json`, `data/species_taxonomy_registry.json`, `data/candidate_evidence_readiness.json` | VERIFIED |
| **MOD-28** | Scientific AI Council & Evidence Auditor (`SYSTEM B`) | `data/atlas.json`, `data/species_taxonomy_registry.json`, `data/structure_registry.json`, `downloads/antimicrobial_evidence.csv`, `data/research_gaps.json` | VERIFIED |
| **MOD-29** | Hypothesis Validation Matrix & Reproducibility Audit Engine | `data/atlas.json`, `data/v5_manifest.json` | VERIFIED |
| **MOD-30** | Scientific Publication Studio (ZJPAS / Manuscript Generator) | `data/atlas.json`, `data/iraq_kurdistan_scorpions.json`, `downloads/antimicrobial_evidence.csv`, `data/v5_manifest.json` | VERIFIED |

## Critical Structural Repair Completed in v5.0
- Restored all missing `<section>` and interactive DOM containers for `MOD-13` through `MOD-25` in `index.html` and added automated DOM + navigation anchor integrity testing to `tests/verify_platform.py`.

## Explicitly Deferred Capabilities (Honest Governance)
- **Single-Cell Venom Gland Atlas, GROMACS/OpenMM Molecular Dynamics, Live Clinical Epidemiology Feeds:** Marked `PENDING_EXTERNAL_DATA` until peer-reviewed open datasets are ingested.
- **Multi-User Auth, Server-Side RBAC, PostgreSQL/Neo4j Sync:** Marked `PENDING_BACKEND_INFRA` (current architecture is a zero-cost static scientific web application deployable on GitHub Pages / Vercel).
