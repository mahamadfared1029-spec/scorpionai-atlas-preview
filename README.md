# SCORPION X v5.0 — Global Scorpion Venom Intelligence & Peptide Research Atlas

An open, evidence-tiered, reproducible scientific research platform for scorpion venom peptides, taxonomy, biogeography, and antimicrobial research — developed by **Mustafa Farid Yahya** (Department of Biology, College of Education, Salahaddin University–Erbil; supervised by **Dr. Trifa Farooq**).

## Verified Dataset Scope (`data/v5_manifest.json`)
- **1,232** curated mature scorpion venom peptides across **105** atlas species (**568** CD-HIT 70% clusters)
- **147** taxonomically documented scorpion species across **12** families (**90** mapped with coordinates; **57** intentionally null)
- **16** Iraq / Kurdistan / Zagros regional species (**161** linked peptides; **4** verified zero-peptide venomomics gaps)
- **32** curated quantitative experimental MIC assay rows (`downloads/antimicrobial_evidence.csv`)
- **23** registered 3D structures, **11** molecular target families, **20** lead candidates (`SI = Null` where `HC50` absent), **151** evaluated gap records
- **30** verified interactive modules (`MOD-01` through `MOD-30`)

## Quick Local Run & Automated Verification
```bash
python3 tests/verify_platform.py
python3 -m http.server 8000
```
Open `http://localhost:8000` in your browser.

## Audit & Governance Documentation
- `PROJECT_INVENTORY.md` · `EXISTING_MODULES_AUDIT.md` · `DATA_INTEGRITY_AUDIT.md` · `SCIENTIFIC_DATA_VALIDATION.md`
- `ARCHITECTURE_AUDIT.md` · `DEPENDENCY_AUDIT.md` · `API_DOCUMENTATION.md` · `LIMITATIONS.md`
- `V5_IMPLEMENTATION_ROADMAP.md` · `SECURITY_FINAL_REPORT.md` · `TEST_REPORT.md` · `DEPLOYMENT_REPORT.md`
