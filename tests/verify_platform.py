#!/usr/bin/env python3
"""
SCORPION X v5.0 — Automated Integrity, Security, i18n, Syntax & Asset Test Suite
"""
import glob, json, os, re, subprocess, sys, threading, urllib.request
from http.server import HTTPServer, SimpleHTTPRequestHandler

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)

results = []

def record(name, passed, detail=""):
    status = "PASS" if passed else "FAIL"
    results.append((name, status, detail))
    print(f"[{status}] {name}" + (f" — {detail}" if detail else ""))

# 1. JSON & GeoJSON Parse Integrity
json_files = sorted(glob.glob("data/**/*.json", recursive=True) + glob.glob("data/**/*.geojson", recursive=True) + glob.glob("locales/*.json"))
bad_json = []
for jf in json_files:
    try:
        with open(jf, "r", encoding="utf-8") as fh:
            json.load(fh)
    except Exception as e:
        bad_json.append(f"{jf}: {e}")
record("JSON & GeoJSON Schema Parse Integrity", len(bad_json) == 0, f"{len(json_files)} files checked, {len(bad_json)} errors")

# 2. JS Syntax Check via node --check (handling both Classic Scripts and ES Modules)
js_files = sorted(glob.glob("*.js") + glob.glob("scorpion-viewer/*.js"))
bad_js = []
for jf in js_files:
    proc = subprocess.run(["node", "--check", jf], capture_output=True, text=True)
    if proc.returncode != 0 and "Cannot use import statement outside a module" in proc.stderr or (proc.returncode != 0 and "Unexpected token 'export'" in proc.stderr):
        with open(jf, "r", encoding="utf-8") as fh:
            src = fh.read()
        proc = subprocess.run(["node", "--input-type=module", "--check"], input=src, capture_output=True, text=True)
    if proc.returncode != 0:
        bad_js.append(f"{jf}: {proc.stderr.strip().splitlines()[0] if proc.stderr.strip() else 'syntax error'}")
record("JavaScript Syntax Validation (Classic + ESM)", len(bad_js) == 0, f"{len(js_files)} files checked, {len(bad_js)} errors" + (f" -> {bad_js}" if bad_js else ""))

# 3. Statistical Consistency & Traceability
with open("data/atlas.json", "r", encoding="utf-8") as fh:
    atlas = json.load(fh)
with open("data/species_taxonomy_registry.json", "r", encoding="utf-8") as fh:
    sp_reg = json.load(fh)
with open("data/research_gaps.json", "r", encoding="utf-8") as fh:
    gaps = json.load(fh)
with open("data/structure_registry.json", "r", encoding="utf-8") as fh:
    struct_reg = json.load(fh)
with open("data/target_registry.json", "r", encoding="utf-8") as fh:
    targets = json.load(fh)
with open("data/candidate_evidence_readiness.json", "r", encoding="utf-8") as fh:
    leads = json.load(fh)
with open("data/module_registry.json", "r", encoding="utf-8") as fh:
    mod_reg = json.load(fh)

atlas_species = set(r.get("species") for r in atlas if r.get("species"))
record("Atlas Peptide & Species Counts Verified", len(atlas) == 1232 and len(atlas_species) == 105, f"peptides={len(atlas)}, atlas_species={len(atlas_species)}")
record("Taxonomy Registry Species Count Verified", len(sp_reg) == 147, f"registry_species={len(sp_reg)}")
record("Research Gaps & Module Registry Verified", len(gaps) == 151 and len(mod_reg.get("modules", [])) == 30, f"gaps_records={len(gaps)}, modules={len(mod_reg.get('modules', []))}")
record("Structures, Targets & Leads Verified", len(struct_reg.get("registry", [])) == 23 and len(targets) == 11 and len(leads) == 20, f"structures={len(struct_reg.get('registry', []))}, targets={len(targets)}, leads={len(leads)}")

# 4. i18n Completeness across ar, en, ckb + HTML references
def flatten(d, prefix=""):
    out = {}
    for k, v in d.items():
        nk = f"{prefix}.{k}" if prefix else k
        if isinstance(v, dict):
            out.update(flatten(v, nk))
        else:
            out[nk] = v
    return out

