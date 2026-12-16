# SCORPION X v5.0 — Scientific Data Integrity & Validation Report

- **Audit Date:** 2026-12-16
- **Authoritative Peptide Dataset:** `data/atlas.json` (1232 records)
- **Authoritative Taxonomy Registry:** `data/species_taxonomy_registry.json` (147 species)

## Automated Integrity Checks
| Check | Result | Findings |
|---|---|---|
| Duplicate `atlas_id` | **PASS** | 0 duplicate IDs |
| Duplicate Exact Sequences | **INFO** | 0 identical sequences across distinct accessions/analogs |
| Non-Canonical / Ambiguous Residues | **INFO** | 40 sequences contain non-standard/ambiguous residue characters |
| Missing `primary_pmid` | **INFO** | 94 records lack a direct PMID (annotated via UniProt/secondary curation) |
| Missing `uniprot_accession` | **INFO** | 0 records lack a UniProt accession (e.g., engineered synthetic analogs) |
| Atlas Species Not in Taxonomy Registry | **INFO** | 6 unmatched species names |

## Evidence Tier Separation Guarantee
All records remain strictly separated into: (A) Verified Experimental Evidence (`32` MIC assays), (B) Computational Predictions/Calculations (`PU Learning`, biophysics, `m/z`, `b/y` fragments, Chou-Fasman), (C) Database Annotated (`1,232` UniProt/literature sequences), and (E) Unverified / Pending External Data.
