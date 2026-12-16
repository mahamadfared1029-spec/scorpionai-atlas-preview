/**
 * SCORPION X 2.0 — Global Research Expansion Engine
 * Powers:
 *  - Global Unified Intelligence Search (Peptides, Species, Targets, Structures)
 *  - MOD-13: Peptide Sequence Intelligence & Biophysics Engine
 *  - MOD-14: Venom Composition Analytics & Iraq/Kurdistan Fauna Spotlight
 *  - MOD-15: Reproducible Research Workbench & Scientific Report Generator
 */
(function () {
  'use strict';

  const esc = (s) => (window.ScorpionSecurity ? window.ScorpionSecurity.escapeHTML(s) : String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));

  // Standard IUPAC monoisotopic/average residue masses (Da)
  const AA_MW = {
    A: 89.09, R: 174.20, N: 132.12, D: 133.10, C: 121.16,
    E: 147.13, Q: 146.15, G: 75.07, H: 155.16, I: 131.17,
    L: 131.17, K: 146.19, M: 149.21, F: 165.19, P: 115.13,
    S: 105.09, T: 119.12, W: 204.23, Y: 181.19, V: 117.15
  };
  const WATER_MW = 18.015;
  const AMIDATION_DELTA = -0.984;

  // Kyte-Doolittle hydropathy scale
  const KD_HYDRO = {
    I: 4.5, V: 4.2, L: 3.8, F: 2.8, C: 2.5, M: 1.9, A: 1.8,
    G: -0.4, T: -0.7, S: -0.8, W: -0.9, Y: -1.3, P: -1.6,
    H: -3.2, E: -3.5, Q: -3.5, D: -3.5, N: -3.5, K: -3.9, R: -4.5
  };

  // Eisenberg consensus hydrophobicity scale (for alpha-helical hydrophobic moment)
  const EISENBERG = {
    I: 1.38, F: 1.19, V: 1.08, L: 1.06, W: 0.81, M: 0.64, A: 0.62,
    G: 0.48, C: 0.29, Y: 0.26, P: 0.12, T: -0.05, S: -0.18, H: -0.40,
    E: -0.74, N: -0.78, Q: -0.85, D: -0.90, K: -1.50, R: -2.53
  };

  // Boman index (Radzicka & Wolfenden kcal/mol)
  const BOMAN = {
    L: -4.92, I: -4.92, V: -4.04, F: -2.98, M: -2.35, W: -2.33, A: -1.81,
    C: -1.28, G: -0.94, Y: 0.14, T: 2.57, S: 3.40, H: 4.66, Q: 5.54,
    K: 5.55, N: 6.64, E: 6.81, D: 8.72, R: 14.92, P: 0.0
  };

  const PK = { Nterm: 9.69, Cterm: 2.34, K: 10.54, R: 12.48, H: 6.04, D: 3.90, E: 4.07, C: 8.37, Y: 10.46 };

  function cleanSeq(raw) {
    const lines = String(raw || '').split(/\r?\n/).filter(l => !l.trim().startsWith('>'));
    return lines.join('').toUpperCase().replace(/[^ACDEFGHIKLMNPQRSTVWY]/g, '');
  }

  function netChargeAtPH(seq, pH, amidated) {
    let q = 1 / (1 + Math.pow(10, pH - PK.Nterm));
    if (!amidated) q -= 1 / (1 + Math.pow(10, PK.Cterm - pH));
    for (const aa of seq) {
      if (aa === 'K') q += 1 / (1 + Math.pow(10, pH - PK.K));
      else if (aa === 'R') q += 1 / (1 + Math.pow(10, pH - PK.R));
      else if (aa === 'H') q += 1 / (1 + Math.pow(10, pH - PK.H));
      else if (aa === 'D') q -= 1 / (1 + Math.pow(10, PK.D - pH));
      else if (aa === 'E') q -= 1 / (1 + Math.pow(10, PK.E - pH));
      else if (aa === 'C') q -= 1 / (1 + Math.pow(10, PK.C - pH));
      else if (aa === 'Y') q -= 1 / (1 + Math.pow(10, PK.Y - pH));
    }
    return q;
  }

  function computePI(seq, amidated) {
    let lo = 0.0, hi = 14.0;
    for (let i = 0; i < 40; i++) {
      const mid = (lo + hi) / 2;
      if (netChargeAtPH(seq, mid, amidated) > 0) lo = mid;
      else hi = mid;
    }
    return (lo + hi) / 2;
  }

  function classifyScaffold(seq) {
    const cys = (seq.match(/C/g) || []).length;
    const len = seq.length;
    if (cys === 0) return { code: 'NDBP', label: 'NDBP (Linear / Non-Disulfide-Bridged AMP)', cys };
    if (cys === 6 && len <= 50) return { code: '3-SS-KTx', label: '3-Disulfide (6 Cys) Short-Chain KTx / CSαβ Scaffold', cys };
    if (cys === 8 && len >= 45) return { code: '4-SS-NaTx', label: '4-Disulfide (8 Cys) Long-Chain NaTx / CSαβ Scaffold', cys };
    if (cys === 4) return { code: '2-SS', label: '2-Disulfide (4 Cys) Compact / κ-KTx-like Scaffold', cys };
    if (cys === 6) return { code: '3-SS-Other', label: '3-Disulfide (6 Cys) Longer Cysteine-Rich Peptide', cys };
    if (cys === 8) return { code: '4-SS-Other', label: '4-Disulfide (8 Cys) Compact Cysteine-Rich Peptide', cys };
    return { code: 'OTHER-CYS', label: `Cysteine-Containing (${cys} Cys — Specialized / Partial)`, cys };
  }

  function analyzeSequence(rawSeq, amidated = false) {
    const seq = cleanSeq(rawSeq);
    if (!seq.length) return null;
    const len = seq.length;
    let mw = WATER_MW;
    let kdSum = 0, bomanSum = 0;
    let sinSum = 0, cosSum = 0;
    let counts = { A: 0, V: 0, I: 0, L: 0, F: 0, W: 0, Y: 0, C: 0, K: 0, R: 0, D: 0, E: 0 };

    for (let i = 0; i < len; i++) {
      const aa = seq[i];
      mw += (AA_MW[aa] || 110) - WATER_MW;
      kdSum += (KD_HYDRO[aa] || 0);
      bomanSum += (BOMAN[aa] || 0);
      const rad = (i * 100 * Math.PI) / 180;
      const eh = EISENBERG[aa] || 0;
      sinSum += eh * Math.sin(rad);
      cosSum += eh * Math.cos(rad);
      if (aa in counts) counts[aa]++;
    }
    if (amidated) mw += AMIDATION_DELTA;

    const gravy = kdSum / len;
    const muH = Math.sqrt(sinSum * sinSum + cosSum * cosSum) / len;
    const boman = bomanSum / len;
    const aliphatic = (100 * (counts.A + 2.9 * counts.V + 3.9 * (counts.I + counts.L))) / len;
    const aromaticity = ((counts.F + counts.W + counts.Y) / len) * 100;
    const q74 = netChargeAtPH(seq, 7.4, amidated);
    const q55 = netChargeAtPH(seq, 5.5, amidated);
    const pI = computePI(seq, amidated);
    const scaffold = classifyScaffold(seq);

    return {
      sequence: seq,
      length: len,
      amidated,
      mw: Number(mw.toFixed(2)),
      pI: Number(pI.toFixed(2)),
      charge_pH74: Number(q74.toFixed(2)),
      charge_pH55: Number(q55.toFixed(2)),
      gravy: Number(gravy.toFixed(3)),
      hydrophobic_moment: Number(muH.toFixed(3)),
      boman_index: Number(boman.toFixed(2)),
      aliphatic_index: Number(aliphatic.toFixed(1)),
      aromaticity_pct: Number(aromaticity.toFixed(1)),
      cys_count: counts.C,
      basic_count: counts.K + counts.R,
      acidic_count: counts.D + counts.E,
      scaffold
    };
  }

  function kmerSet(seq, k = 3) {
    const s = new Set();
    for (let i = 0; i <= seq.length - k; i++) s.add(seq.slice(i, i + k));
    return s;
  }

  function jaccardSimilarity(a, b) {
    if (!a.size || !b.size) return 0;
    let inter = 0;
    for (const x of a) if (b.has(x)) inter++;
    return inter / (a.size + b.size - inter);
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

  const state = {
    atlas: [],
    species: [],
    targets: [],
    structures: [],
    iraqFauna: [],
    iraqMeta: {},
    currentCohort: []
  };

  async function loadAllData() {
    const fetchJson = async (p) => {
      const r = await fetch(p);
      if (!r.ok) throw new Error(`HTTP ${r.status} for ${p}`);
      return r.json();
    };
    const [atlas, species, targets, structs, iraq] = await Promise.all([
      fetchJson('data/atlas.json'),
      fetchJson('data/species_taxonomy_registry.json'),
      fetchJson('data/target_registry.json'),
      fetchJson('data/structure_registry.json'),
      fetchJson('data/iraq_kurdistan_scorpions.json')
    ]);
    state.atlas = atlas || [];
    state.species = species || [];
    state.targets = targets || [];
    state.structures = (structs && structs.registry) ? structs.registry : [];
    state.iraqFauna = (iraq && iraq.species) ? iraq.species : [];
    state.iraqMeta = (iraq && iraq.metadata) ? iraq.metadata : {};
  }

  // ==================== GLOBAL UNIFIED SEARCH ====================
  function initGlobalSearch() {
    const input = document.getElementById('sx2-global-input');
    const resultsBox = document.getElementById('sx2-global-results');
    const clearBtn = document.getElementById('sx2-global-clear');
    if (!input || !resultsBox) return;

    const runSearch = () => {
      const q = input.value.trim().toLowerCase();
      if (q.length < 2) {
        resultsBox.innerHTML = '';
        resultsBox.style.display = 'none';
        return;
      }
      const pepHits = state.atlas.filter(r =>
        (r.peptide_name || '').toLowerCase().includes(q) ||
        (r.atlas_id || '').toLowerCase().includes(q) ||
        (r.species || '').toLowerCase().includes(q) ||
        (r.sequence || '').toLowerCase().includes(q) ||
        (r.uniprot_accession || '').toLowerCase().includes(q) ||
        (r.primary_pmid || '').toLowerCase().includes(q) ||
        (r.primary_doi || '').toLowerCase().includes(q)
      ).slice(0, 6);

      const spHits = state.species.filter(s =>
        (s.scientific_name || '').toLowerCase().includes(q) ||
        (s.common_name_ar || '').toLowerCase().includes(q) ||
        (s.common_name_en || '').toLowerCase().includes(q) ||
        (s.family || '').toLowerCase().includes(q) ||
        (s.biogeographic_realm || '').toLowerCase().includes(q)
      ).slice(0, 6);

      const tgHits = state.targets.filter(t =>
        (t.target_name_en || '').toLowerCase().includes(q) ||
        (t.target_name_ar || '').toLowerCase().includes(q) ||
        (t.gene_symbol || '').toLowerCase().includes(q) ||
        (t.normalized_identifier || '').toLowerCase().includes(q)
      ).slice(0, 5);

      const stHits = state.structures.filter(st =>
        (st.peptide_name || '').toLowerCase().includes(q) ||
        (st.candidate_id || '').toLowerCase().includes(q) ||
        (st.pdb_id || '').toLowerCase().includes(q) ||
        (st.uniprot_accession || '').toLowerCase().includes(q)
      ).slice(0, 5);

      resultsBox.style.display = 'grid';
      if (!pepHits.length && !spHits.length && !tgHits.length && !stHits.length) {
        resultsBox.innerHTML = `<div class="sx2-search-group"><p style="margin:0;color:#94a3b8;">لا توجد نتائج مطابقة للاستعلام "${esc(input.value.trim())}" عبر الببتيدات والأنواع والأهداف والبنى.</p></div>`;
        return;
      }

      const blocks = [];
      if (pepHits.length) {
        blocks.push(`<div class="sx2-search-group"><h4>الببتيدات (${pepHits.length}+ من 1,232)</h4>${pepHits.map(p =>
          `<div class="sx2-result-item" data-jump-seq="${esc(p.atlas_id)}"><span><strong>${esc(p.peptide_name)}</strong> <small style="color:#94a3b8">(${esc(p.species)})</small></span><span class="sx2-pill info">${esc(p.atlas_id)}</span></div>`
        ).join('')}</div>`);
      }
      if (spHits.length) {
        blocks.push(`<div class="sx2-search-group"><h4>أنواع العقارب (${spHits.length}+ من 147)</h4>${spHits.map(s =>
          `<div class="sx2-result-item" data-jump-section="#biogeography-explorer"><span><em>${esc(s.scientific_name)}</em> <small style="color:#94a3b8">(${esc(s.family)})</small></span><span class="sx2-pill warn">${esc(s.biogeographic_realm || 'Global')}</span></div>`
        ).join('')}</div>`);
      }
      if (tgHits.length) {
        blocks.push(`<div class="sx2-search-group"><h4>الأهداف الجزيئية (${tgHits.length} من 11)</h4>${tgHits.map(t =>
          `<div class="sx2-result-item" data-jump-section="#target-explorer"><span><strong>${esc(t.gene_symbol || t.target_id)}</strong> <small style="color:#94a3b8">${esc(t.target_name_en)}</small></span><span class="sx2-pill ok">Target</span></div>`
        ).join('')}</div>`);
      }
      if (stHits.length) {
        blocks.push(`<div class="sx2-search-group"><h4>البنى ثلاثية الأبعاد (${stHits.length} من 23)</h4>${stHits.map(st =>
          `<div class="sx2-result-item" data-jump-section="#venomlab"><span><strong>${esc(st.peptide_name)}</strong> <small style="color:#94a3b8">${esc(st.candidate_id)}</small></span><span class="sx2-pill info">3D</span></div>`
        ).join('')}</div>`);
      }
      resultsBox.innerHTML = blocks.join('');

      resultsBox.querySelectorAll('[data-jump-seq]').forEach(el => {
        el.addEventListener('click', () => {
          const aid = el.getAttribute('data-jump-seq');
          const sel = document.getElementById('sx2-seq-select');
          if (sel) {
            sel.value = aid;
            sel.dispatchEvent(new Event('change'));
          }
          document.getElementById('mod13-sequence-intel')?.scrollIntoView({ behavior: 'smooth' });
        });
      });
      resultsBox.querySelectorAll('[data-jump-section]').forEach(el => {
        el.addEventListener('click', () => {
          document.querySelector(el.getAttribute('data-jump-section'))?.scrollIntoView({ behavior: 'smooth' });
        });
      });
    };

    input.addEventListener('input', runSearch);
    clearBtn?.addEventListener('click', () => {
      input.value = '';
      resultsBox.innerHTML = '';
      resultsBox.style.display = 'none';
    });
  }

  // ==================== MOD-13: PEPTIDE SEQUENCE INTELLIGENCE ====================
  function initMod13() {
    const sel = document.getElementById('sx2-seq-select');
    const txt = document.getElementById('sx2-seq-input');
    const amidChk = document.getElementById('sx2-seq-amidated');
    const analyzeBtn = document.getElementById('sx2-seq-analyze-btn');
    const expJsonBtn = document.getElementById('sx2-seq-export-json');
    const expFastaBtn = document.getElementById('sx2-seq-export-fasta');
    const outBox = document.getElementById('sx2-seq-output');
    if (!sel || !txt || !outBox) return;

    // Populate selector with MIC-verified peptides first, then Iraqi species peptides, then first 150
    const prioritized = [
      ...state.atlas.filter(r => r.has_quantitative_mic === 'True' || r.has_quantitative_mic === true),
      ...state.atlas.filter(r => r.species === 'Androctonus crassicauda' || r.species === 'Hemiscorpius lepturus' || r.species === 'Mesobuthus eupeus').slice(0, 40)
    ];
    const seen = new Set();
    const uniqueOpts = [];
    for (const r of [...prioritized, ...state.atlas.slice(0, 120)]) {
      if (!seen.has(r.atlas_id)) {
        seen.add(r.atlas_id);
        uniqueOpts.push(r);
      }
    }
    sel.innerHTML = uniqueOpts.map(r =>
      `<option value="${esc(r.atlas_id)}">${esc(r.atlas_id)} — ${esc(r.peptide_name)} (${esc(r.species)}, ${esc(r.length_aa)} aa)</option>`
    ).join('');

    let lastReport = null;

    const runAnalysis = () => {
      const amidated = Boolean(amidChk && amidChk.checked);
      const res = analyzeSequence(txt.value, amidated);
      if (!res) {
        outBox.innerHTML = `<div class="sx2-meta-note">أدخل تسلسلاً صالحاً من الأحماض الأمينية القياسية العشرين (ACDEFGHIKLMNPQRSTVWY) لتشغيل التحليل الفيزيوكيميائي.</div>`;
        lastReport = null;
        return;
      }

      // Compute top 8 sequence homologs in atlas.json via 3-mer Jaccard similarity
      const qKmers = kmerSet(res.sequence, 3);
      const matches = [];
      for (const r of state.atlas) {
        const s = cleanSeq(r.sequence);
        if (s.length < 3) continue;
        const sim = jaccardSimilarity(qKmers, kmerSet(s, 3));
        if (sim > 0.05) matches.push({ record: r, score: sim });
      }
      matches.sort((a, b) => b.score - a.score);
      const topMatches = matches.slice(0, 8);
      lastReport = { analysis: res, top_atlas_homologs: topMatches.map(m => ({ atlas_id: m.record.atlas_id, peptide_name: m.record.peptide_name, species: m.record.species, kmer3_jaccard: Number(m.score.toFixed(3)), uniprot: m.record.uniprot_accession, pmid: m.record.primary_pmid })) };

      const aaHtml = res.sequence.split('').map((aa, idx) => {
        let cls = 'polar';
        if (aa === 'C') cls = 'cys';
        else if ('KRH'.includes(aa)) cls = 'basic';
        else if ('DE'.includes(aa)) cls = 'acidic';
        else if ('AILMFWV'.includes(aa)) cls = 'hydro';
        return `<span class="sx2-aa ${cls}" title="Pos ${idx + 1}: ${aa}">${aa}</span>`;
      }).join('');

      outBox.innerHTML = `
        <div style="display:flex;flex-wrap:wrap;gap:0.5rem;align-items:center;margin-bottom:0.6rem;">
          <span class="sx2-pill info">${esc(res.scaffold.code)}</span>
          <strong style="color:#f8fafc;">${esc(res.scaffold.label)}</strong>
          <span class="sx2-pill ${res.charge_pH74 >= 2 ? 'ok' : 'warn'}">Charge pH 7.4: ${res.charge_pH74 > 0 ? '+' : ''}${res.charge_pH74}</span>
        </div>
        <div class="sx2-seq-display" aria-label="Color-coded amino acid sequence">${aaHtml}</div>
        <div class="sx2-kpi-grid">
          <div class="sx2-kpi"><span class="sx2-kpi-label">الطول (Length)</span><span class="sx2-kpi-val">${res.length} aa</span><span class="sx2-kpi-sub">Cys: ${res.cys_count} | +:${res.basic_count} / -:${res.acidic_count}</span></div>
          <div class="sx2-kpi"><span class="sx2-kpi-label">الوزن الجزيئي (MW)</span><span class="sx2-kpi-val">${res.mw} Da</span><span class="sx2-kpi-sub">${res.amidated ? 'C-term amidated (-0.984 Da)' : 'Free C-terminus'}</span></div>
          <div class="sx2-kpi"><span class="sx2-kpi-label">نقطة التعادل (pI)</span><span class="sx2-kpi-val">${res.pI}</span><span class="sx2-kpi-sub">Charge pH 5.5: ${res.charge_pH55 > 0 ? '+' : ''}${res.charge_pH55}</span></div>
          <div class="sx2-kpi"><span class="sx2-kpi-label">GRAVY (Kyte-Doolittle)</span><span class="sx2-kpi-val">${res.gravy}</span><span class="sx2-kpi-sub">${res.gravy > 0 ? 'Hydrophobic' : 'Hydrophilic'}</span></div>
          <div class="sx2-kpi"><span class="sx2-kpi-label">العزم الكاره للماء (μH 100°)</span><span class="sx2-kpi-val">${res.hydrophobic_moment}</span><span class="sx2-kpi-sub">Eisenberg α-helix</span></div>
          <div class="sx2-kpi"><span class="sx2-kpi-label">مؤشر بومان (Boman)</span><span class="sx2-kpi-val">${res.boman_index}</span><span class="sx2-kpi-sub">Aliphatic: ${res.aliphatic_index} | Arom: ${res.aromaticity_pct}%</span></div>
        </div>
        <h4 style="margin:1rem 0 0.5rem 0;color:#67e8f9;">أقرب المتماثلات في أطلس SCORPION X (3-mer Jaccard Similarity)</h4>
        <div class="sx2-table-wrap">
          <table class="sx2-table">
            <thead><tr><th>Atlas ID</th><th>الببتيد</th><th>النوع (Species)</th><th>التشابه (3-mer)</th><th>الدليل (MIC)</th><th>UniProt / PMID</th></tr></thead>
            <tbody>
              ${topMatches.length ? topMatches.map(m => `<tr>
                <td dir="ltr">${esc(m.record.atlas_id)}</td>
                <td><strong>${esc(m.record.peptide_name)}</strong></td>
                <td><em>${esc(m.record.species)}</em></td>
                <td dir="ltr">${(m.score * 100).toFixed(1)}%</td>
                <td>${m.record.has_quantitative_mic === 'True' ? `<span class="sx2-pill ok">MIC: ${esc(m.record.lowest_mic_um)} µM</span>` : `<span class="sx2-pill warn">Untested</span>`}</td>
                <td dir="ltr">${esc(m.record.uniprot_accession || '—')} ${m.record.primary_pmid ? `· <a href="https://pubmed.ncbi.nlm.nih.gov/${encodeURIComponent(m.record.primary_pmid)}/" target="_blank" rel="noopener noreferrer" style="color:#67e8f9;">PMID:${esc(m.record.primary_pmid)}</a>` : ''}</td>
              </tr>`).join('') : '<tr><td colspan="6" style="color:#94a3b8;">لا توجد متماثلات بتشابه يتجاوز 5% في قاعدة الـ 1,232 ببتيداً.</td></tr>'}
            </tbody>
          </table>
        </div>
        <div class="sx2-meta-note">تُحسب هذه الواصفات الفيزيوكيميائية حاسوبياً (Computational Descriptors) وفق مقاييس Kyte-Doolittle وEisenberg وHenderson-Hasselbalch وIkai؛ وهي لا تعوّض القياس المخبري المباشر للفعالية الميكروبية (MIC) أو السمية الدموية (HC50).</div>
      `;
    };

    sel.addEventListener('change', () => {
      const rec = state.atlas.find(r => r.atlas_id === sel.value);
      if (rec) {
        txt.value = `>${rec.atlas_id}|${rec.peptide_name}|${rec.species}\n${rec.sequence}`;
        if (amidChk) amidChk.checked = String(rec.c_terminal_amidated).toLowerCase() === 'yes';
        runAnalysis();
      }
    });

    analyzeBtn?.addEventListener('click', runAnalysis);
    expJsonBtn?.addEventListener('click', () => {
      if (!lastReport) return;
      downloadFile('scorpionx_sequence_biophysics.json', JSON.stringify({ generated_at: new Date().toISOString(), source: 'SCORPION X v2.0 MOD-13', ...lastReport }, null, 2), 'application/json');
    });
    expFastaBtn?.addEventListener('click', () => {
      if (!lastReport) return;
      downloadFile('scorpionx_query_sequence.fasta', `>SCORPIONX_QUERY|len=${lastReport.analysis.length}|MW=${lastReport.analysis.mw}|pI=${lastReport.analysis.pI}\n${lastReport.analysis.sequence}\n`, 'text/plain');
    });

    // Trigger default selection
    if (uniqueOpts.length) {
      sel.value = uniqueOpts[0].atlas_id;
      sel.dispatchEvent(new Event('change'));
    }
  }

  // ==================== MOD-14: VENOM COMPOSITION & IRAQ/KURDISTAN FAUNA ====================
  function initMod14() {
    const compBox = document.getElementById('sx2-venom-composition');
    const iraqBox = document.getElementById('sx2-iraq-grid');
    const iraqFilterBtns = document.querySelectorAll('[data-iraq-filter]');
    if (!compBox || !iraqBox) return;

    // 1. Live Venom Composition Analytics across all 1,232 peptides
    const scaffoldCounts = {};
    const familyCounts = {};
    let naturalCount = 0, engineeredCount = 0;

    for (const r of state.atlas) {
      const seq = cleanSeq(r.sequence);
      const sc = classifyScaffold(seq).code;
      scaffoldCounts[sc] = (scaffoldCounts[sc] || 0) + 1;
      const fam = r.family || 'Unknown';
      familyCounts[fam] = (familyCounts[fam] || 0) + 1;
      if (String(r.origin).toLowerCase() === 'natural') naturalCount++;
      else engineeredCount++;
    }

    const total = state.atlas.length || 1;
    const scaffoldMeta = [
      ['NDBP', 'ببتيدات خطية بلا جسور ثنائية الكبريتيد (NDBP / 0 Cys)'],
      ['3-SS-KTx', 'سموم قصيرة بـ 3 جسور كبريتية (6 Cys / KTx-like)'],
      ['4-SS-NaTx', 'سموم طويلة بـ 4 جسور كبريتية (8 Cys / NaTx-like)'],
      ['2-SS', 'ببتيدات مدمجة بجسرين كبريتيين (4 Cys)'],
      ['3-SS-Other', 'ببتيدات طويلة بـ 6 سيستين (3-SS Longer)'],
      ['4-SS-Other', 'ببتيدات قصيرة بـ 8 سيستين (4-SS Compact)'],
      ['OTHER-CYS', 'أنماط سيستين خاصة أو جزئية (Other Cys)']
    ];

    const topFams = Object.entries(familyCounts).sort((a, b) => b[1] - a[1]).slice(0, 6);

    compBox.innerHTML = `
      <div class="sx2-grid-2">
        <div class="sx2-card">
          <h3 style="margin-top:0;color:#67e8f9;">توزيع البنية الكبريتية عبر الـ ${total.toLocaleString()} ببتيداً</h3>
          ${scaffoldMeta.map(([code, label]) => {
            const n = scaffoldCounts[code] || 0;
            const pct = ((n / total) * 100).toFixed(1);
            return `<div class="sx2-bar-row"><span>${esc(label)}</span><div class="sx2-bar-track"><div class="sx2-bar-fill" style="width:${pct}%"></div></div><span dir="ltr">${n} (${pct}%)</span></div>`;
          }).join('')}
        </div>
        <div class="sx2-card">
          <h3 style="margin-top:0;color:#fcd34d;">توزيع العائلات التصنيفية والأصل (${naturalCount} طبيعي · ${engineeredCount} مصمّم)</h3>
          ${topFams.map(([fam, n]) => {
            const pct = ((n / total) * 100).toFixed(1);
            return `<div class="sx2-bar-row"><span dir="ltr">${esc(fam)}</span><div class="sx2-bar-track"><div class="sx2-bar-fill" style="width:${pct}%"></div></div><span dir="ltr">${n} (${pct}%)</span></div>`;
          }).join('')}
          <div class="sx2-meta-note">تنبيه علمي: وفرة التسلسلات في قواعد البيانات تعكس كثافة النشر والترنسكريبتوميكس، ولا تعني بالضرورة الوفرة البروتينية الفعلية داخل السم الطبيعي.</div>
        </div>
      </div>
    `;

    // 2. Iraq, Kurdistan & Zagros Fauna Spotlight
    const renderIraq = (mode) => {
      let list = state.iraqFauna;
      if (mode === 'in_atlas') list = list.filter(x => x.in_atlas);
      else if (mode === 'gaps') list = list.filter(x => !x.in_atlas);
      else if (mode === 'critical') list = list.filter(x => x.medical_significance.includes('High'));

      iraqBox.innerHTML = list.map(sp => {
        const medCls = sp.medical_significance.includes('High') ? 'gap' : 'warn';
        const statusPill = sp.in_atlas
          ? `<span class="sx2-pill ok">في الأطلس: ${sp.atlas_peptide_count} ببتيداً</span>`
          : `<span class="sx2-pill gap">فجوة بحثية: 0 ببتيد</span>`;
        return `
          <article class="sx2-species-card">
            <div style="display:flex;justify-content:space-between;gap:0.4rem;flex-wrap:wrap;">
              ${statusPill}
              <span class="sx2-pill ${medCls}">${esc(sp.medical_significance)}</span>
            </div>
            <h4>${esc(sp.common_ar)}</h4>
            <div class="sci" dir="ltr">${esc(sp.species)} · <span style="color:#94a3b8;font-style:normal;">${esc(sp.family)}</span></div>
            <p style="margin:0.2rem 0;font-size:0.83rem;color:#cbd5e1;"><strong>التوزع في العراق وكردستان:</strong> ${esc(sp.iraq_kurdistan_distribution)}</p>
            <p style="margin:0.2rem 0;font-size:0.82rem;color:#94a3b8;"><strong>طبيعة السم:</strong> ${esc(sp.venom_profile)}</p>
            <p style="margin:0.2rem 0;font-size:0.8rem;color:#fde68a;"><strong>الأولوية البحثية:</strong> ${esc(sp.research_status)}</p>
            ${sp.in_atlas ? `<button class="sx2-btn" style="align-self:flex-start;margin-top:0.4rem;" data-inspect-species="${esc(sp.species)}">استعراض ببتيدات هذا النوع في المعمل ↓</button>` : ''}
          </article>
        `;
      }).join('');

      iraqBox.querySelectorAll('[data-inspect-species]').forEach(btn => {
        btn.addEventListener('click', () => {
          const spName = btn.getAttribute('data-inspect-species');
          const first = state.atlas.find(r => r.species === spName);
          if (first) {
            const txt = document.getElementById('sx2-seq-input');
            const amidChk = document.getElementById('sx2-seq-amidated');
            const analyzeBtn = document.getElementById('sx2-seq-analyze-btn');
            if (txt) txt.value = `>${first.atlas_id}|${first.peptide_name}|${first.species}\n${first.sequence}`;
            if (amidChk) amidChk.checked = String(first.c_terminal_amidated).toLowerCase() === 'yes';
            analyzeBtn?.click();
            document.getElementById('mod13-sequence-intel')?.scrollIntoView({ behavior: 'smooth' });
          }
        });
      });
    };

    iraqFilterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        iraqFilterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        renderIraq(btn.getAttribute('data-iraq-filter'));
      });
    });

    renderIraq('all');
  }

  // ==================== MOD-15: REPRODUCIBLE WORKBENCH & REPORT GENERATOR ====================
  function initMod15() {
    const famSel = document.getElementById('sx2-wb-family');
    const scafSel = document.getElementById('sx2-wb-scaffold');
    const evSel = document.getElementById('sx2-wb-evidence');
    const regChk = document.getElementById('sx2-wb-iraq-only');
    const maxLenInp = document.getElementById('sx2-wb-maxlen');
    const summaryBox = document.getElementById('sx2-wb-summary');
    const tableBody = document.getElementById('sx2-wb-tbody');
    const btnMd = document.getElementById('sx2-wb-export-md');
    const btnCsv = document.getElementById('sx2-wb-export-csv');
    const btnFasta = document.getElementById('sx2-wb-export-fasta');
    const btnJson = document.getElementById('sx2-wb-export-json');
    if (!famSel || !summaryBox || !tableBody) return;

    const families = Array.from(new Set(state.atlas.map(r => r.family).filter(Boolean))).sort();
    famSel.innerHTML = `<option value="ALL">جميع العائلات (${families.length})</option>` + families.map(f => `<option value="${esc(f)}">${esc(f)}</option>`).join('');

    const iraqSet = new Set(state.iraqFauna.filter(x => x.in_atlas).map(x => x.species));

    const updateCohort = () => {
      const fam = famSel.value;
      const scaf = scafSel.value;
      const ev = evSel.value;
      const iraqOnly = Boolean(regChk && regChk.checked);
      const maxLen = parseInt(maxLenInp?.value || '200', 10) || 200;

      const cohort = state.atlas.filter(r => {
        const seq = cleanSeq(r.sequence);
        if (fam !== 'ALL' && r.family !== fam) return false;
        if (scaf !== 'ALL' && classifyScaffold(seq).code !== scaf) return false;
        if (ev === 'MIC_ONLY' && r.has_quantitative_mic !== 'True' && r.has_quantitative_mic !== true) return false;
        if (ev === 'NATURAL' && String(r.origin).toLowerCase() !== 'natural') return false;
        if (iraqOnly && !iraqSet.has(r.species)) return false;
        if (seq.length > maxLen) return false;
        return true;
      });

      state.currentCohort = cohort;
      const uniqueSp = new Set(cohort.map(r => r.species).filter(Boolean)).size;
      const uniquePmids = new Set(cohort.map(r => r.primary_pmid).filter(Boolean));
      const micCount = cohort.filter(r => r.has_quantitative_mic === 'True' || r.has_quantitative_mic === true).length;
      const meanLen = cohort.length ? (cohort.reduce((acc, r) => acc + (parseInt(r.length_aa, 10) || cleanSeq(r.sequence).length), 0) / cohort.length).toFixed(1) : '0';

      summaryBox.innerHTML = `
        <div class="sx2-kpi"><span class="sx2-kpi-label">حجم العينة (Cohort)</span><span class="sx2-kpi-val">${cohort.length}</span><span class="sx2-kpi-sub">من أصل 1,232 ببتيداً</span></div>
        <div class="sx2-kpi"><span class="sx2-kpi-label">الأنواع الفريدة</span><span class="sx2-kpi-val">${uniqueSp}</span><span class="sx2-kpi-sub">Scorpion Species</span></div>
        <div class="sx2-kpi"><span class="sx2-kpi-label">متوسط الطول</span><span class="sx2-kpi-val">${meanLen} aa</span><span class="sx2-kpi-sub">Mature Sequence</span></div>
        <div class="sx2-kpi"><span class="sx2-kpi-label">سجلات MIC المقاسة</span><span class="sx2-kpi-val">${micCount}</span><span class="sx2-kpi-sub">Experimentally Verified</span></div>
        <div class="sx2-kpi"><span class="sx2-kpi-label">المراجع الفريدة (PMID)</span><span class="sx2-kpi-val">${uniquePmids.size}</span><span class="sx2-kpi-sub">Traceable Citations</span></div>
      `;

      const preview = cohort.slice(0, 15);
      tableBody.innerHTML = preview.length ? preview.map(r => {
        const sc = classifyScaffold(cleanSeq(r.sequence));
        return `<tr>
          <td dir="ltr">${esc(r.atlas_id)}</td>
          <td><strong>${esc(r.peptide_name)}</strong></td>
          <td><em>${esc(r.species)}</em></td>
          <td dir="ltr">${esc(sc.code)} (${sc.cys}C)</td>
          <td dir="ltr">${esc(r.length_aa)} aa</td>
          <td>${r.has_quantitative_mic === 'True' ? `<span class="sx2-pill ok">MIC ${esc(r.lowest_mic_um)} µM</span>` : `<span class="sx2-pill warn">Background</span>`}</td>
          <td dir="ltr">${esc(r.primary_pmid || '—')}</td>
        </tr>`;
      }).join('') : '<tr><td colspan="7" style="color:#94a3b8;">لا توجد سجلات تطابق الفلاتر المختارة.</td></tr>';
    };

    [famSel, scafSel, evSel, regChk, maxLenInp].forEach(el => el?.addEventListener('change', updateCohort));

    btnMd?.addEventListener('click', () => {
      const c = state.currentCohort;
      const pmids = Array.from(new Set(c.map(r => r.primary_pmid).filter(Boolean))).slice(0, 30);
      const md = [
        '# SCORPION X v2.0 — Reproducible Research Cohort Report',
        `- **Generated:** ${new Date().toISOString()}`,
        `- **Platform:** ScorpionAI Peptide Atlas (SCORPION X v2.0)`,
        `- **Filters:** Family=${famSel.value}, Scaffold=${scafSel.value}, Evidence=${evSel.value}, Iraq/ME=${Boolean(regChk?.checked)}, MaxLength=${maxLenInp?.value}aa`,
        `- **Selected Records:** ${c.length} peptides across ${new Set(c.map(r => r.species)).size} species`,
        '',
        '## Selected Cohort Sample (First 25 Records)',
        '| Atlas ID | Peptide | Species | Family | Length (aa) | Quantitative MIC | Primary PMID |',
        '|---|---|---|---|---:|---|---|',
        ...c.slice(0, 25).map(r => `| ${r.atlas_id} | ${r.peptide_name} | *${r.species}* | ${r.family} | ${r.length_aa} | ${r.has_quantitative_mic === 'True' ? r.lowest_mic_um + ' µM' : 'Untested'} | ${r.primary_pmid || 'N/A'} |`),
        '',
        '## Traceable PubMed Citations (Sample)',
        ...pmids.map(p => `- https://pubmed.ncbi.nlm.nih.gov/${p}/`),
        '',
        '## Scientific Limitations',
        'Records marked as Untested represent natural scorpion venom sequences lacking verified quantitative antimicrobial MIC assays in this curated release. Computational properties do not substitute for wet-lab MIC and HC50 hemolysis validation.'
      ].join('\n');
      downloadFile('scorpionx_cohort_report.md', md, 'text/markdown');
    });

    btnCsv?.addEventListener('click', () => {
      const header = ['atlas_id', 'peptide_name', 'species', 'family', 'origin', 'length_aa', 'has_quantitative_mic', 'lowest_mic_um', 'uniprot_accession', 'primary_pmid', 'primary_doi', 'sequence'];
      const rows = [header.join(','), ...state.currentCohort.map(r => header.map(k => `"${String(r[k] ?? '').replace(/"/g, '""')}"`).join(','))];
      downloadFile('scorpionx_cohort.csv', rows.join('\n'), 'text/csv');
    });

    btnFasta?.addEventListener('click', () => {
      const fasta = state.currentCohort.map(r => `>${r.atlas_id}|${r.peptide_name}|${r.species}|MIC=${r.lowest_mic_um || 'NA'}\n${cleanSeq(r.sequence)}`).join('\n');
      downloadFile('scorpionx_cohort.fasta', fasta + '\n', 'text/plain');
    });

    btnJson?.addEventListener('click', () => {
      const bundle = {
        provenance: {
          platform: 'SCORPION X v2.0',
          generated_at: new Date().toISOString(),
          source_file: 'data/atlas.json',
          filters: { family: famSel.value, scaffold: scafSel.value, evidence: evSel.value, iraq_only: Boolean(regChk?.checked), max_length: maxLenInp?.value }
        },
        count: state.currentCohort.length,
        records: state.currentCohort
      };
      downloadFile('scorpionx_cohort_provenance.json', JSON.stringify(bundle, null, 2), 'application/json');
    });

    updateCohort();
  }

  async function boot() {
    try {
      await loadAllData();
      initGlobalSearch();
      initMod13();
      initMod14();
      initMod15();
    } catch (err) {
      console.error('[SCORPION X 2.0] Expansion boot error:', err);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