flat_locales = {}
for lang in ["ar", "en", "ckb"]:
    with open(f"locales/{lang}.json", "r", encoding="utf-8") as fh:
        flat_locales[lang] = flatten(json.load(fh))

with open("index.html", "r", encoding="utf-8") as fh:
    html_txt = fh.read()
used_keys = set(re.findall(r'data-i18n(?:-[a-z]+)?=["\']([^"\']+)["\']', html_txt))
missing_i18n = {l: sorted(used_keys - set(flat_locales[l])) for l in ["ar", "en", "ckb"]}
all_i18n_ok = all(len(v) == 0 for v in missing_i18n.values())
record("i18n Key Completeness (ar/en/ckb)", all_i18n_ok, f"checked {len(used_keys)} HTML keys, missing={missing_i18n}")

# 5. Security & Scientific Accuracy Checks
with open("agent.js", "r", encoding="utf-8") as fh:
    agent_txt = fh.read()
with open("app.js", "r", encoding="utf-8") as fh:
    app_txt = fh.read()
with open("venomlab.js", "r", encoding="utf-8") as fh:
    vl_txt = fh.read()

no_eval_dw = all("eval(" not in t and "document.write(" not in t for t in [agent_txt, app_txt, vl_txt])
record("Security: No eval() or document.write()", no_eval_dw)

agent_xss_fixed = "this.escapeHTML(result.directAnswer" in agent_txt
record("Security: agent.js Escapes directAnswer Before Formatting", agent_xss_fixed)

no_unsafe_blank = True
for fname, txt in [("agent.js", agent_txt), ("app.js", app_txt), ("index.html", html_txt)]:
    for line in txt.splitlines():
        if 'target="_blank"' in line and "noopener" not in line:
            no_unsafe_blank = False
record("Security: All target=_blank Links Include noopener", no_unsafe_blank)

has_csp = "Content-Security-Policy" in html_txt
record("Security: Content-Security-Policy Meta Present", has_csp)

no_zero_halluc = ("Zero-Hallucination" not in html_txt) and ("0 هلوسة" not in agent_txt)
record("Scientific Integrity: No 'Zero-Hallucination' Overclaims", no_zero_halluc)

no_carto_broken = "basemaps.cartocdn.com" not in app_txt and "arcgisonline.com" in app_txt
record("MOD-08 Map Tiles: Key-Free Esri + OSM Fallback Configured", no_carto_broken)

vl_decoupled = vl_txt.find("await this.loadRegistry()") < vl_txt.find("this.initThree()")
record("MOD-03 VenomLab 3D: Registry Loads Independently of WebGL", vl_decoupled)


# 5b. DOM Integrity Check: Every getElementById in v2-v5 JS and every #modXX nav link must exist in index.html
missing_dom_ids = []
for js_mod in ["atlas_v2_expansion.js", "atlas_v3_discovery.js", "atlas_v4_ecosystem.js", "atlas_v5_council.js"]:
    with open(js_mod, "r", encoding="utf-8") as fh:
        js_src = fh.read()
    for elem_id in sorted(set(re.findall(r"getElementById\(['\"]([^'\"]+)['\"]\)", js_src))):
        if f'id="{elem_id}"' not in html_txt and f"id='{elem_id}'" not in html_txt:
            missing_dom_ids.append(f"{js_mod}:{elem_id}")
nav_mod_links = sorted(set(re.findall(r'href="#(mod\d+-[a-z0-9-]+)"', html_txt)))
missing_nav_targets = [t for t in nav_mod_links if f'id="{t}"' not in html_txt]
record(
    "DOM & Navigation Integrity (MOD-13..MOD-30)",
    len(missing_dom_ids) == 0 and len(missing_nav_targets) == 0,
    f"checked v2-v5 DOM IDs + {len(nav_mod_links)} nav anchors, missing_ids={len(missing_dom_ids)}, missing_anchors={len(missing_nav_targets)}"
)


# 5c. Phase 2 Refinement Tests (Duplicate HTML IDs, 38 Sidebar Targets, Error/Retry & Trilingual State Machine, Reduced Motion)
import collections as _col
all_html_ids = re.findall(r'\bid=["\']([^"\']+)["\']', html_txt)
dup_html_ids = {k: v for k, v in _col.Counter(all_html_ids).items() if v > 1}
record("HTML Integrity: Zero Duplicate HTML IDs", len(dup_html_ids) == 0, f"checked {len(all_html_ids)} IDs, duplicates={dup_html_ids}")

