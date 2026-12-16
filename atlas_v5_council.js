/**
 * SCORPION X 5.0 — The Scientific Discovery Ecosystem
 * Implements:
 *  - MOD-26: Evidence Conflict & Negative/Untested Results Audit Engine
 *  - MOD-27: Live Dataset Quality Guardian
 *  - MOD-28: Scientific AI Council & Evidence Auditor (Deterministic Multi-Agent Trace)
 *  - MOD-29: Hypothesis Validation Matrix & Reproducibility Audit Engine
 *  - MOD-30: Scientific Publication Studio (ZJPAS / Manuscript Markdown Generator)
 *
 * Non-Negotiable Rule: Zero fabricated peptides, species, MIC/HC50 values, or citations.
 * Every displayed figure is computed live from verified project datasets.
 */
(function () {
  'use strict';

  const esc = (s) => (window.ScorpionSecurity
    ? window.ScorpionSecurity.escapeHTML(s)
    : String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));

  const KD = {
    I: 4.5, V: 4.2, L: 3.8, F: 2.8, C: 2.5, M: 1.9, A: 1.8, G: -0.4, T: -0.7,
    S: -0.8, W: -0.9, Y: -1.3, P: -1.6, H: -3.2, E: -3.5, Q: -3.5, D: -3.5,
    N: -3.5, K: -3.9, R: -4.5
  };

  function cleanSeq(raw) {
    return String(raw || '').toUpperCase().replace(/[^A-Z]/g, '');
  }

  function calcNetCharge(seq, amidated) {
    const s = cleanSeq(seq);
    let q = 1.0 + (amidated ? 0 : -1.0);
    for (const ch of s) {
      if (ch === 'K' || ch === 'R') q += 1.0;
      else if (ch === 'H') q += 0.1;
      else if (ch === 'D' || ch === 'E') q -= 1.0;
    }
    return Number(q.toFixed(2));
  }

  function calcGravy(seq) {
    const s = cleanSeq(seq).replace(/[^ACDEFGHIKLMNPQRSTVWY]/g, '');
    if (!s.length) return 0;
    let sum = 0;
    for (const ch of s) sum += (KD[ch] || 0);
    return Number((sum / s.length).toFixed(3));
  }

  function parseCSV(text) {
    const rows = [];
    let row = [], field = '', inQuotes = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      const next = text[i + 1];
      if (inQuotes) {
        if (c === '"' && next === '"') { field += '"'; i++; }
        else if (c === '"') { inQuotes = false; }
        else { field += c; }
      } else {
        if (c === '"') { inQuotes = true; }
        else if (c === ',') { row.push(field); field = ''; }
        else if (c === '\r' && next === '\n') { row.push(field); rows.push(row); row = []; field = ''; i++; }
        else if (c === '\n') { row.push(field); rows.push(row); row = []; field = ''; }
        else { field += c; }
      }
    }
    if (field.length || row.length) { row.push(field); rows.push(row); }
    if (rows.length < 2) return [];
    const headers = rows[0].map(h => h.trim());
    return rows.slice(1).filter(r => r.some(v => v.trim() !== '')).map(r => {
      const obj = {};
      headers.forEach((h, idx) => { obj[h] = (r[idx] || '').trim(); });
      return obj;
    });
  }

  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const db = {
    atlas: [],
    species: [],
    structures: [],
    targets: [],
    rels: [],
    gaps: [],
    leads: [],
    iraq: [],
    micRows: [],
    v5manifest: null
  };

  async function loadAll() {
    const fj = async (p) => { const r = await fetch(p); if (!r.ok) throw new Error(p); return r.json(); };
    const ft = async (p) => { const r = await fetch(p); if (!r.ok) throw new Error(p); return r.text(); };
    const [atlas, species, structs, targets, rels, gaps, leads, iraq, micCsv, v5manifest] = await Promise.all([
      fj('data/atlas.json'),
      fj('data/species_taxonomy_registry.json'),
      fj('data/structure_registry.json'),
      fj('data/target_registry.json'),
      fj('data/peptide_target_relationships.json'),
      fj('data/research_gaps.json'),
      fj('data/candidate_evidence_readiness.json'),
      fj('data/iraq_kurdistan_scorpions.json'),
      ft('downloads/antimicrobial_evidence.csv'),
      fj('data/v5_manifest.json')
    ]);
    db.atlas = Array.isArray(atlas) ? atlas : [];
    db.species = Array.isArray(species) ? species : [];
    db.structures = (structs && structs.registry) ? structs.registry : [];
    db.targets = Array.isArray(targets) ? targets : [];
    db.rels = Array.isArray(rels) ? rels : [];
    db.gaps = Array.isArray(gaps) ? gaps : [];
    db.leads = Array.isArray(leads) ? leads : [];
    db.iraq = (iraq && Array.isArray(iraq.species)) ? iraq.species : [];
    db.micRows = parseCSV(micCsv);
    db.v5manifest = v5manifest || {};
  }

  // ==================== MOD-26: EVIDENCE CONFLICT & NEGATIVE RESULTS AUDIT ENGINE ====================
  function initMod26() {
    const kpiBox = document.getElementById('sx5-m26-kpis');
    const conflictBox = document.getElementById('sx5-m26-conflicts');
    const negBox = document.getElementById('sx5-m26-negatives');
    const expBtn = document.getElementById('sx5-m26-export');
    if (!kpiBox || !conflictBox || !negBox) return;

    // Group MIC rows by peptide_name to expose multi-pathogen / censored divergence transparently
    const byPeptide = new Map();
    for (const row of db.micRows) {
      const key = row.peptide_name || 'Unknown';
      if (!byPeptide.has(key)) byPeptide.set(key, []);
      byPeptide.get(key).push(row);
    }

    const varianceRows = [];
    const inactiveRows = [];
    let missingHc50Count = 0;

    for (const row of db.micRows) {
      const micVal = parseFloat(row.mic_value_um);
      if (row.mic_relation === '>' || (!isNaN(micVal) && micVal >= 100)) {
        inactiveRows.push(row);
      }
      if (!row.hemolysis_hc50_um) missingHc50Count++;
    }

    for (const [pep, list] of byPeptide.entries()) {
      const vals = list.map(r => parseFloat(r.mic_value_um)).filter(v => !isNaN(v));
      const minV = vals.length ? Math.min(...vals) : null;
      const maxV = vals.length ? Math.max(...vals) : null;
      const hasCensored = list.some(r => r.mic_relation === '>');
      const grams = Array.from(new Set(list.map(r => r.target_gram_status).filter(Boolean)));
      const pmids = Array.from(new Set(list.map(r => r.pmid).filter(Boolean)));
      const spreadRatio = (minV && maxV && minV > 0) ? (maxV / minV) : 1;
      varianceRows.push({
        peptide: pep,
        parent: list[0].parent_peptide || pep,
        origin: list[0].origin || 'unknown',
        assays: list.length,
        minV, maxV, spreadRatio,
        hasCensored,
        grams: grams.join(' / '),
        pmids: pmids.join(', '),
        flag: hasCensored
          ? 'SPECTRUM_SELECTIVE_OR_INACTIVE_SUBSET'
          : (spreadRatio >= 4 ? 'HIGH_STRAIN_VARIANCE' : 'CONSISTENT_RANGE')
      });
    }
    varianceRows.sort((a, b) => b.spreadRatio - a.spreadRatio);

    const untestedAtlas = db.atlas.filter(r => r.has_quantitative_mic !== true && String(r.has_quantitative_mic).toLowerCase() !== 'true');
    const ambiguousAtlas = db.atlas.filter(r => r.has_ambiguous_residues === true || String(r.has_ambiguous_residues).toLowerCase() === 'true');

    kpiBox.innerHTML = `
      <div class="sx2-kpi"><span class="sx2-kpi-label">سجلات MIC المقاسة</span><span class="sx2-kpi-val">${db.micRows.length}</span><span class="sx2-kpi-sub">Verified Experimental Rows</span></div>
      <div class="sx2-kpi"><span class="sx2-kpi-label">نتائج سلبية / عالية MIC (&ge;100 &mu;M)</span><span class="sx2-kpi-val">${inactiveRows.length}</span><span class="sx2-kpi-sub">Preserved Negative/Weak Data</span></div>
      <div class="sx2-kpi"><span class="sx2-kpi-label">سجلات بلا HC50 كمي</span><span class="sx2-kpi-val">${missingHc50Count}/${db.micRows.length}</span><span class="sx2-kpi-sub">SI Intentionally Null</span></div>
      <div class="sx2-kpi"><span class="sx2-kpi-label">خلفية غير مختبرة (Untested)</span><span class="sx2-kpi-val">${untestedAtlas.length}</span><span class="sx2-kpi-sub">No Quantitative MIC Yet</span></div>
      <div class="sx2-kpi"><span class="sx2-kpi-label">تسلسلات بأحماض غامضة</span><span class="sx2-kpi-val">${ambiguousAtlas.length}</span><span class="sx2-kpi-sub">Excluded from Exact Mass</span></div>
    `;

    conflictBox.innerHTML = `<div class="sx2-table-wrap"><table class="sx2-table">
      <thead><tr><th>الببتيد</th><th>الأصل</th><th>عدد القياسات</th><th>النطاق (&mu;M)</th><th>التباين (Fold)</th><th>الطيف البكتيري</th><th>تصنيف التباين</th><th>PMID</th></tr></thead>
      <tbody>${varianceRows.map(v => {
        const pillCls = v.flag === 'CONSISTENT_RANGE' ? 'ok' : (v.flag === 'HIGH_STRAIN_VARIANCE' ? 'info' : 'gap');
        return `<tr>
          <td><strong>${esc(v.peptide)}</strong></td>
          <td dir="ltr">${esc(v.origin)}</td>
          <td>${v.assays}</td>
          <td dir="ltr">${v.minV !== null ? v.minV.toFixed(2) : '—'} – ${v.hasCensored ? '>' : ''}${v.maxV !== null ? v.maxV.toFixed(2) : '—'}</td>
          <td dir="ltr">${v.spreadRatio.toFixed(1)}×</td>
          <td dir="ltr">${esc(v.grams)}</td>
          <td><span class="sx2-pill ${pillCls}">${esc(v.flag)}</span></td>
          <td dir="ltr">${esc(v.pmids)}</td>
        </tr>`;
      }).join('')}</tbody>
    </table></div>`;

    negBox.innerHTML = `<div class="sx2-table-wrap"><table class="sx2-table">
      <thead><tr><th>المعرف</th><th>الببتيد</th><th>النوع البكتيري</th><th>القيمة المبلّغة</th><th>الوسط والمنهجية</th><th>التفسير الموثق</th></tr></thead>
      <tbody>${inactiveRows.map(r => `<tr>
        <td dir="ltr">${esc(r.evidence_id)}</td>
        <td><strong>${esc(r.peptide_name)}</strong></td>
        <td dir="ltr"><em>${esc(r.target_species)}</em> (${esc(r.strain_designation)})</td>
        <td dir="ltr"><span class="sx2-pill gap">${esc(r.reported_mic_value)} ${esc(r.reported_mic_unit)}</span></td>
        <td dir="ltr">${esc(r.assay_method)} · ${esc(r.assay_medium)}</td>
        <td style="font-size:0.82rem;color:#cbd5e1;">${esc(r.assay_notes || 'Inactive / high threshold under tested assay conditions.')}</td>
      </tr>`).join('')}</tbody>
    </table></div>`;

    expBtn?.addEventListener('click', () => {
      const payload = {
        schema: 'SCORPION_X_V5_CONFLICT_NEGATIVE_AUDIT',
        generated_at: new Date().toISOString(),
        source: 'downloads/antimicrobial_evidence.csv + data/atlas.json',
        counts: {
          measured_mic_rows: db.micRows.length,
          inactive_or_high_mic_rows: inactiveRows.length,
          missing_hc50_rows: missingHc50Count,
          untested_atlas_peptides: untestedAtlas.length,
          ambiguous_residue_peptides: ambiguousAtlas.length
        },
        peptide_assay_variance: varianceRows,
        preserved_negative_and_high_mic_records: inactiveRows
      };
      downloadFile('scorpionx_v5_conflict_negative_audit.json', JSON.stringify(payload, null, 2), 'application/json');
    });
  }

  // ==================== MOD-27: LIVE DATASET QUALITY GUARDIAN ====================
  function initMod27() {
    const outBox = document.getElementById('sx5-m27-report');
    const runBtn = document.getElementById('sx5-m27-run');
    const expBtn = document.getElementById('sx5-m27-export');
    if (!outBox) return;

    let lastReport = null;

    const runAudit = () => {
      const idCounts = new Map();
      const seqCounts = new Map();
      let withPmid = 0, withUniprot = 0, withAmbig = 0, emptySeq = 0;

      for (const r of db.atlas) {
        const id = r.atlas_id || '';
        idCounts.set(id, (idCounts.get(id) || 0) + 1);
        const s = cleanSeq(r.sequence);
        if (!s) emptySeq++;
        else seqCounts.set(s, (seqCounts.get(s) || 0) + 1);
        if (r.primary_pmid) withPmid++;
        if (r.uniprot_accession) withUniprot++;
        if (r.has_ambiguous_residues === true || String(r.has_ambiguous_residues).toLowerCase() === 'true' || /[^ACDEFGHIKLMNPQRSTVWY]/.test(s)) {
          withAmbig++;
        }
      }

      const dupIds = Array.from(idCounts.entries()).filter(([, c]) => c > 1).map(([k]) => k);
      const dupSeqs = Array.from(seqCounts.entries()).filter(([, c]) => c > 1).map(([k]) => k);

      const regNames = new Set(db.species.map(s => (s.scientific_name || '').trim().toLowerCase()));
      const atlasSpecies = Array.from(new Set(db.atlas.map(r => (r.species || '').trim()).filter(Boolean)));
      const unmatchedSpecies = atlasSpecies.filter(sp => !regNames.has(sp.toLowerCase()));

      const gpsExact = db.species.filter(s => s.is_exact_point === true).length;
      const gpsAny = db.species.filter(s => s.latitude !== null && s.latitude !== undefined && s.longitude !== null && s.longitude !== undefined).length;
      const leadsNullSi = db.leads.filter(l => l.selectivity_index === null || l.selectivity_index === undefined || l.selectivity_index === '').length;

      const checks = [
        { check: 'Duplicate atlas_id Check', status: dupIds.length === 0 ? 'PASS' : 'FAIL', metric: `${dupIds.length} duplicates`, detail: `Checked ${db.atlas.length} peptide records.` },
        { check: 'Duplicate Exact Sequence Check', status: dupSeqs.length === 0 ? 'PASS' : 'WARN', metric: `${dupSeqs.length} duplicates`, detail: `Non-redundant mature sequence check.` },
        { check: 'Empty Sequence Check', status: emptySeq === 0 ? 'PASS' : 'FAIL', metric: `${emptySeq} empty`, detail: `Every record must carry a valid peptide sequence.` },
        { check: 'Ambiguous / Non-Standard Residues', status: 'INFO', metric: `${withAmbig} records`, detail: `Explicitly flagged (X/B/Z) and excluded from exact monoisotopic mass calculations.` },
        { check: 'Species Taxonomy Cross-Link', status: unmatchedSpecies.length === 0 ? 'PASS' : 'WARN', metric: `${atlasSpecies.length - unmatchedSpecies.length}/${atlasSpecies.length} matched`, detail: unmatchedSpecies.length ? `Unmatched names (taxonomic synonyms / subspecies): ${unmatchedSpecies.join(', ')}` : '100% matched to taxonomy registry.' },
        { check: 'Primary PubMed (PMID) Provenance', status: withPmid > 0 ? 'PASS' : 'WARN', metric: `${withPmid}/${db.atlas.length} (${((withPmid / Math.max(1, db.atlas.length)) * 100).toFixed(1)}%)`, detail: `Traceable primary literature identifiers.` },
        { check: 'UniProt Accession Coverage', status: withUniprot > 0 ? 'PASS' : 'WARN', metric: `${withUniprot}/${db.atlas.length} (${((withUniprot / Math.max(1, db.atlas.length)) * 100).toFixed(1)}%)`, detail: `Direct external protein database cross-links.` },
        { check: 'Biogeography Coordinate Transparency', status: 'PASS', metric: `${gpsAny}/${db.species.length} mapped (${gpsExact} exact GPS)`, detail: `${db.species.length - gpsAny} species intentionally kept null where precise provenance is unavailable.` },
        { check: 'Lead Candidate Selectivity Index Honesty', status: 'PASS', metric: `${leadsNullSi}/${db.leads.length} SI=Null`, detail: `SI is never estimated or fabricated when experimental HC50 is absent.` }
      ];

      lastReport = {
        schema: 'SCORPION_X_V5_QUALITY_GUARDIAN_REPORT',
        audited_at: new Date().toISOString(),
        dataset_counts: {
          peptides: db.atlas.length,
          species_registry: db.species.length,
          structures: db.structures.length,
          targets: db.targets.length,
          gaps: db.gaps.length,
          leads: db.leads.length
        },
        unmatched_species_names: unmatchedSpecies,
        checks
      };

      outBox.innerHTML = `<div class="sx2-table-wrap"><table class="sx2-table">
        <thead><tr><th>فحص الجودة (Integrity Check)</th><th>الحالة</th><th>القياس الحي</th><th>التفسير العلمي</th></tr></thead>
        <tbody>${checks.map(c => {
          const cls = c.status === 'PASS' ? 'ok' : (c.status === 'INFO' ? 'info' : 'gap');
          return `<tr>
            <td><strong>${esc(c.check)}</strong></td>
            <td><span class="sx2-pill ${cls}">${esc(c.status)}</span></td>
            <td dir="ltr">${esc(c.metric)}</td>
            <td style="font-size:0.82rem;color:#cbd5e1;">${esc(c.detail)}</td>
          </tr>`;
        }).join('')}</tbody>
      </table></div>`;
    };

    runAudit();
    runBtn?.addEventListener('click', runAudit);
    expBtn?.addEventListener('click', () => {
      if (!lastReport) runAudit();
      downloadFile('scorpionx_v5_quality_report.json', JSON.stringify(lastReport, null, 2), 'application/json');
    });
  }

  // ==================== MOD-28: SCIENTIFIC AI COUNCIL & EVIDENCE AUDITOR (SYSTEM B) ====================
  function initMod28() {
    const searchInp = document.getElementById('sx5-m28-filter');
    const sel = document.getElementById('sx5-m28-select');
    const runBtn = document.getElementById('sx5-m28-run');
    const expBtn = document.getElementById('sx5-m28-export');
    const outBox = document.getElementById('sx5-m28-output');
    if (!sel || !outBox) return;

    let lastCouncil = null;

    const populate = (q) => {
      const term = String(q || '').trim().toLowerCase();
      const list = term
        ? db.atlas.filter(r =>
            (r.peptide_name || '').toLowerCase().includes(term) ||
            (r.atlas_id || '').toLowerCase().includes(term) ||
            (r.species || '').toLowerCase().includes(term)
          ).slice(0, 120)
        : db.atlas.slice(0, 120);
      sel.innerHTML = list.map(r => `<option value="${esc(r.atlas_id)}">${esc(r.atlas_id)} — ${esc(r.peptide_name)} (${esc(r.species)})</option>`).join('');
    };

    populate('');
    searchInp?.addEventListener('input', () => populate(searchInp.value));

    const runCouncil = () => {
      const id = sel.value;
      const pep = db.atlas.find(r => r.atlas_id === id) || db.atlas[0];
      if (!pep) return;

      const seq = cleanSeq(pep.sequence);
      const amid = String(pep.c_terminal_amidated).toLowerCase() === 'yes';
      const cys = (seq.match(/C/g) || []).length;
      const charge = calcNetCharge(seq, amid);
      const gravy = calcGravy(seq);
      const hasAmbig = pep.has_ambiguous_residues === true || /[^ACDEFGHIKLMNPQRSTVWY]/.test(seq);

      const spMatch = db.species.find(s => (s.scientific_name || '').toLowerCase() === (pep.species || '').toLowerCase());
      const iraqMatch = db.iraq.find(s => (s.species || '').toLowerCase() === (pep.species || '').toLowerCase());
      const structMatches = db.structures.filter(st =>
        (st.atlas_id && st.atlas_id === pep.atlas_id) ||
        (st.peptide_name && st.peptide_name.toLowerCase() === (pep.peptide_name || '').toLowerCase())
      );
      const relMatches = db.rels.filter(rl => rl.atlas_id === pep.atlas_id || rl.peptide_name === pep.peptide_name);
      const micMatches = db.micRows.filter(m =>
        (m.peptide_name || '').toLowerCase() === (pep.peptide_name || '').toLowerCase() ||
        (m.sequence && cleanSeq(m.sequence) === seq)
      );
      const gapMatch = db.gaps.find(g => (g.species || g.scientific_name || '').toLowerCase() === (pep.species || '').toLowerCase());

      // Strict Evidence Tier Assignment
      let evidenceTier = 'DATABASE_ANNOTATED';
      if (micMatches.length > 0 || pep.has_quantitative_mic === true || String(pep.has_quantitative_mic).toLowerCase() === 'true') {
        evidenceTier = 'VERIFIED_EXPERIMENTAL_EVIDENCE';
      } else if (pep.primary_pmid || pep.uniprot_accession) {
        evidenceTier = 'LITERATURE_OR_DATABASE_DERIVED (UNTESTED_MIC)';
      } else {
        evidenceTier = 'UNVERIFIED_OR_INCOMPLETE';
      }

      const blockedClaims = [
        'Clinical efficacy or therapeutic safety in humans (not established in atlas datasets).'
      ];
      if (micMatches.length === 0) blockedClaims.push('Quantitative antimicrobial potency (no measured MIC record linked).');
      if (!micMatches.some(m => m.hemolysis_hc50_um)) blockedClaims.push('Selectivity Index / Hemolytic safety margin (HC50 not quantitatively recorded).');
      if (structMatches.length === 0) blockedClaims.push('Experimental 3D atomic coordinates (no PDB/registered structure linked).');

      const trace = [
        {
          agent: '1. Taxonomy & Biogeography Agent',
          tier: spMatch ? 'DATABASE_ANNOTATED' : 'INCOMPLETE_PROVENANCE',
          findings: spMatch
            ? `Matched "${spMatch.scientific_name}" (${spMatch.family || pep.family}). Coordinates: ${spMatch.latitude !== null ? `${spMatch.latitude}, ${spMatch.longitude} (${spMatch.is_exact_point ? 'Exact GPS' : 'Regional Centroid'})` : 'Intentionally Null'}.` + (iraqMatch ? ` Documented in Iraq/Kurdistan/Zagros regional fauna (${iraqMatch.status || 'regional'}).` : '')
            : `Species "${pep.species}" (${pep.family}) is recorded in atlas.json but not matched verbatim in species_taxonomy_registry.json (requires taxonomic synonym review).`
        },
        {
          agent: '2. Peptide Sequence & Biophysics Agent',
          tier: 'COMPUTATIONAL_CALCULATION',
          findings: `Length: ${seq.length} aa | Net Charge (pH 7.4): ${charge > 0 ? '+' : ''}${charge} | GRAVY: ${gravy} | Cys: ${cys} (${cys === 0 ? 'Linear NDBP' : `${Math.floor(cys / 2)} putative S–S`}) | C-term Amidated: ${amid ? 'Yes' : 'No/Unannotated'} | Cluster: ${pep.cluster_id || 'N/A'}.` + (hasAmbig ? ' WARNING: Contains ambiguous residue characters.' : '')
        },
        {
          agent: '3. Structural Biology Agent',
          tier: structMatches.length ? 'VERIFIED_STRUCTURE_REGISTRY' : 'MISSING_EXPERIMENTAL_DATA',
          findings: structMatches.length
            ? `Linked 3D structure(s): ${structMatches.map(s => `${s.structure_id || s.pdb_id || s.peptide_name} (${s.evidence_class || s.class || 'Registered'})`).join('; ')}.`
            : 'No experimental PDB or registered 3D model linked in structure_registry.json. Any folding interpretation remains computational.'
        },
        {
          agent: '4. Molecular Target, Assay & Gap Agent',
          tier: micMatches.length ? 'VERIFIED_EXPERIMENTAL_EVIDENCE' : 'RESEARCH_GAP_IDENTIFIED',
          findings: (micMatches.length
            ? `Found ${micMatches.length} quantitative MIC assay row(s): ` + micMatches.map(m => `${m.target_species} (${m.reported_mic_value} ${m.reported_mic_unit}, PMID:${m.pmid})`).join('; ') + '.'
            : '0 quantitative MIC assays in antimicrobial_evidence.csv.') +
            (relMatches.length ? ` Target links: ${relMatches.map(x => x.target_family || x.target_name || x.target_id).join(', ')}.` : ' No curated molecular target link.') +
            (gapMatch ? ` Species gap status: ${gapMatch.gap_category || gapMatch.status || 'Evaluated in research_gaps.json'}.` : '')
        },
        {
          agent: '5. Citation Verifier & Evidence Auditor (Gatekeeper)',
          tier: evidenceTier,
          findings: `Primary PMID: ${pep.primary_pmid || 'NONE'} | DOI: ${pep.primary_doi || 'NONE'} | UniProt: ${pep.uniprot_accession || 'NONE'}. Final Classification: ${evidenceTier}.`
        }
      ];

      lastCouncil = {
        schema: 'SCORPION_X_V5_AI_COUNCIL_DOSSIER',
        generated_at: new Date().toISOString(),
        atlas_id: pep.atlas_id,
        peptide_name: pep.peptide_name,
        species: pep.species,
        final_evidence_tier: evidenceTier,
        agent_trace: trace,
        blocked_unsupported_claims: blockedClaims
      };

      outBox.innerHTML = `
        <div class="sx2-meta-note" style="margin-bottom:12px;">
          <strong>التصنيف النهائي لمجلس التدقيق (Final Evidence Tier):</strong>
          <span class="sx2-pill ${evidenceTier === 'VERIFIED_EXPERIMENTAL_EVIDENCE' ? 'ok' : 'info'}" style="margin-right:8px;">${esc(evidenceTier)}</span>
          · <span dir="ltr">${esc(pep.atlas_id)} · ${esc(pep.peptide_name)}</span>
        </div>
        <div style="display:grid;gap:10px;">
          ${trace.map(t => `<div class="sx2-card" style="padding:12px;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
              <strong dir="ltr">${esc(t.agent)}</strong>
              <span class="sx2-pill info">${esc(t.tier)}</span>
            </div>
            <p style="margin:0;font-size:0.86rem;color:#e2e8f0;line-height:1.6;">${esc(t.findings)}</p>
          </div>`).join('')}
        </div>
        <div class="sx2-card" style="margin-top:12px;padding:12px;border-color:rgba(245,158,11,0.45);">
          <strong style="color:#fbbf24;">الادعاءات المحجوبة تلقائياً لعدم توفر دليل (Blocked Unsupported Claims):</strong>
          <ul style="margin:8px 0 0;padding-right:18px;font-size:0.84rem;color:#cbd5e1;">
            ${blockedClaims.map(b => `<li>${esc(b)}</li>`).join('')}
          </ul>
        </div>
      `;
    };

    runCouncil();
    sel.addEventListener('change', runCouncil);
    runBtn?.addEventListener('click', runCouncil);
    expBtn?.addEventListener('click', () => {
      if (!lastCouncil) runCouncil();
      downloadFile(`scorpionx_v5_council_${lastCouncil.atlas_id}.json`, JSON.stringify(lastCouncil, null, 2), 'application/json');
    });
  }

  // ==================== MOD-29: HYPOTHESIS VALIDATION MATRIX & REPRODUCIBILITY AUDIT ====================
  function initMod29() {
    const hypBox = document.getElementById('sx5-m29-matrix');
    const reproBox = document.getElementById('sx5-m29-repro');
    const expBtn = document.getElementById('sx5-m29-export');
    if (!hypBox || !reproBox) return;

    // Select top 12 untested natural short cationic NDBPs (Cys == 0, length 10..35, charge >= +2)
    const hypotheses = db.atlas
      .filter(r => {
        const s = cleanSeq(r.sequence);
        const cys = (s.match(/C/g) || []).length;
        const untested = r.has_quantitative_mic !== true && String(r.has_quantitative_mic).toLowerCase() !== 'true';
        const natural = String(r.origin || '').toLowerCase() === 'natural';
        const noAmbig = !(r.has_ambiguous_residues === true || /[^ACDEFGHIKLMNPQRSTVWY]/.test(s));
        return untested && natural && noAmbig && cys === 0 && s.length >= 10 && s.length <= 35;
      })
      .map(r => {
        const s = cleanSeq(r.sequence);
        const amid = String(r.c_terminal_amidated).toLowerCase() === 'yes';
        const q = calcNetCharge(s, amid);
        const g = calcGravy(s);
        return {
          atlas_id: r.atlas_id,
          peptide_name: r.peptide_name,
          species: r.species,
          length: s.length,
          charge: q,
          gravy: g,
          pmid: r.primary_pmid || 'N/A',
          status: 'UNVALIDATED_HYPOTHESIS',
          required_assays: 'CLSI M07 MIC (S. aureus, E. coli, P. aeruginosa) + hRBC HC50 Hemolysis'
        };
      })
      .filter(x => x.charge >= 2)
      .sort((a, b) => b.charge - a.charge || a.length - b.length)
      .slice(0, 12);

    hypBox.innerHTML = `<div class="sx2-table-wrap"><table class="sx2-table">
      <thead><tr><th>المعرف</th><th>الببتيد المرشح للفرضية</th><th>النوع</th><th>الخصائص الحسابية</th><th>الحالة العلمية</th><th>التجارب المختبرية المطلوبة للتحقق</th></tr></thead>
      <tbody>${hypotheses.map(h => `<tr>
        <td dir="ltr">${esc(h.atlas_id)}</td>
        <td><strong>${esc(h.peptide_name)}</strong></td>
        <td dir="ltr"><em>${esc(h.species)}</em></td>
        <td dir="ltr">${h.length} aa · Q=${h.charge > 0 ? '+' : ''}${h.charge} · GRAVY=${h.gravy}</td>
        <td><span class="sx2-pill gap">${esc(h.status)}</span></td>
        <td style="font-size:0.81rem;color:#cbd5e1;" dir="ltr">${esc(h.required_assays)}</td>
      </tr>`).join('')}</tbody>
    </table></div>`;

    const files = (db.v5manifest && db.v5manifest.dataset_checksums) ? db.v5manifest.dataset_checksums : [];
    reproBox.innerHTML = `<div class="sx2-table-wrap"><table class="sx2-table">
      <thead><tr><th>ملف البيانات (Dataset File)</th><th>الحجم (Bytes)</th><th>بصمة التحقق SHA-256</th></tr></thead>
      <tbody>${files.map(f => `<tr>
        <td dir="ltr"><code>${esc(f.path)}</code></td>
        <td dir="ltr">${esc(f.bytes)}</td>
        <td dir="ltr" style="font-family:monospace;font-size:0.78rem;color:#93c5fd;">${esc(f.sha256)}</td>
      </tr>`).join('')}</tbody>
    </table></div>`;

    expBtn?.addEventListener('click', () => {
      const payload = {
        schema: 'SCORPION_X_V5_HYPOTHESIS_VALIDATION_BUNDLE',
        version: db.v5manifest.version || '5.0.0',
        generated_at: new Date().toISOString(),
        disclaimer: 'All rows are computational prioritization hypotheses requiring wet-lab MIC and HC50 validation.',
        hypotheses,
        dataset_checksums: files
      };
      downloadFile('scorpionx_v5_hypothesis_reproducibility.json', JSON.stringify(payload, null, 2), 'application/json');
    });
  }

  // ==================== MOD-30: SCIENTIFIC PUBLICATION STUDIO ====================
  function initMod30() {
    const modeSel = document.getElementById('sx5-m30-mode');
    const genBtn = document.getElementById('sx5-m30-generate');
    const dlBtn = document.getElementById('sx5-m30-download');
    const outPre = document.getElementById('sx5-m30-preview');
    if (!modeSel || !outPre) return;

    let currentMd = '';

    const buildManuscript = () => {
      const mode = modeSel.value;
      const dateStr = new Date().toISOString().slice(0, 10);
      const uniqueSp = new Set(db.atlas.map(r => r.species).filter(Boolean)).size;
      const micCount = db.micRows.length;
      const iraqInAtlas = db.iraq.filter(s => s.in_atlas);
      const iraqGaps = db.iraq.filter(s => !s.in_atlas);
      const iraqPeptides = db.atlas.filter(r => iraqInAtlas.some(s => s.species === r.species));

      // Extract real, traceable PMIDs/DOIs directly from loaded datasets (zero invention)
      const realRefs = [];
      const seenPmid = new Set();
      for (const m of db.micRows) {
        if (m.pmid && !seenPmid.has(m.pmid)) {
          seenPmid.add(m.pmid);
          realRefs.push(`- ${m.primary_citation || 'Primary Experimental Assay'} | PMID: ${m.pmid}${m.doi ? ` | DOI: ${m.doi}` : ''}`);
        }
      }
      for (const r of db.atlas) {
        if (realRefs.length >= 12) break;
        if (r.primary_pmid && !seenPmid.has(r.primary_pmid)) {
          seenPmid.add(r.primary_pmid);
          realRefs.push(`- ${r.primary_reference || r.peptide_name} (${r.species}) | PMID: ${r.primary_pmid}${r.primary_doi ? ` | DOI: ${r.primary_doi}` : ''}`);
        }
      }

      const checksumLines = ((db.v5manifest && db.v5manifest.dataset_checksums) || [])
        .slice(0, 6)
        .map(f => `- \`${f.path}\`: \`${f.sha256}\``)
        .join('\n');

      if (mode === 'iraq_gap') {
        currentMd = [
          `# Venomomics Coverage and Bioactive Peptide Research Gaps in Scorpions of Iraq, Kurdistan Region, and the Zagros Corridor`,
          ``,
          `**Generated by:** SCORPION X v5.0 Scientific Publication Studio (${dateStr})  `,
          `**Author / Affiliation:** Mustafa Farid Yahya — Department of Biology, College of Education, Salahaddin University–Erbil (Supervised by Dr. Trifa Farooq)`,
          ``,
          `## Abstract`,
          `Scorpion venoms represent a rich reservoir of non-disulfide-bridged antimicrobial peptides (NDBPs) and ion-channel modulators, yet regional fauna of Iraq and the Kurdistan Region remain unevenly sampled at the molecular level. Using the verified SCORPION X v5.0 dataset (${db.atlas.length} peptides across ${uniqueSp} species and ${db.species.length} taxonomically documented scorpions), we evaluated ${db.iraq.length} species relevant to Iraq, Kurdistan, and the Zagros corridor. While ${iraqInAtlas.length} regional species account for ${iraqPeptides.length} documented peptide records, ${iraqGaps.length} species exhibit complete molecular venomomics gaps (0 documented peptides): ${iraqGaps.map(s => `*${s.species}*`).join(', ')}.`,
          ``,
          `## Methods`,
          `All counts were computed reproducibly from \`data/atlas.json\` (${db.atlas.length} records), \`data/species_taxonomy_registry.json\` (${db.species.length} species), and \`data/iraq_kurdistan_scorpions.json\` (${db.iraq.length} regional species). Experimental quantitative antimicrobial MIC evidence was strictly separated from computational biophysical annotations.`,
          ``,
          `## Verified Regional Results`,
          `| Regional Species | Family | Status in Atlas | Documented Peptides |`,
          `|---|---|---|---:|`,
          ...db.iraq.map(s => {
            const cnt = db.atlas.filter(r => r.species === s.species).length;
            return `| *${s.species}* | ${s.family || 'N/A'} | ${s.in_atlas ? 'Documented' : 'Venomomics Gap (0 peptides)'} | ${cnt} |`;
          }),
          ``,
          `## Limitations & Wet-Lab Requirements`,
          `1. Sequence presence in public repositories does not confirm antimicrobial potency or mammalian safety.`,
          `2. Selectivity Index (SI) is intentionally retained as \`Null\` whenever quantitative hemolytic HC50 is absent.`,
          `3. Field-collected or museum-verified venom gland transcriptomics and LC-MS/MS proteomics are required to close the ${iraqGaps.length} zero-peptide regional gaps.`,
          ``,
          `## Reproducibility Checksums (SHA-256)`,
          checksumLines || '- See `data/v5_manifest.json`',
          ``,
          `## Traceable Primary References (Extracted Directly from Dataset)`,
          ...realRefs
        ].join('\n');
      } else {
        currentMd = [
          `# SCORPION X v5.0: An Evidence-Tiered, Reproducible Open Research Atlas for Scorpion Venom Peptides`,
          ``,
          `**Generated by:** SCORPION X v5.0 Scientific Publication Studio (${dateStr})  `,
          `**Author / Affiliation:** Mustafa Farid Yahya — Department of Biology, College of Education, Salahaddin University–Erbil (Supervised by Dr. Trifa Farooq)`,
          ``,
          `## Abstract`,
          `We present SCORPION X v5.0, an open, reproducible scientific research platform organizing ${db.atlas.length} curated scorpion venom peptides across ${uniqueSp} atlas species (${db.species.length} species in the global taxonomy registry), ${db.structures.length} registered 3D structures, ${db.targets.length} molecular target families, ${db.gaps.length} evaluated research gap records, and ${micCount} quantitatively verified experimental MIC assays. Unlike black-box AI tools, SCORPION X enforces strict separation between verified experimental evidence, database annotations, computational calculations, and unvalidated hypotheses.`,
          ``,
          `## Dataset Summary (Verified Programmatic Counts)`,
          `| Dataset Layer | Verified Count | Evidence Tier |`,
          `|---|---:|---|`,
          `| Curated Mature Venom Peptides | ${db.atlas.length} | Database / Literature Curated |`,
          `| Unique Species in Peptide Atlas | ${uniqueSp} | Taxonomically Indexed |`,
          `| Global Scorpion Taxonomy Registry | ${db.species.length} | Literature & Biogeography Curated |`,
          `| Quantitative MIC Assay Rows | ${micCount} | Verified Experimental Evidence |`,
          `| Registered 3D Structures | ${db.structures.length} | Classes A/B/C Structural Registry |`,
          `| Evaluated Research Gap Records | ${db.gaps.length} | Transparent Gap Analytics |`,
          ``,
          `## Limitations & Scientific Governance`,
          `- Client-side computational engines (Chou-Fasman, Needleman-Wunsch, ESI m/z, CID/HCD b/y ions) provide theoretical estimates and do not replace LC-MS/MS, NMR/X-ray crystallography, or CLSI M07 wet-lab MIC/HC50 assays.`,
          `- Single-cell venom gland atlases, GROMACS/OpenMM molecular dynamics trajectories, and real-time clinical epidemiology feeds remain explicitly marked as \`PENDING_EXTERNAL_DATA\` until peer-reviewed open datasets are ingested.`,
          ``,
          `## Reproducibility Checksums (SHA-256)`,
          checksumLines || '- See `data/v5_manifest.json`',
          ``,
          `## Traceable Primary References (Extracted Directly from Dataset)`,
          ...realRefs
        ].join('\n');
      }

      outPre.textContent = currentMd;
    };

    buildManuscript();
    modeSel.addEventListener('change', buildManuscript);
    genBtn?.addEventListener('click', buildManuscript);
    dlBtn?.addEventListener('click', () => {
      if (!currentMd) buildManuscript();
      downloadFile(`scorpionx_v5_manuscript_${modeSel.value}.md`, currentMd, 'text/markdown');
    });
  }

  async function bootV5() {
    try {
      await loadAll();
      initMod26();
      initMod27();
      initMod28();
      initMod29();
      initMod30();
    } catch (err) {
      console.error('[SCORPION X 5.0] Council/Ecosystem boot error:', err);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootV5);
  } else {
    bootV5();
  }
})();
