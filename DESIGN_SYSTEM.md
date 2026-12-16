# SCORPION X v5.0 — Scientific Workstation Design System

## 1. Design Philosophy
SCORPION X v5.0 replaces marketing/social-feed vertical stacking with a precision desktop scientific workstation shell (`workstation_v5.css` + `workstation_v5.js`). Every surface, hairline border, and typographic token prioritizes high-density research clarity over visual noise.

## 2. Color Tokens
| Token | Value | Purpose |
|---|---|---|
| `--ws-bg` | `#080c12` | Deep charcoal / scientific navy outer canvas |
| `--ws-surface-1` | `#0d131d` | Primary workstation panels, sidebar, top bar |
| `--ws-surface-2` | `#121a27` | Pane headers, table headers, interactive controls |
| `--ws-surface-3` | `#182233` | Elevated nested controls |
| `--ws-border` | `rgba(148,163,184,0.14)` | 1px structural hairline dividers (no neon glow) |
| `--ws-accent` | `#22d3ee` | Controlled electric cyan primary active indicator |
| `--ws-violet` | `#a78bfa` | Restrained scientific violet secondary accent |
| `--ws-ok` | `#22c55e` | Verified experimental evidence / PASS status |
| `--ws-warn` | `#f59e0b` | Uncertainty, unvalidated hypotheses, missing HC50 |
| `--ws-err` | `#ef4444` | Critical errors / blocked unsupported claims |

## 3. Typography & Hierarchy
- **UI Sans:** IBM Plex Sans Arabic / Inter / System UI
- **Scientific Monospace (`--ws-font-mono`, `tabular-nums`):** Peptide sequences, `atlas_id`, `PMID`, `DOI`, `UniProt`, SHA-256 hashes, MIC/m/z measurements.
