/**
 * SCORPION X 4.0 — Universal Biological Intelligence & Discovery Ecosystem
 * Powers:
 *  - MOD-21: Peptide Fragmentation Intelligence (Theoretical CID/HCD b/y MS/MS Ion Engine)
 *  - MOD-22: Protein Folding, CSαβ Motif, Chou-Fasman & SVG Helical Wheel Studio
 *  - MOD-23: Universal Research Graph (Interactive Subgraph + JSON-LD / GraphML Export)
 *  - MOD-24: Active Learning Experiment Prioritizer & Literature Surveillance Builder
 *  - MOD-25: Global Scientific Data Exchange (Darwin Core / BioSchemas JSON-LD) & v4.0 Matrix
 */
(function () {
  'use strict';

  const esc = (s) => (window.ScorpionSecurity ? window.ScorpionSecurity.escapeHTML(s) : String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));

  const MONO_AA = {
    A: 71.03711, R: 156.10111, N: 114.04293, D: 115.02694, C: 103.00919,
    E: 129.04259, Q: 128.05858, G: 57.02146, H: 137.05891, I: 113.08406,
    L: 113.08406, K: 128.09496, M: 131.04049, F: 147.06841, P: 97.05276,
    S: 87.03203, T: 101.04768, W: 186.07931, Y: 163.06333, V: 99.06841
  };
  const H2O = 18.01056;
  const PROTON = 1.007276;

  // Chou-Fasman secondary structure propensities (Pa: alpha-helix, Pb: beta-sheet, Pt: turn)
  const CF = {
    A: [1.42, 0.83, 0.66], R: [0.98, 0.93, 0.95], N: [0.67, 0.89, 1.56], D: [1.01, 0.54, 1.46],
    C: [0.70, 1.19, 1.19], E: [1.51, 0.37, 0.74], Q: [1.11, 1.10, 0.98], G: [0.57, 0.75, 1.56],
    H: [1.00, 0.87, 0.95], I: [1.08, 1.60, 0.47], L: [1.21, 1.30, 0.59], K: [1.16, 0.74, 1.01],
    M: [1.45, 1.05, 0.60], F: [1.13, 1.38, 0.60], P: [0.57, 0.55, 1.52], S: [0.77, 0.75, 1.43],
    T: [0.83, 1.19, 0.96], W: [1.08, 1.37, 0.96], Y: [0.69, 1.47, 1.14], V: [1.06, 1.70, 0.50]
  };

  const cleanSeq = (raw) => String(raw || '').split(/\r?\n/).filter(l => !l.trim().startsWith('>')).join('').toUpperCase().replace(/[^ACDEFGHIKLMNPQRSTVWY]/g, '');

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

  const db = { atlas: [], species: [], structures: [], targets: [], rels: [], gaps: [], xai: [], iraq: [], v4manifest: null };

  async function loadAll() {
    const fj = async (p) => { const r = await fetch(p); if (!r.ok) throw new Error(p); return r.json(); };
    const [atlas, species, structs, targets, rels, gaps, xai, iraq, v4manifest] = await Promise.all([
      fj('data/atlas.json'),
      fj('data/species_taxonomy_registry.json'),
      fj('data/structure_registry.json'),
      fj('data/target_registry.json'),
      fj('data/peptide_target_relationships.json'),
      fj('data/research_gaps.json'),
      fj('data/candidate_xai_explanations.json'),
      fj('data/iraq_kurdistan_scorpions.json'),
      fj('data/v4_manifest.json')
    ]);
    db.atlas = atlas || [];
    db.species = species || [];
    db.structures = (structs && structs.registry) ? structs.registry : [];
    db.targets = targets || [];
    db.rels = rels || [];
    db.gaps = gaps || [];
    db.xai = xai || [];
    db.iraq = (iraq && iraq.species) ? iraq.species : [];
    db.v4manifest = v4manifest || {};
  }

  // ==================== MOD-21: PEPTIDE FRAGMENTATION INTELLIGENCE (b/y IONS) ====================
  function initMod21() {
    const inp = document.getElementById('sx4-frag-seq');
    const amid = document.getElementById('sx4-frag-amid');
    const btn = document.getElementById('sx4-frag-run');
    const expCsv = document.getElementById('sx4-frag-csv');
    const out = document.getElementById('sx4-frag-out');
    if (!inp || !out) return;

    let lastIons = [];

    const computeFragments = () => {
      const seq = cleanSeq(inp.value);
      if (seq.length < 2) {
        out.innerHTML = '<div class="sx2-meta-note">أدخل تسلسلاً لا يقل عن حمضين أمينيين لحساب سلسلة أيونات b و y.</div>';
        lastIons = [];
        return;
      }
      const isAmid = Boolean(amid && amid.checked);
      const cTermMod = isAmid ? -0.984016 : 0;
      const n = seq.length;
      const rows = [];
      let prefixMass = 0;
      let totalResMass = 0;
      for (const aa of seq) totalResMass += MONO_AA[aa] || 110;

      for (let i = 1; i <= n; i++) {
        const aa = seq[i - 1];
        prefixMass += MONO_AA[aa] || 110;
        const suffixMass = totalResMass - (prefixMass - (MONO_AA[aa] || 110));
        const b1 = prefixMass + PROTON;
        const b2 = (prefixMass + 2 * PROTON) / 2;
        const yIdx = n - i + 1;
        const yNeutral = suffixMass + H2O + cTermMod;
        const y1 = yNeutral + PROTON;
        const y2 = (yNeutral + 2 * PROTON) / 2;
        rows.push({ pos: i, aa, b_ion: `b${i}`, b1, b2, y_ion: `y${yIdx}`, y1, y2 });
      }
      lastIons = rows;

      out.innerHTML = `
        <div class="sx2-table-wrap" style="max-height:360px;overflow-y:auto;">
          <table class="sx2-table">
            <thead><tr><th>#</th><th>الحمض</th><th>b-ion</th><th>b<sup>+</sup> (m/z)</th><th>b<sup>2+</sup> (m/z)</th><th>y-ion</th><th>y<sup>+</sup> (m/z)</th><th>y<sup>2+</sup> (m/z)</th></tr></thead>
            <tbody>
              ${rows.map(r => `<tr>
                <td dir="ltr">${r.pos}</td>
                <td dir="ltr"><strong>${esc(r.aa)}</strong></td>
                <td dir="ltr" style="color:#67e8f9;">${r.b_ion}</td>
                <td dir="ltr">${r.b1.toFixed(4)}</td>
                <td dir="ltr">${r.b2.toFixed(4)}</td>
                <td dir="ltr" style="color:#fcd34d;">${r.y_ion}</td>
                <td dir="ltr">${r.y1.toFixed(4)}</td>
                <td dir="ltr">${r.y2.toFixed(4)}</td>
              </tr>`).join('')}
            </tbody>
          </table>
        </div>
        <div class="sx2-meta-note">التصنيف العلمي: <strong>THEORETICAL CID/HCD FRAGMENTATION (Tier B Computational)</strong> — أيونات b و y أحادية وثنائية الشحنة محسوبة بالكتل أحادية النظائر لتسهيل مطابقة أطياف LC-MS/MS التجريبية.</div>
      `;
    };

    btn?.addEventListener('click', computeFragments);
    expCsv?.addEventListener('click', () => {
      if (!lastIons.length) return;
      const csv = ['pos,aa,b_ion,b1_mz,b2_mz,y_ion,y1_mz,y2_mz', ...lastIons.map(r => `${r.pos},${r.aa},${r.b_ion},${r.b1.toFixed(4)},${r.b2.toFixed(4)},${r.y_ion},${r.y1.toFixed(4)},${r.y2.toFixed(4)}`)].join('\n');
      downloadFile('scorpionx_msms_by_ions.csv', csv, 'text/csv');
    });
    computeFragments();
  }

  // ==================== MOD-22: FOLDING, CSαβ MOTIF & SVG HELICAL WHEEL ====================
  function initMod22() {
    const sel = document.getElementById('sx4-fold-select');
    const out = document.getElementById('sx4-fold-out');
    if (!sel || !out) return;

    const subset = [
      ...db.atlas.filter(r => r.has_quantitative_mic === 'True'),
      ...db.atlas.filter(r => (r.sequence || '').includes('C')).slice(0, 40)
    ];
    const seen = new Set();
    const opts = [];
    for (const r of subset) {
      if (!seen.has(r.atlas_id)) { seen.add(r.atlas_id); opts.push(r); }
    }
    sel.innerHTML = opts.map(r => `<option value="${esc(r.atlas_id)}">${esc(r.atlas_id)} · ${esc(r.peptide_name)} (${esc(r.species)})</option>`).join('');

    const buildHelicalWheelSVG = (seq) => {
      const wSeq = seq.slice(0, 18); // First 18 residues = 5 complete alpha-helical turns
      const cx = 130, cy = 130, r = 92;
      let lines = '', nodes = '';
      let prev = null;
      for (let i = 0; i < wSeq.length; i++) {
        const aa = wSeq[i];
        const angle = ((i * 100 - 90) * Math.PI) / 180;
        const x = cx + r * Math.cos(angle);
        const y = cy + r * Math.sin(angle);
        if (prev) lines += `<line x1="${prev.x.toFixed(1)}" y1="${prev.y.toFixed(1)}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="rgba(148,163,184,0.35)" stroke-width="1.2"/>`;
        let fill = '#22d3ee';
        if (aa === 'C') fill = '#facc15';
        else if ('KRH'.includes(aa)) fill = '#60a5fa';
        else if ('DE'.includes(aa)) fill = '#f87171';
        else if ('AILMFWV'.includes(aa)) fill = '#f59e0b';
        nodes += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="13" fill="${fill}" stroke="#0b1117" stroke-width="1.5"/>` +
                 `<text x="${x.toFixed(1)}" y="${(y + 4).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="700" fill="#0b1117">${aa}${i + 1}</text>`;
        prev = { x, y };
      }
      return `<svg viewBox="0 0 260 260" width="240" height="240" role="img" aria-label="Schiffer-Edmundson alpha-helical wheel projection" style="background:rgba(0,0,0,0.35);border-radius:12px;border:1px solid rgba(255,255,255,0.1);">${lines}${nodes}</svg>`;
    };

    const renderFold = () => {
      const pep = db.atlas.find(r => r.atlas_id === sel.value);
      if (!pep) return;
      const seq = cleanSeq(pep.sequence);
      let pa = 0, pb = 0, pt = 0;
      for (const aa of seq) {
        const v = CF[aa] || [1, 1, 1];
        pa += v[0]; pb += v[1]; pt += v[2];
      }
      const n = seq.length || 1;
      pa /= n; pb /= n; pt /= n;

      const hasCSab = /C.{2,12}C.{3}C.{4,16}C.{1,10}C.C/.test(seq);
      const trypsinSites = (seq.match(/[KR](?!P)/g) || []).length;
      const chymoSites = (seq.match(/[FWY](?!P)/g) || []).length;
      const cysCount = (seq.match(/C/g) || []).length;
      const foldClass = hasCSab ? 'CSαβ Cysteine-Stabilized Motif Detected' : (cysCount === 0 && pa >= 1.05 ? 'Amphipathic α-Helical NDBP Candidate' : 'Mixed / Loop-Rich Structural Propensity');

      out.innerHTML = `
        <div class="sx2-grid-2" style="align-items:center;">
          <div>
            <div style="margin-bottom:0.75rem;"><span class="sx2-pill ${hasCSab ? 'ok' : 'info'}">${esc(foldClass)}</span></div>
            <div class="sx2-kpi-grid">
              <div class="sx2-kpi"><span class="sx2-kpi-label">ميل حلزون ألفا (Chou-Fasman Pα)</span><span class="sx2-kpi-val">${pa.toFixed(2)}</span><span class="sx2-kpi-sub">${pa >= 1.05 ? 'Helix-favoring' : 'Moderate/Low'}</span></div>
              <div class="sx2-kpi"><span class="sx2-kpi-label">ميل صفائح بيتا (Pβ)</span><span class="sx2-kpi-val">${pb.toFixed(2)}</span><span class="sx2-kpi-sub">${pb >= 1.05 ? 'Sheet-favoring' : 'Moderate/Low'}</span></div>
              <div class="sx2-kpi"><span class="sx2-kpi-label">ميل الالتفافات (Pturn)</span><span class="sx2-kpi-val">${pt.toFixed(2)}</span><span class="sx2-kpi-sub">Loop propensity</span></div>
              <div class="sx2-kpi"><span class="sx2-kpi-label">مواقع قص الإنزيمات (Protease)</span><span class="sx2-kpi-val">${trypsinSites}T / ${chymoSites}C</span><span class="sx2-kpi-sub">Trypsin (K/R) · Chymotrypsin (F/W/Y)</span></div>
            </div>
            <p style="font-size:0.82rem;color:#94a3b8;line-height:1.65;">
              <strong>نمط السيستين:</strong> ${cysCount} بقايا سيستين (${hasCSab ? 'يطابق النمط الكلاسيكي C...CXXXC...C...CXC للسموم المستقرة حرارياً' : 'لا يطابق النمط القياسي CSαβ'}).
            </p>
          </div>
          <div style="display:flex;flex-direction:column;align-items:center;gap:0.5rem;">
            ${buildHelicalWheelSVG(seq)}
            <small style="color:#94a3b8;font-size:0.76rem;">إسقاط العجلة الحلزونية (أول 18 حمضاً بزاوية 100°): كاره للماء (برتقالي) · قاعدي (أزرق) · سيستين (أصفر)</small>
          </div>
        </div>
      `;
    };

    sel.addEventListener('change', renderFold);
    renderFold();
  }

  // ==================== MOD-23: UNIVERSAL RESEARCH GRAPH & JSON-LD / GRAPHML EXPORT ====================
  function initMod23() {
    const sel = document.getElementById('sx4-ug-species');
    const svgBox = document.getElementById('sx4-ug-svg');
    const expJsonLd = document.getElementById('sx4-ug-jsonld');
    const expGraphMl = document.getElementById('sx4-ug-graphml');
    if (!sel || !svgBox) return;

    const spCounts = {};
    for (const r of db.atlas) if (r.species) spCounts[r.species] = (spCounts[r.species] || 0) + 1;
    const topSpecies = Object.entries(spCounts).sort((a, b) => b[1] - a[1]).slice(0, 40);
    sel.innerHTML = topSpecies.map(([sp, n]) => `<option value="${esc(sp)}">${esc(sp)} (${n} peptides)</option>`).join('');

    const renderSubgraph = () => {
      const sp = sel.value;
      const peps = db.atlas.filter(r => r.species === sp);
      const spObj = db.species.find(s => s.scientific_name === sp);
      const samplePeps = peps.slice(0, 6);
      const pmids = Array.from(new Set(peps.map(r => r.primary_pmid).filter(Boolean))).slice(0, 4);
      const fam = peps[0]?.family || 'Buthidae';

      // Build clean layered SVG knowledge subgraph
      const W = 720, H = 290;
      const nodes = [
        { id: 'fam', label: fam, x: 95, y: 145, color: '#f59e0b', sub: 'Family (Tier C)' },
        { id: 'sp', label: sp.slice(0, 22), x: 265, y: 145, color: '#06b6d4', sub: `${peps.length} Peptides` }
      ];
      const edges = [['fam', 'sp']];

      samplePeps.forEach((p, idx) => {
        const py = 38 + idx * 42;
        const nid = `p${idx}`;
        nodes.push({ id: nid, label: `${p.peptide_name}`.slice(0, 18), x: 465, y: py, color: p.has_quantitative_mic === 'True' ? '#10b981' : '#64748b', sub: p.has_quantitative_mic === 'True' ? 'MIC Tier A' : 'Tier C' });
        edges.push(['sp', nid]);
      });

      pmids.forEach((pm, idx) => {
        const my = 55 + idx * 60;
        const nid = `m${idx}`;
        nodes.push({ id: nid, label: `PMID:${pm}`, x: 645, y: my, color: '#a78bfa', sub: 'PubMed' });
        if (samplePeps[idx]) edges.push([`p${idx}`, nid]);
      });

      const nodeMap = Object.fromEntries(nodes.map(n => [n.id, n]));
      const edgeSvg = edges.map(([a, b]) => `<line x1="${nodeMap[a].x}" y1="${nodeMap[a].y}" x2="${nodeMap[b].x}" y2="${nodeMap[b].y}" stroke="rgba(148,163,184,0.4)" stroke-width="1.5"/>`).join('');
      const nodeSvg = nodes.map(n => `
        <g transform="translate(${n.x},${n.y})">
          <rect x="-66" y="-16" width="132" height="32" rx="8" fill="#0f1720" stroke="${n.color}" stroke-width="1.6"/>
          <text y="-1" text-anchor="middle" fill="#f8fafc" font-size="10.5" font-weight="700">${esc(n.label)}</text>
          <text y="11" text-anchor="middle" fill="${n.color}" font-size="8.5">${esc(n.sub)}</text>
        </g>`).join('');

      svgBox.innerHTML = `
        <div style="overflow-x:auto;"><svg viewBox="0 0 ${W} ${H}" style="width:100%;max-width:${W}px;height:auto;background:rgba(0,0,0,0.35);border-radius:12px;border:1px solid rgba(255,255,255,0.08);">${edgeSvg}${nodeSvg}</svg></div>
        <p style="font-size:0.82rem;color:#94a3b8;margin:0.65rem 0 0 0;">
          الشبكة الكونية الكاملة تربط <strong>${db.species.length} نوعاً</strong> ← <strong>${db.atlas.length} ببتيداً</strong> ← <strong>${db.structures.length} بنية 3D</strong> ← <strong>${db.targets.length} هدفاً جزيئياً</strong> ← <strong>${db.gaps.length} سجل فجوة</strong>. (${spObj ? esc(spObj.biogeographic_realm) : 'Global'})
        </p>
      `;
    };

    sel.addEventListener('change', renderSubgraph);
    expJsonLd?.addEventListener('click', () => {
      const jsonld = {
        '@context': 'https://schema.org/',
        '@type': 'Dataset',
        name: 'SCORPION X v4.0 Universal Scorpion Venom Research Graph',
        version: '4.0.0',
        creator: { '@type': 'Person', name: 'Mustafa Farid Yahya', affiliation: 'Salahaddin University-Erbil' },
        distribution: [
          { '@type': 'DataDownload', contentUrl: 'data/atlas.json', encodingFormat: 'application/json' },
          { '@type': 'DataDownload', contentUrl: 'data/species_taxonomy_registry.json', encodingFormat: 'application/json' }
        ],
        variableMeasured: ['Peptide Sequence', 'Quantitative MIC (µM)', 'Biogeographic Coordinates', 'C-terminal Amidation']
      };
      downloadFile('scorpionx_v4_universal_graph.jsonld', JSON.stringify(jsonld, null, 2), 'application/ld+json');
    });

    expGraphMl?.addEventListener('click', () => {
      const sp = sel.value;
      const peps = db.atlas.filter(r => r.species === sp).slice(0, 50);
      const lines = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<graphml xmlns="http://graphml.graphdrawing.org/xmlns">',
        '  <graph id="SCORPION_X_V4" edgedefault="directed">',
        `    <node id="${esc(sp)}"/>`,
        ...peps.map(p => `    <node id="${esc(p.atlas_id)}"/><edge source="${esc(sp)}" target="${esc(p.atlas_id)}"/>`),
        '  </graph>',
        '</graphml>'
      ];
      downloadFile(`scorpionx_${sp.replace(/\s+/g, '_')}.graphml`, lines.join('\n'), 'application/xml');
    });

    renderSubgraph();
  }

  // ==================== MOD-24: ACTIVE LEARNING & LITERATURE SURVEILLANCE ====================
  function initMod24() {
    const alBox = document.getElementById('sx4-al-table');
    const survInp = document.getElementById('sx4-surv-query');
    const survOut = document.getElementById('sx4-surv-links');
    const regBtn = document.getElementById('sx4-assay-template-btn');
    if (!alBox || !survOut) return;

    // Active Learning: Rank candidates by Uncertainty (|p - 0.5| smallest) & High-Value Missing HC50
    const ranked = db.xai.map(x => {
      const p = Number(x.pu_probability ?? x.predicted_probability ?? x.score ?? 0.5);
      const uncertainty = 1 - Math.abs(p - 0.5) * 2; // 1.0 = max uncertainty at p=0.5
      return { ...x, p, uncertainty };
    }).sort((a, b) => b.uncertainty - a.uncertainty).slice(0, 8);

    alBox.innerHTML = `<div class="sx2-table-wrap"><table class="sx2-table">
      <thead><tr><th>المرشح</th><th>الببتيد</th><th>احتمال PU</th><th>قيمة المعلومة (Uncertainty)</th><th>التجربة المقترحة لتقليل عدم اليقين</th></tr></thead>
      <tbody>${ranked.map(r => `<tr>
        <td dir="ltr">${esc(r.candidate_id || r.atlas_id || '—')}</td>
        <td><strong>${esc(r.peptide_name || '—')}</strong></td>
        <td dir="ltr">${r.p.toFixed(3)}</td>
        <td dir="ltr"><span class="sx2-pill warn">${(r.uncertainty * 100).toFixed(1)}%</span></td>
        <td>مقايسة MIC معيارية + منحنى تحلل دموي HC50</td>
      </tr>`).join('')}</tbody>
    </table></div>`;

    const updateSurv = () => {
      const q = (survInp?.value || 'Androctonus crassicauda antimicrobial peptide').trim();
      const enc = encodeURIComponent(q);
      survOut.innerHTML = `
        <div style="display:flex;flex-wrap:wrap;gap:0.6rem;margin-top:0.65rem;">
          <a class="sx2-btn" style="text-decoration:none;" href="https://pubmed.ncbi.nlm.nih.gov/?term=${enc}&sort=date" target="_blank" rel="noopener noreferrer">PubMed (الأحدث أولاً) ↗</a>
          <a class="sx2-btn" style="text-decoration:none;" href="https://europepmc.org/search?query=${enc}&sortBy=FIRST_PDATE_D+desc" target="_blank" rel="noopener noreferrer">Europe PMC ↗</a>
          <a class="sx2-btn gold" style="text-decoration:none;" href="https://api.openalex.org/works?search=${enc}&sort=publication_date:desc" target="_blank" rel="noopener noreferrer">OpenAlex JSON API ↗</a>
          <a class="sx2-btn" style="text-decoration:none;" href="https://api.crossref.org/works?query=${enc}&sort=published&order=desc&rows=10" target="_blank" rel="noopener noreferrer">Crossref DOI API ↗</a>
        </div>
        <p style="font-size:0.8rem;color:#94a3b8;margin:0.6rem 0 0 0;">حوكمة المراقبة الذاتية: لا تُنشر أي نتائج جديدة تلقائياً داخل الأطلس قبل المراجعة البشرية والتحقق من الـ PMID/DOI.</p>
      `;
    };
    survInp?.addEventListener('input', updateSurv);
    updateSurv();

    regBtn?.addEventListener('click', () => {
      const tpl = {
        registry_schema: 'SCORPION_X_EXPERIMENTAL_ASSAY_V4',
        institution: 'Salahaddin University-Erbil (or Partner Laboratory)',
        investigator: 'Mustafa Farid Yahya',
        peptide_atlas_id: 'SCA-XXXX',
        species: 'Androctonus crassicauda',
        assay_type: 'Broth Microdilution MIC + Human Erythrocyte Hemolysis (HC50)',
        medium: 'Mueller-Hinton Broth (MHB)',
        target_pathogen: 'Staphylococcus aureus ATCC 25923',
        measured_mic_um: null,
        measured_hc50_um: null,
        selectivity_index_si: null,
        validation_status: 'PRE_REGISTERED_TEMPLATE'
      };
      downloadFile('scorpionx_wetlab_assay_template.json', JSON.stringify(tpl, null, 2), 'application/json');
    });
  }

  // ==================== MOD-25: GLOBAL DATA EXCHANGE & v4.0 IMPLEMENTATION MATRIX ====================
  function initMod25() {
    const dwcBtn = document.getElementById('sx4-export-dwc');
    const matrixBox = document.getElementById('sx4-v4-matrix');
    if (!matrixBox) return;

    dwcBtn?.addEventListener('click', () => {
      const cols = ['occurrenceID', 'scientificName', 'family', 'genus', 'decimalLatitude', 'decimalLongitude', 'countryCode', 'basisOfRecord'];
      const rows = [
        cols.join('\t'),
        ...db.species.map(s => [
          s.species_id || '',
          s.scientific_name || '',
          s.family || '',
          s.genus || '',
          s.latitude ?? '',
          s.longitude ?? '',
          Array.isArray(s.native_countries) ? s.native_countries.join('|') : '',
          s.is_exact_point ? 'PreservedSpecimen' : 'LiteratureOccurrence'
        ].join('\t'))
      ];
      downloadFile('scorpionx_v4_darwin_core.tsv', rows.join('\n'), 'text/tab-separated-values');
    });

    const rows = (db.v4manifest && db.v4manifest.v4_implementation_matrix) ? db.v4manifest.v4_implementation_matrix : [];
    matrixBox.innerHTML = `<div class="sx2-table-wrap"><table class="sx2-table">
      <thead><tr><th>المجال / النظام المطلوب</th><th>الوحدة</th><th>الحالة المدققة</th><th>التوضيح العلمي ومتطلبات البيانات</th></tr></thead>
      <tbody>${rows.map(r => {
        const cls = r.status.startsWith('IMPLEMENTED') ? 'ok' : (r.status === 'REUSED_EXISTING' ? 'info' : 'gap');
        return `<tr>
          <td><strong>${esc(r.domain)}</strong></td>
          <td dir="ltr">${esc(r.module)}</td>
          <td><span class="sx2-pill ${cls}">${esc(r.status)}</span></td>
          <td style="font-size:0.82rem;color:#cbd5e1;">${esc(r.notes)}</td>
        </tr>`;
      }).join('')}</tbody>
    </table></div>`;
  }

  async function bootV4() {
    try {
      await loadAll();
      initMod21();
      initMod22();
      initMod23();
      initMod24();
      initMod25();
    } catch (err) {
      console.error('[SCORPION X 4.0] Ecosystem boot error:', err);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootV4);
  } else {
    bootV4();
  }
})();
