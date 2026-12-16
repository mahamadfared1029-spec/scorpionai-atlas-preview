# SCORPION X v5.0 — Shared Workstation Component Library

All 30 scientific modules share a unified set of workstation primitives defined in `workstation_v5.css` and `workstation_v5.js`:

1. **Top Application Bar (`.ws-topbar`, 52px fixed):** Sidebar collapse toggle, SCORPION X v5.0 identity badge, live workspace breadcrumb (`GROUP / MODULE`), `Ctrl+K` global search bar, SHA-256 dataset status pill, Truth Mode proxy toggle, and `AR/EN/CKB` language switcher.
2. **Collapsible 15-Group Sidebar (`.ws-sidebar`, 272px / 58px collapsed):** Expandable scientific domain groups (`OVERVIEW` through `SYSTEM SETTINGS`) with compact module code badges (`MOD-01`–`MOD-30`).
3. **Single-Workspace Viewport (`main > section.ws-view-active`):** Controlled internal scrolling with automatic `resize` dispatch for Leaflet (`MOD-08`) and Three.js (`MOD-03`, 3D Anatomy).
4. **3-Pane Master–Detail Workbench (`.ws-master-detail`):** Paginated 25-row master list (Left), selected peptide sequence & biophysics workspace (Center), and evidence/PMID/UniProt provenance + limitations (Right).
5. **High-Density Data Tables (`.sx2-table`, `.ws-kv-table`):** Monospaced numeric/ID columns, sticky headers, zero decorative card wrapping.
6. **Semantic Status Badges (`.ws-tag`, `.sx2-pill`):** Strict visual separation between `VERIFIED MIC`, `DATABASE ANNOTATED`, `UNVALIDATED_HYPOTHESIS`, and `GAP`.
