# SCORPION X v3.0 — Data Provenance & Zero-Fabrication Governance

- **Release:** v3.0.0 (2026-12-16)
- **Author:** Mustafa Farid Yahya (Supervised by Dr. Trifa Farooq, Salahaddin University–Erbil)

## Evidence Tiers Strictly Separated Across All 20 Modules
- **Tier A (Experimentally Verified):** 32 quantitative MIC assays across 10 parent peptides (`downloads/antimicrobial_evidence.csv`), experimental RCSB PDB structures (`Class A` in `data/structure_registry.json`), and exact GPS specimen occurrences (`36` species in `data/species_taxonomy_registry.json`).
- **Tier B (Computationally Predicted / Calculated):** Balanced PU-Learning model scores (`MOD-10`, ROC-AUC 0.7420), AlphaFold structures (`Class B`), biophysical descriptors (`MOD-13`), theoretical ESI `m/z` values (`MOD-17`), Needleman–Wunsch alignments (`MOD-18`), and Discovery Radar hypotheses (`MOD-19`).
- **Tier C (Database Annotated):** 1,232 mature scorpion venom peptide sequences and UniProt/PubMed/DOI metadata (`data/atlas.json`, 907 linked references).
- **Tier E (Unverified / Pending External Data):** Single-cell venom gland transcriptomics, experimental LC-MS/MS mzML spectral archives, clinical antivenom/sting epidemiology registries, and all-atom MD trajectories are explicitly marked `PENDING_EXTERNAL_DATA` in `data/v3_manifest.json` with zero fabricated records.