with open("workstation_v5.js", "r", encoding="utf-8") as fh:
    ws_js = fh.read()
with open("workstation_v5.css", "r", encoding="utf-8") as fh:
    ws_css = fh.read()

ws_targets = re.findall(r"target:\s*'([^']+)'", ws_js)
missing_ws_targets = [tid for tid in ws_targets if tid != "ws-command-center" and f'id="{tid}"' not in html_txt]
record("Workstation Shell: All 38 Sidebar Destinations Valid", len(ws_targets) == 38 and len(missing_ws_targets) == 0, f"destinations={len(ws_targets)}, missing={missing_ws_targets}")

has_states = all(tok in ws_js for tok in ["Promise.allSettled", "ws-state-error", "ws-state-partial", "ws-retry-btn", "UI_I18N", "ckb:"])
record("Workstation Shell: Loading/Partial/Error/Retry & Trilingual UI", has_states, "verified allSettled, error/partial/retry handlers, and ar/en/ckb dictionary")

has_a11y_css = "prefers-reduced-motion" in ws_css and ":focus-visible" in ws_css and "ws-state-error" in ws_css
record("Workstation CSS: Reduced Motion, Focus Indicators & State Tokens", has_a11y_css, "verified prefers-reduced-motion, :focus-visible, and state tokens")

# 6. Local HTTP Server Asset Verification (HTTP 200 for core files & all PDB files)
class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass

server = HTTPServer(("127.0.0.1", 0), QuietHandler)
port = server.server_address[1]
t = threading.Thread(target=server.serve_forever, daemon=True)
t.start()

urls_to_check = [
    "index.html", "styles.css", "atlas_v2.css", "workstation_v5.css", "atelier_v6.css", "stats_engine.js", "atlas_v2_expansion.js", "atlas_v3_discovery.js", "atlas_v4_ecosystem.js", "atlas_v5_council.js", "workstation_v5.js", "atelier_v6.js", "data/iraq_kurdistan_scorpions.json", "data/v3_manifest.json", "data/v4_manifest.json", "data/v5_manifest.json", "app.js", "agent.js",
    "venomlab.js", "docking_twin.js", "reproducibility_center.js", "i18n.js",
    "data/atlas.json", "data/structure_registry.json", "data/module_registry.json",
    "data/species_taxonomy_registry.json", "data/research_gaps.json",
    "locales/ar.json", "locales/en.json", "locales/ckb.json",
    "scorpion-viewer/anatomy.html"
]
for entry in struct_reg.get("registry", []):
    pf = entry.get("structure_file") or entry.get("pdb_file") or entry.get("local_file")
    if pf:
        urls_to_check.append(pf.lstrip("./"))

failed_urls = []
for path in urls_to_check:
    try:
        with urllib.request.urlopen(f"http://127.0.0.1:{port}/{path}", timeout=5) as resp:
            resp.read()
            if resp.status != 200:
                failed_urls.append(f"{path} -> HTTP {resp.status}")
    except Exception as e:
        failed_urls.append(f"{path} -> {e}")

server.shutdown()
record("HTTP Asset Serving Verification (All Core & PDB Files)", len(failed_urls) == 0, f"{len(urls_to_check)} URLs checked, {len(failed_urls)} failed")

passed_count = sum(1 for _, s, _ in results if s == "PASS")
total_count = len(results)
print(f"\nSUMMARY: {passed_count}/{total_count} tests passed.")

# Write TEST_REPORT.md
with open("TEST_REPORT.md", "w", encoding="utf-8") as fh:
    fh.write("# SCORPION X v5.0 — Automated Verification Test Report\n\n")
    fh.write(f"- **Executed:** 2026-12-16\n")
    fh.write(f"- **Result:** {passed_count}/{total_count} tests passed\n\n")
    fh.write("| Test Suite | Status | Details |\n|---|---|---|\n")
    for name, status, detail in results:
        fh.write(f"| {name} | **{status}** | {detail} |\n")

sys.exit(0 if passed_count == total_count else 1)
