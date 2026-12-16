# SCORPION X v1.5.1 — Statistical Consistency & Traceability Audit

Every displayed platform count is traceable to its authoritative file and computed dynamically at runtime by `stats_engine.js` (`window.ScorpionStats`).

| Metric | Verified Value | Authoritative Source | Audit Explanation |
|---|---:|---|---|
| Total Mature Peptides | 1,232 | `data/atlas.json` | Exact row count of curated peptide records |
| Atlas Unique Species | 105 | `data/atlas.json` (`species`) | Unique non-empty species represented in `atlas.json` (used in `MOD-02` Knowledge Graph) |
| Global Taxonomy Registry Species | 147 | `data/species_taxonomy_registry.json` | Full biogeographic registry (105 atlas species + 42 additional documented scorpion species across 12 families) |
| Geographic Registry Mapped Coordinates | 90 | `data/geographic_summary_metrics.json` | 36 exact GPS + 54 regional occurrences (57 null/broad/disputed) |
| Evaluated Research Gap Records | 151 | `data/research_gaps.json` | Comprises **146 actionable gaps** + **5 non-gap records** (`data/gap_summary_metrics.json`) |
| Registered 3D Structures | 23 | `data/structure_registry.json` | Experimental PDB (Class A), AlphaFold (Class B), Illustrative (Class C) |
| Molecular Targets | 11 | `data/target_registry.json` | Curated ion channels and biological targets |
| Prioritized Lead Candidates | 20 | `data/candidate_evidence_readiness.json` | Ranked lead candidates (`SI` intentionally `Null` where `HC50` is absent) |
| Active Research Modules | 12 | `data/module_registry.json` | Standardized `MOD-01` through `MOD-12` |
