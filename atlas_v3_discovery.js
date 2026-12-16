/**
 * SCORPION X 3.0 — Integrated Scientific Discovery Ecosystem
 * Powers:
 *  - MOD-16: Unified Scientific Discovery Center (10-link provenance profile)
 *  - MOD-17: Peptide Chemical Modification Atlas & Theoretical LC-MS/MS m/z Explorer
 *  - MOD-18: Global Peptide Comparison & Needleman-Wunsch Alignment Laboratory
 *  - MOD-19: Scientific Discovery Radar & Uncertainty Engine
 *  - MOD-20: Open Scientific API, SHA-256 Versioning & External Omics Readiness Hub
 */
(function () {
  'use strict';

  const esc = (s) => (window.ScorpionSecurity ? window.ScorpionSecurity.escapeHTML(s) : String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));

  // Monoisotopic residue masses (Da) for accurate MS calculations
  const MONO_AA = {
    A: 71.03711, R: 156.10111, N: 114.04293, D: 115.02694, C: 103.00919,
    E: 129.04259, Q: 128.05858, G: 57.02146, H: 137.05891, I: 113.08406,
    L: 113.08406, K: 128.09496, M: 131.04049, F: 147.06841, P: 97.05276,
    S: 87.03203, T: 101.04768, W: 186.07931, Y: 163.06333, V: 99.06841
  };
  const AVG_AA = {
    A: 71.0788, R: 156.1875, N: 114.1038, D: 115.0886, C: 103.1388,
    E: 129.1155, Q: 128.1307, G: 57.0519, H: 137.1411, I: 113.1594,
    L: 113.1594, K: 128.1741, M: 131.1926, F: 147.1766, P: 97.1167,
    S: 87.0782, T: 101.1051, W: 186.2132, Y: 163.1760, V: 99.1326
  };
  const H2O_MONO = 18.01056;
  const H2O_AVG = 18.01528;
  const PROTON = 1.007276;

  const KD = { I: 4.5, V: 4.2, L: 3.8, F: 2.8, C: 2.5, M: 1.9, A: 1.8, G: -0.4, T: -0.7, S: -0.8, W: -0.9, Y: -1.3, P: -1.6, H: -3.2, E: -3.5, Q: -3.5, D: -3.5, N: -3.5, K: -3.9, R: -4.5 };
  const EIS = { I: 1.38, F: 1.19, V: 1.08, L: 1.06, W: 0.81, M: 0.64, A: 0.62, G: 0.48, C: 0.29, Y: 0.26, P: 0.12, T: -0.05, S: -0.18, H: -0.40, E: -0.74, N: -0.78, Q: -0.85, D: -0.90, K: -1.50, R: -2.53 };
  const PK = { N: 9.69, C: 2.34, K: 10.54, R: 12.48, H: 6.04, D: 3.90, E: 4.07, Cys: 8.37, Y: 10.46 };

  const cleanSeq = (raw) => String(raw || '').split(/\r?\n/).filter(l => !l.trim().startsWith('>')).join('').toUpperCase().replace(/[^ACDEFGHIKLMNPQRSTVWY]/g, '');

  function calcMass(seq, { amidated = false, disulfides = 0, pyroGlu = false, metOx = 0 } = {}) {
    let mono = H2O_MONO, avg = H2O_AVG;
    for (const aa of seq) {
      mono += MONO_AA[aa] || 110;
      avg += AVG_AA[aa] || 110;
    }
    if (amidated) { mono -= 0.984016; avg -= 0.9848; }
    if (disulfides > 0) { mono -= disulfides * 2.01565; avg -= disulfides * 2.01588; }
    if (pyroGlu) { mono -= 17.02655; avg -= 17.0305; }
    if (metOx > 0) { mono += metOx * 15.99491; avg += metOx * 15.9994; }
    return { mono, avg };
  }

  function calcQuickBio(seq, amidated = false) {
    const len = seq.length || 1;
    let kdSum = 0, sSum = 0, cSum = 0;
    for (let i = 0; i < seq.length; i++) {
      const aa = seq[i];
      kdSum += KD[aa] || 0;
      const rad = (i * 100 * Math.PI) / 180;
      sSum += (EIS[aa] || 0) * Math.sin(rad);
      cSum += (EIS[aa] || 0) * Math.cos(rad);
    }
    const qAt = (pH) => {
      let q = 1 / (1 + Math.pow(10, pH - PK.N));
      if (!amidated) q -= 1 / (1 + Math.pow(10, PK.C - pH));
      for (const aa of seq) {
        if (aa === 'K') q += 1 / (1 + Math.pow(10, pH - PK.K));
        else if (aa === 'R') q += 1 / (1 + Math.pow(10, pH - PK.R));
        else if (aa === 'H') q += 1 / (1 + Math.pow(10, pH - PK.H));
        else if (aa === 'D') q -= 1 / (1 + Math.pow(10, PK.D - pH));
        else if (aa === 'E') q -= 1 / (1 + Math.pow(10, PK.E - pH));
        else if (aa === 'C') q -= 1 / (1 + Math.pow(10, PK.Cys - pH));
        else if (aa === 'Y') q -= 1 / (1 + Math.pow(10, PK.Y - pH));
      }
      return q;
    };
    let lo = 0, hi = 14;
    for (let i = 0; i < 32; i++) { const m = (lo + hi) / 2; if (qAt(m) > 0) lo = m; else hi = m; }
    const cys = (seq.match(/C/g) || []).length;
    const { avg } = calcMass(seq, { amidated, disulfides: Math.floor(cys / 2) });
    return {
      len: seq.length,
      cys,
      mw: avg,
      charge74: qAt(7.4),
      pI: (lo + hi) / 2,
      gravy: kdSum / len,
      muH: Math.sqrt(sSum * sSum + cSum * cSum) / len
    };
  }

  // Conservative physicochemical groups for similarity scoring
  const AA_GROUP = { A: 1, V: 1, I: 1, L: 1, M: 1, F: 2, W: 2, Y: 2, K: 3, R: 3, H: 3, D: 4, E: 4, S: 5, T: 5, N: 5, Q: 5, C: 6, G: 7, P: 8 };

  // Real Needleman-Wunsch Global Pairwise Alignment
  function needlemanWunsch(seqA, seqB, match = 2, similar = 1, mismatch = -1, gap = -2) {
    const a = seqA.slice(0, 180);
    const b = seqB.slice(0, 180);
    const n = a.length, m = b.length;
    const dp = Array.from({ length: n + 1 }, () => new Int32Array(m + 1));
    for (let i = 0; i <= n; i++) dp[i][0] = i * gap;
    for (let j = 0; j <= m; j++) dp[0][j] = j * gap;

    const scorePair = (x, y) => (x === y ? match : (AA_GROUP[x] === AA_GROUP[y] ? similar : mismatch));

    for (let i = 1; i <= n; i++) {
      for (let j = 1; j <= m; j++) {
        const diag = dp[i - 1][j - 1] + scorePair(a[i - 1], b[j - 1]);
        const up = dp[i - 1][j] + gap;
        const left = dp[i][j - 1] + gap;
        dp[i][j] = Math.max(diag, up, left);
      }
    }

    let alnA = '', alnB = '', mid = '';
    let i = n, j = m, identical = 0, simCount = 0, cysAligned = 0;
    while (i > 0 || j > 0) {
      if (i > 0 && j > 0 && dp[i][j] === dp[i - 1][j - 1] + scorePair(a[i - 1], b[j - 1])) {
        const ca = a[i - 1], cb = b[j - 1];
        alnA = ca + alnA;
        alnB = cb + alnB;
        if (ca === cb) {
          mid = '|' + mid;
          identical++;
          simCount++;
          if (ca === 'C') cysAligned++;
        } else if (AA_GROUP[ca] === AA_GROUP[cb]) {
          mid = ':' + mid;
          simCount++;
        } else {
          mid = ' ' + mid;
        }
        i--; j--;
      } else if (i > 0 && dp[i][j] === dp[i - 1][j] + gap) {
        alnA = a[i - 1] + alnA;
        alnB = '-' + alnB;
        mid = ' ' + mid;
        i--;
      } else {
        alnA = '-' + alnA;
        alnB = b[j - 1] + alnB;
        mid = ' ' + mid;
        j--;
      }
    }
    const alnLen = alnA.length || 1;
    return {
      alnA, alnB, mid,
      score: dp[n][m],
      identityPct: ((identical / alnLen) * 100).toFixed(1),
      similarityPct: ((simCount / alnLen) * 100).toFixed(1),
      cysAligned,
      alnLen
    };
  }

  const db = { atlas: [], species: [], structures: [], targets: [], rels: [], gaps: [], iraq: [], manifest: null };

  async function loadAll() {
    const fj = async (p) => { const r = await fetch(p); if (!r.ok) throw new Error(p); return r.json(); };
    const [atlas, species, structs, targets, rels, gaps, iraq, manifest] = await Promise.all([
      fj('data/atlas.json'),
      fj('data/species_taxonomy_registry.json'),
      fj('data/structure_registry.json'),
      fj('data/target_registry.json'),
      fj('data/peptide_target_relationships.json'),
      fj('data/research_gaps.json'),
      fj('data/iraq_kurdistan_scorpions.json'),
      fj('data/v3_manifest.json')
    ]);
    db.atlas = atlas || [];
    db.species = species || [];
    db.structures = (structs && structs.registry) ? structs.registry : [];
    db.targets = targets || [];
    db.rels = rels || [];
    db.gaps = gaps || [];
    db.iraq = (iraq && iraq.species) ? iraq.species : [];
    db.manifest = manifest || {};
  }

  // ==================== MOD-16: UNIFIED SCIENTIFIC DISCOVERY CENTER ====================
  function initMod16() {
    const sel = document.getElementById('sx3-dc-select');
    const out = document.getElementById('sx3-dc-profile');
    if (!sel || !out) return;

    const priority = [
      ...db.atlas.filter(r => r.has_quantitative_mic === 'True'),
      ...db.atlas.filter(r => r.species === 'Androctonus crassicauda' || r.species === 'Hemiscorpius lepturus').slice(0, 20),
      ...db.atlas.slice(0, 80)
    ];
    const seen = new Set();
    const opts = [];
    for (const r of priority) {
      if (!seen.has(r.atlas_id)) { seen.add(r.atlas_id); opts.push(r); }
    }
    sel.innerHTML = opts.map(r => `<option value="${esc(r.atlas_id)}">${esc(r.atlas_id)} · ${esc(r.peptide_name)} (${esc(r.species)})</option>`).join('');

    const renderProfile = (atlasId) => {
      const pep = db.atlas.find(r => r.atlas_id === atlasId);
      if (!pep) return;
      const spObj = db.species.find(s => (s.scientific_name || '').toLowerCase() === (pep.species || '').toLowerCase());
      const iraqObj = db.iraq.find(s => (s.species || '').toLowerCase() === (pep.species || '').toLowerCase());
      const structObj = db.structures.find(st => (st.peptide_name || '').toLowerCase() === (pep.peptide_name || '').toLowerCase() || (st.uniprot_accession && st.uniprot_accession === pep.uniprot_accession));
      const relHits = db.rels.filter(rl => (rl.peptide_name || '').toLowerCase() === (pep.peptide_name || '').toLowerCase() || (rl.atlas_id && rl.atlas_id === pep.atlas_id));
      const gapHits = db.gaps.filter(g => (g.peptide_name || '').toLowerCase() === (pep.peptide_name || '').toLowerCase() || (g.atlas_id && g.atlas_id === pep.atlas_id));
      const bio = calcQuickBio(cleanSeq(pep.sequence), String(pep.c_terminal_amidated).toLowerCase() === 'yes');

      const missingFlags = [];
      if (pep.has_quantitative_mic !== 'True') missingFlags.push('NO_QUANTITATIVE_MIC');
      if (!structObj || !(structObj.provenance_class || '').includes('Class A')) missingFlags.push('NO_EXPERIMENTAL_PDB_STRUCTURE');
      if (!relHits.length) missingFlags.push('NO_CURATED_MOLECULAR_TARGET');
      if (!spObj || !spObj.is_exact_point) missingFlags.push('NO_EXACT_GPS_OCCURRENCE');
      missingFlags.push('HC50_HEMOLYSIS_VERIFICATION_REQUIRED');

      out.innerHTML = `
        <div class="sx2-kpi-grid">
          <div class="sx2-kpi"><span class="sx2-kpi-label">1. التصنيف والنوع (Taxonomy)</span><span class="sx2-kpi-val" style="font-size:1rem;"><em>${esc(pep.species)}</em></span><span class="sx2-kpi-sub">${esc(pep.family)} · ${esc(spObj ? spObj.biogeographic_realm : 'Unmapped Realm')}</span></div>
          <div class="sx2-kpi"><span class="sx2-kpi-label">2. الببتيد والأصل (Peptide)</span><span class="sx2-kpi-val" style="font-size:1rem;">${esc(pep.peptide_name)}</span><span class="sx2-kpi-sub">${esc(pep.atlas_id)} · ${esc(pep.origin)} · ${bio.len} aa</span></div>
          <div class="sx2-kpi"><span class="sx2-kpi-label">3. البنية ثلاثية الأبعاد (3D)</span><span class="sx2-kpi-val" style="font-size:1rem;">${structObj ? esc(structObj.pdb_id || structObj.candidate_id) : 'غير متوفرة'}</span><span class="sx2-kpi-sub">${structObj ? esc(structObj.provenance_class) : 'Class E: Missing Structure'}</span></div>
          <div class="sx2-kpi"><span class="sx2-kpi-label">4. الدليل المخبري (MIC)</span><span class="sx2-kpi-val" style="font-size:1rem;">${pep.has_quantitative_mic === 'True' ? esc(pep.lowest_mic_um) + ' µM' : 'غير مقاس'}</span><span class="sx2-kpi-sub">${pep.has_quantitative_mic === 'True' ? 'Tier A: Experimentally Verified' : 'Tier C/E: Untested Background'}</span></div>
          <div class="sx2-kpi"><span class="sx2-kpi-label">5. الأهداف والفجوات</span><span class="sx2-kpi-val" style="font-size:1rem;">${relHits.length} هدف · ${gapHits.length} فجوة</span><span class="sx2-kpi-sub">${iraqObj ? 'مسجّل ضمن عقارب العراق/الشرق الأوسط' : 'نطاق عالمي'}</span></div>
        </div>
        <div class="sx2-grid-2">
          <div class="sx2-card" style="padding:1rem;">
            <h4 style="margin:0 0 0.5rem 0;color:#67e8f9;">سلسلة الترابط العلمي (10-Link Provenance Chain)</h4>
            <p style="font-size:0.84rem;color:#cbd5e1;line-height:1.8;margin:0;">
              <strong>التسلسل الناضج:</strong> <code dir="ltr" style="word-break:break-all;color:#fde68a;">${esc(pep.sequence)}</code><br>
              <strong>التعديلات والفيزياء الحيوية (محسوبة):</strong> MW = ${bio.mw.toFixed(1)} Da · pI = ${bio.pI.toFixed(2)} · Charge(7.4) = ${bio.charge74 > 0 ? '+' : ''}${bio.charge74.toFixed(2)} · Cys = ${bio.cys} · C-term Amidated = ${esc(pep.c_terminal_amidated || 'unknown')}<br>
              <strong>UniProt / Cluster:</strong> <span dir="ltr">${esc(pep.uniprot_accession || 'N/A')} · ${esc(pep.cluster_id || 'N/A')}</span><br>
              <strong>المرجع المنشور:</strong> ${esc(pep.primary_reference || 'UniProt Curated Entry')} ${pep.primary_pmid ? `(<a href="https://pubmed.ncbi.nlm.nih.gov/${encodeURIComponent(pep.primary_pmid)}/" target="_blank" rel="noopener noreferrer" style="color:#67e8f9;">PMID:${esc(pep.primary_pmid)}</a>)` : ''}
            </p>
          </div>
          <div class="sx2-card" style="padding:1rem;">
            <h4 style="margin:0 0 0.5rem 0;color:#fca5a5;">الفجوات ونواقص الأدلة المكتشفة آلياً</h4>
            <div style="display:flex;flex-wrap:wrap;gap:0.4rem;margin-bottom:0.65rem;">
              ${missingFlags.map(f => `<span class="sx2-pill gap">${esc(f)}</span>`).join('')}
            </div>
            <p style="font-size:0.82rem;color:#94a3b8;margin:0;line-height:1.65;">
              ${iraqObj ? `<strong>سياق العراق/كردستان:</strong> ${esc(iraqObj.iraq_kurdistan_distribution)} (${esc(iraqObj.medical_significance)}).` : `<strong>التوزع الجغرافي:</strong> ${esc(spObj ? spObj.primary_eco_region : 'غير موثق بإحداثيات دقيقة في السجل الحالي.')}`}
            </p>
          </div>
        </div>
      `;
    };

    sel.addEventListener('change', () => renderProfile(sel.value));
    if (opts.length) renderProfile(opts[0].atlas_id);
  }

  // ==================== MOD-17: PTM ATLAS & THEORETICAL LC-MS/MS m/z EXPLORER ====================
  function initMod17() {
    const ptmStatsBox = document.getElementById('sx3-ptm-stats');
    const msSeq = document.getElementById('sx3-ms-seq');
    const msAmid = document.getElementById('sx3-ms-amid');
    const msPyro = document.getElementById('sx3-ms-pyro');
    const msOx = document.getElementById('sx3-ms-ox');
    const msBtn = document.getElementById('sx3-ms-calc-btn');
    const msOut = document.getElementById('sx3-ms-output');
    const lookupInp = document.getElementById('sx3-ms-lookup-val');
    const lookupZ = document.getElementById('sx3-ms-lookup-z');
    const lookupBtn = document.getElementById('sx3-ms-lookup-btn');
    const lookupOut = document.getElementById('sx3-ms-lookup-out');
    if (!ptmStatsBox || !msOut) return;

    // Real PTM distribution from atlas.json
    let amidYes = 0, sigYes = 0, ss0 = 0, ss3 = 0, ss4 = 0;
    const massIndex = [];
    for (const r of db.atlas) {
      const seq = cleanSeq(r.sequence);
      const amid = String(r.c_terminal_amidated).toLowerCase() === 'yes';
      if (amid) amidYes++;
      if (String(r.has_signal_peptide).toLowerCase() === 'true') sigYes++;
      const cys = (seq.match(/C/g) || []).length;
      if (cys === 0) ss0++;
      else if (cys === 6) ss3++;
      else if (cys === 8) ss4++;
      const { mono, avg } = calcMass(seq, { amidated: amid, disulfides: Math.floor(cys / 2) });
      massIndex.push({ r, mono, avg, cys, amid });
    }

    ptmStatsBox.innerHTML = `
      <div class="sx2-kpi"><span class="sx2-kpi-label">أَمَدة الطرف C الموثقة</span><span class="sx2-kpi-val">${amidYes}</span><span class="sx2-kpi-sub">C-terminal Amidated (-0.984 Da)</span></div>
      <div class="sx2-kpi"><span class="sx2-kpi-label">ببتيدات إشارة (Signal Peptide)</span><span class="sx2-kpi-val">${sigYes}</span><span class="sx2-kpi-sub">Precursor Cleavage Annotated</span></div>
      <div class="sx2-kpi"><span class="sx2-kpi-label">بلا جسور كبريتية (0 S–S)</span><span class="sx2-kpi-val">${ss0}</span><span class="sx2-kpi-sub">Linear NDBP Peptides</span></div>
      <div class="sx2-kpi"><span class="sx2-kpi-label">3 جسور كبريتية (6 Cys)</span><span class="sx2-kpi-val">${ss3}</span><span class="sx2-kpi-sub">-6.047 Da Mass Shift</span></div>
      <div class="sx2-kpi"><span class="sx2-kpi-label">4 جسور كبريتية (8 Cys)</span><span class="sx2-kpi-val">${ss4}</span><span class="sx2-kpi-sub">-8.063 Da Mass Shift</span></div>
    `;

    const calcSpectrum = () => {
      const seq = cleanSeq(msSeq.value);
      if (!seq) { msOut.innerHTML = '<div class="sx2-meta-note">أدخل تسلسلاً صالحاً لحساب أيونات مطيافية الكتلة النظرية.</div>'; return; }
      const cys = (seq.match(/C/g) || []).length;
      const ss = Math.floor(cys / 2);
      const ox = Math.max(0, parseInt(msOx?.value || '0', 10) || 0);
      const { mono, avg } = calcMass(seq, { amidated: Boolean(msAmid?.checked), disulfides: ss, pyroGlu: Boolean(msPyro?.checked), metOx: ox });

      const charges = [1, 2, 3, 4, 5];
      msOut.innerHTML = `
        <div class="sx2-kpi-grid">
          <div class="sx2-kpi"><span class="sx2-kpi-label">الكتلة المتعادلة (Monoisotopic M)</span><span class="sx2-kpi-val">${mono.toFixed(4)} Da</span><span class="sx2-kpi-sub">Predicted S–S bridges: ${ss}</span></div>
          <div class="sx2-kpi"><span class="sx2-kpi-label">الكتلة المتوسطة (Average M)</span><span class="sx2-kpi-val">${avg.toFixed(2)} Da</span><span class="sx2-kpi-sub">Computational Theoretical Mass</span></div>
        </div>
        <div class="sx2-table-wrap">
          <table class="sx2-table">
            <thead><tr><th>حالة الشحنة (ESI Ion)</th><th>Monoisotopic m/z</th><th>Average m/z</th></tr></thead>
            <tbody>
              ${charges.map(z => `<tr>
                <td dir="ltr"><strong>[M + ${z}H]<sup>${z}+</sup></strong></td>
                <td dir="ltr">${((mono + z * PROTON) / z).toFixed(4)}</td>
                <td dir="ltr">${((avg + z * PROTON) / z).toFixed(3)}</td>
              </tr>`).join('')}
            </tbody>
          </table>
        </div>
      `;
    };

    const runMassLookup = () => {
      const val = parseFloat(lookupInp?.value || '');
      const z = parseInt(lookupZ?.value || '0', 10);
      if (isNaN(val) || val <= 0) {
        lookupOut.innerHTML = '<p style="color:#94a3b8;font-size:0.84rem;">أدخل قيمة كتلة متعادلة (Da) أو m/z للبحث في الـ 1,232 ببتيداً (±2.0 Da).</p>';
        return;
      }
      const targetNeutral = z === 0 ? val : (val * z) - (z * PROTON);
      const hits = massIndex
        .map(item => ({ ...item, delta: Math.abs(item.mono - targetNeutral) }))
        .filter(item => item.delta <= 2.0)
        .sort((a, b) => a.delta - b.delta)
        .slice(0, 10);

      lookupOut.innerHTML = hits.length ? `
        <div class="sx2-table-wrap"><table class="sx2-table">
          <thead><tr><th>Atlas ID</th><th>الببتيد</th><th>النوع</th><th>الكتلة النظرية (Mono Da)</th><th>الفرق (ΔDa)</th></tr></thead>
          <tbody>${hits.map(h => `<tr>
            <td dir="ltr">${esc(h.r.atlas_id)}</td>
            <td><strong>${esc(h.r.peptide_name)}</strong></td>
            <td><em>${esc(h.r.species)}</em></td>
            <td dir="ltr">${h.mono.toFixed(3)}</td>
            <td dir="ltr">±${h.delta.toFixed(3)} Da</td>
          </tr>`).join('')}</tbody>
        </table></div>` : `<div class="sx2-meta-note">لا توجد ببتيدات في الأطلس ضمن هامش ±2.0 Da من الكتلة المتعادلة ${targetNeutral.toFixed(2)} Da.</div>`;
    };

    msBtn?.addEventListener('click', calcSpectrum);
    lookupBtn?.addEventListener('click', runMassLookup);
    calcSpectrum();
  }

  // ==================== MOD-18: GLOBAL PEPTIDE COMPARISON & ALIGNMENT LAB ====================
  function initMod18() {
    const selA = document.getElementById('sx3-cmp-a');
    const selB = document.getElementById('sx3-cmp-b');
    const btn = document.getElementById('sx3-cmp-run');
    const out = document.getElementById('sx3-cmp-out');
    if (!selA || !selB || !out) return;

    const subset = db.atlas.slice(0, 120);
    const optHtml = subset.map(r => `<option value="${esc(r.atlas_id)}">${esc(r.atlas_id)} · ${esc(r.peptide_name)} (${esc(r.species)})</option>`).join('');
    selA.innerHTML = optHtml;
    selB.innerHTML = optHtml;
    if (subset.length > 1) selB.value = subset[1].atlas_id;

    const runCompare = () => {
      const rA = db.atlas.find(r => r.atlas_id === selA.value);
      const rB = db.atlas.find(r => r.atlas_id === selB.value);
      if (!rA || !rB) return;
      const sA = cleanSeq(rA.sequence);
      const sB = cleanSeq(rB.sequence);
      const aln = needlemanWunsch(sA, sB);
      const bA = calcQuickBio(sA, String(rA.c_terminal_amidated).toLowerCase() === 'yes');
      const bB = calcQuickBio(sB, String(rB.c_terminal_amidated).toLowerCase() === 'yes');

      out.innerHTML = `
        <div class="sx2-kpi-grid">
          <div class="sx2-kpi"><span class="sx2-kpi-label">التطابق الكامل (Identity)</span><span class="sx2-kpi-val">${aln.identityPct}%</span><span class="sx2-kpi-sub">Needleman-Wunsch Global</span></div>
          <div class="sx2-kpi"><span class="sx2-kpi-label">التشابه الفيزيوكيميائي (Similarity)</span><span class="sx2-kpi-val">${aln.similarityPct}%</span><span class="sx2-kpi-sub">Score: ${aln.score}</span></div>
          <div class="sx2-kpi"><span class="sx2-kpi-label">السيستين المتطابق (Conserved Cys)</span><span class="sx2-kpi-val">${aln.cysAligned}</span><span class="sx2-kpi-sub">A: ${bA.cys} Cys · B: ${bB.cys} Cys</span></div>
          <div class="sx2-kpi"><span class="sx2-kpi-label">فرق الشحنة (ΔCharge pH 7.4)</span><span class="sx2-kpi-val">${(bB.charge74 - bA.charge74 >= 0 ? '+' : '')}${(bB.charge74 - bA.charge74).toFixed(2)}</span><span class="sx2-kpi-sub">A: ${bA.charge74.toFixed(1)} → B: ${bB.charge74.toFixed(1)}</span></div>
        </div>
        <pre dir="ltr" style="background:rgba(0,0,0,0.45);border:1px solid rgba(255,255,255,0.1);border-radius:10px;padding:0.9rem;overflow-x:auto;font-size:0.84rem;line-height:1.55;color:#e2e8f0;">${esc(rA.atlas_id.padEnd(10))} ${esc(aln.alnA)}
${' '.repeat(11)}${esc(aln.mid)}
${esc(rB.atlas_id.padEnd(10))} ${esc(aln.alnB)}</pre>
        <div class="sx2-table-wrap">
          <table class="sx2-table">
            <thead><tr><th>المعيار</th><th>${esc(rA.peptide_name)} (${esc(rA.atlas_id)})</th><th>${esc(rB.peptide_name)} (${esc(rB.atlas_id)})</th><th>الفرق (Δ B − A)</th></tr></thead>
            <tbody>
              <tr><td>الطول (aa)</td><td dir="ltr">${bA.len}</td><td dir="ltr">${bB.len}</td><td dir="ltr">${bB.len - bA.len}</td></tr>
              <tr><td>الوزن الجزيئي (Da)</td><td dir="ltr">${bA.mw.toFixed(1)}</td><td dir="ltr">${bB.mw.toFixed(1)}</td><td dir="ltr">${(bB.mw - bA.mw).toFixed(1)}</td></tr>
              <tr><td>نقطة التعادل (pI)</td><td dir="ltr">${bA.pI.toFixed(2)}</td><td dir="ltr">${bB.pI.toFixed(2)}</td><td dir="ltr">${(bB.pI - bA.pI).toFixed(2)}</td></tr>
              <tr><td>GRAVY</td><td dir="ltr">${bA.gravy.toFixed(3)}</td><td dir="ltr">${bB.gravy.toFixed(3)}</td><td dir="ltr">${(bB.gravy - bA.gravy).toFixed(3)}</td></tr>
              <tr><td>العزم الكاره للماء (μH)</td><td dir="ltr">${bA.muH.toFixed(3)}</td><td dir="ltr">${bB.muH.toFixed(3)}</td><td dir="ltr">${(bB.muH - bA.muH).toFixed(3)}</td></tr>
              <tr><td>أقل MIC مسجّل</td><td>${rA.has_quantitative_mic === 'True' ? esc(rA.lowest_mic_um) + ' µM' : 'Untested'}</td><td>${rB.has_quantitative_mic === 'True' ? esc(rB.lowest_mic_um) + ' µM' : 'Untested'}</td><td>—</td></tr>
            </tbody>
          </table>
        </div>
      `;
    };

    btn?.addEventListener('click', runCompare);
    runCompare();
  }

  // ==================== MOD-19: SCIENTIFIC DISCOVERY RADAR & UNCERTAINTY ENGINE ====================
  function initMod19() {
    const uncBox = document.getElementById('sx3-uncertainty-bars');
    const radarBox = document.getElementById('sx3-radar-hypotheses');
    if (!uncBox || !radarBox) return;

    const total = db.atlas.length || 1;
    const micCount = db.atlas.filter(r => r.has_quantitative_mic === 'True').length;
    const classACount = db.structures.filter(s => (s.provenance_class || '').includes('Class A')).length;
    const exactGps = db.species.filter(s => s.is_exact_point).length;

    const covMetrics = [
      ['تغطية قياسات MIC المخبرية الكمية', micCount, total],
      ['تغطية البنى ثلاثية الأبعاد التجريبية (Class A PDB)', classACount, total],
      ['تغطية الإحداثيات الجغرافية الدقيقة (Exact GPS)', exactGps, db.species.length || 1],
      ['تغطية عقارب العراق/كردستان الـ16 ببيانات ببتيدية', db.iraq.filter(x => x.in_atlas).length, db.iraq.length || 1]
    ];

    uncBox.innerHTML = covMetrics.map(([label, num, den]) => {
      const pct = ((num / den) * 100).toFixed(1);
      return `<div class="sx2-bar-row"><span>${esc(label)}</span><div class="sx2-bar-track"><div class="sx2-bar-fill" style="width:${Math.max(2, Number(pct))}%"></div></div><span dir="ltr">${num}/${den} (${pct}%)</span></div>`;
    }).join('');

    // Auto-scan untested high-potential amphipathic cationic NDBP peptides (Hypothesis only!)
    const candidates = [];
    for (const r of db.atlas) {
      if (r.has_quantitative_mic === 'True') continue;
      const seq = cleanSeq(r.sequence);
      if (seq.length < 10 || seq.length > 26) continue;
      const bio = calcQuickBio(seq, String(r.c_terminal_amidated).toLowerCase() === 'yes');
      if (bio.cys === 0 && bio.charge74 >= 3.0 && bio.muH >= 0.35) {
        candidates.push({ r, bio });
      }
    }
    candidates.sort((a, b) => (b.bio.muH * 2 + b.bio.charge74 * 0.25) - (a.bio.muH * 2 + a.bio.charge74 * 0.25));
    const topHyp = candidates.slice(0, 8);

    radarBox.innerHTML = `
      <div class="sx2-table-wrap">
        <table class="sx2-table">
          <thead><tr><th>Atlas ID</th><th>الببتيد (غير مختبر مخبرياً)</th><th>النوع</th><th>الطول</th><th>الشحنة pH 7.4</th><th>μH (100°)</th><th>تصنيف الرادار</th></tr></thead>
          <tbody>
            ${topHyp.map(c => `<tr>
              <td dir="ltr">${esc(c.r.atlas_id)}</td>
              <td><strong>${esc(c.r.peptide_name)}</strong></td>
              <td><em>${esc(c.r.species)}</em></td>
              <td dir="ltr">${c.bio.len} aa</td>
              <td dir="ltr">+${c.bio.charge74.toFixed(1)}</td>
              <td dir="ltr">${c.bio.muH.toFixed(3)}</td>
              <td><span class="sx2-pill warn">HYPOTHESIS · NEEDS MIC &amp; HC50</span></td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>
      <div class="sx2-meta-note">إخلاء مسؤولية علمي: جميع العناصر المرصودة في «رادار الاكتشاف» هي <strong>فرضيات بحثية مولّدة حاسوبياً (Research Hypotheses)</strong> مبنية على خصائص الببتيدات الخطية الكاتيونية (0 Cys، شحنة ≥ +3، μH ≥ 0.35) وغياب الاختبار المخبري، ولا تُعد اكتشافات علاجية مؤكدة قبل التحقق المخبري.</div>
    `;
  }

  // ==================== MOD-20: OPEN SCIENTIFIC API, VERSIONING & READINESS HUB ====================
  function initMod20() {
    const apiBox = document.getElementById('sx3-api-endpoints');
    const verBox = document.getElementById('sx3-version-checksums');
    const readyBox = document.getElementById('sx3-omics-readiness');
    if (!apiBox || !verBox || !readyBox) return;

    const endpoints = [
      { path: 'data/atlas.json', desc: 'Master 1,232 curated scorpion venom peptides (JSON)' },
      { path: 'data/species_taxonomy_registry.json', desc: '147 global scorpion taxonomy & biogeography records (JSON)' },
      { path: 'data/iraq_kurdistan_scorpions.json', desc: '16 Iraq, Kurdistan & Zagros regional fauna profiles (JSON)' },
      { path: 'data/structure_registry.json', desc: '23 3D structural records (PDB / AlphaFold / Illustrative)' },
      { path: 'data/module_registry.json', desc: 'Structured registry of MOD-01 through MOD-20' },
      { path: 'data/v3_manifest.json', desc: 'SHA-256 dataset versioning & external omics readiness manifest' },
      { path: 'downloads/atlas_master.fasta', desc: 'All 1,232 mature peptide sequences (FASTA)' }
    ];

    apiBox.innerHTML = `<div class="sx2-table-wrap"><table class="sx2-table">
      <thead><tr><th>Endpoint (Relative Static API)</th><th>الوصف</th><th>فتح مباشر</th></tr></thead>
      <tbody>${endpoints.map(e => `<tr>
        <td dir="ltr"><code>${esc(e.path)}</code></td>
        <td>${esc(e.desc)}</td>
        <td><a href="${esc(e.path)}" target="_blank" rel="noopener noreferrer" class="sx2-btn" style="padding:0.25rem 0.65rem;font-size:0.78rem;text-decoration:none;">JSON/File ↗</a></td>
      </tr>`).join('')}</tbody>
    </table></div>`;

    const ds = (db.manifest && db.manifest.datasets) ? db.manifest.datasets : [];
    verBox.innerHTML = `<div class="sx2-table-wrap"><table class="sx2-table">
      <thead><tr><th>الملف</th><th>الحجم (Bytes)</th><th>بصمة التحقق SHA-256</th></tr></thead>
      <tbody>${ds.map(d => `<tr>
        <td dir="ltr"><code>${esc(d.path)}</code></td>
        <td dir="ltr">${Number(d.bytes).toLocaleString()}</td>
        <td dir="ltr" style="font-family:monospace;font-size:0.76rem;color:#67e8f9;">${esc(d.sha256.slice(0, 24))}…</td>
      </tr>`).join('')}</tbody>
    </table></div>`;

    const doms = (db.manifest && db.manifest.external_domains_readiness) ? db.manifest.external_domains_readiness : [];
    readyBox.innerHTML = `<div class="sx2-table-wrap"><table class="sx2-table">
      <thead><tr><th>المجال العلمي</th><th>الوحدة</th><th>حالة الجاهزية الصريحة</th><th>ملاحظات التوثيق والمصادر المطلوبة</th></tr></thead>
      <tbody>${doms.map(x => {
        const cls = x.status.startsWith('IMPLEMENTED') ? 'ok' : 'gap';
        return `<tr>
          <td><strong>${esc(x.domain)}</strong></td>
          <td dir="ltr">${esc(x.module)}</td>
          <td><span class="sx2-pill ${cls}">${esc(x.status)}</span></td>
          <td style="font-size:0.82rem;color:#cbd5e1;">${esc(x.note)}</td>
        </tr>`;
      }).join('')}</tbody>
    </table></div>`;
  }

  async function bootV3() {
    try {
      await loadAll();
      initMod16();
      initMod17();
      initMod18();
      initMod19();
      initMod20();
    } catch (err) {
      console.error('[SCORPION X 3.0] Discovery boot failed:', err);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootV3);
  } else {
    bootV3();
  }
})();
