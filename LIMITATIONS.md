# SCORPION X v5.0 — Known Limitations & Unimplemented External Integrations

1. **Static Hosting Boundary (GitHub Pages):** Cannot enforce server-side authentication, role-based authorization, persistent multi-user annotations, or scheduled background jobs.
2. **Wet-Lab Safety Gaps (`HC50` / Selectivity Index):** Most antimicrobial peptides in `atlas.json` lack standardized human erythrocyte hemolysis (`HC50`) curves; Selectivity Index (`SI`) is intentionally preserved as `Null` rather than estimated.
3. **Pending External Datasets (`PENDING_EXTERNAL_DATA`):** Single-cell venom gland scRNA-seq (NCBI GEO), raw experimental LC-MS/MS `mzML` archives (PRIDE/MassIVE), clinical antivenom/sting epidemiology registries (WHO/MoH), all-atom MD trajectories, and CMIP6 climate rasters are NOT fabricated and await authorized external data ingestion.
4. **Computational vs Experimental:** All `PU-Learning` probabilities, biophysical descriptors, theoretical ESI `m/z`, CID/HCD `b/y` fragments, Chou–Fasman propensities, and Discovery Radar hypotheses are **computational estimates** and require wet-lab validation.
