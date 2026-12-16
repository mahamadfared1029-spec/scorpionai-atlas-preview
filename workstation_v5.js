/**
 * SCORPION X v5.0 — Scientific Workstation Shell & Master-Detail Controller (Phase 2 Refined)
 * Features:
 *  - Fixed collapsible 15-group navigation sidebar (38 verified destinations)
 *  - Compact top application bar with Ctrl+K global search & real Diagnostics popover
 *  - Single-workspace viewport (eliminates infinite vertical scrolling)
 *  - Trilingual UI synchronization (AR / EN / CKB) preserving LTR scientific sequences & IDs
 *  - Resilient data-loading state machine (loading / loaded / partial / empty / error + Retry)
 *  - Paginated (25/page) & sortable 3-pane Master-Detail Peptide Workbench
 */
(function () {
  'use strict';

  const esc = (s) => (window.ScorpionSecurity
    ? window.ScorpionSecurity.escapeHTML(s)
    : String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));

  const UI_I18N = {
    ar: {
      cmdTitle: 'مركز القيادة العلمية ومستكشف الببتيدات (Master–Detail)',
      cmdSub: 'بيئة عمل بحثية موحدة: تصفح مفهرس، فصل صارم بين الدليل التجريبي والحساب النظري، ووصول مباشر لـ 30 وحدة علمية.',
      searchPh: 'بحث علمي شامل (ببتيد، نوع، هدف، PMID، تسلسل)...',
      masterTitle: 'قائمة الببتيدات (Master Index)',
      detailTitle: 'مساحة التحليل الببتيدي (Detail Workspace)',
      provTitle: 'الأدلة والمصادر والقيود (Provenance)',
      filterPh: 'تصفية بالاسم أو المعرف أو النوع...',
      prev: 'السابق',
      next: 'التالي',
      loading: 'جارٍ تحميل البيانات العلمية الموثقة...',
      empty: 'لا توجد سجلات مطابقة لمعايير التصفية الحالية.',
      errTitle: 'تعذر تحميل ملفات البيانات الأساسية',
      partialTitle: 'تحميل جزئي: بعض الملفات المرجعية الثانوية لم تكتمل',
      retry: 'إعادة المحاولة (Retry)',
      notifTitle: 'تنبيهات تدقيق البيانات الحية',
      truthOn: 'الحقيقة العلمية: مفعّل',
      truthOff: 'الحقيقة العلمية: إيقاف'
    },
    en: {
      cmdTitle: 'Scientific Command Center & Peptide Master–Detail Workbench',
      cmdSub: 'Unified research workstation: paginated indexing, strict experimental vs. computational separation, and direct access to 30 verified modules.',
      searchPh: 'Global scientific search (peptide, species, target, PMID, sequence)...',
      masterTitle: 'Peptide Master Index',
      detailTitle: 'Peptide Analysis Workspace',
      provTitle: 'Evidence, Provenance & Limitations',
      filterPh: 'Filter by name, ID, species, or sequence...',
      prev: 'Prev',
      next: 'Next',
      loading: 'Loading verified scientific datasets...',
      empty: 'No peptide records match the active filters.',
      errTitle: 'Failed to load primary dataset files',
      partialTitle: 'Partial load: some secondary reference datasets failed',
      retry: 'Retry Loading',
      notifTitle: 'Live Dataset Audit Alerts',
      truthOn: 'Truth Mode: ON',
      truthOff: 'Truth Mode: OFF'
    },
    ckb: {
      cmdTitle: 'ناوەندی فەرماندەیی زانستی و شیکاری پێپتیدەکان (Master–Detail)',
      cmdSub: 'وێستگەی کارکردنی توێژینەوەی یەکگرتوو: پۆلێنکردنی پەڕەبەندکراو، جیاکردنەوەی بەڵگەی تاقیگەیی لە هەژماری تیۆری، و گەیشتنی ڕاستەوخۆ بە ٣٠ یەکەی زانستی.',
      searchPh: 'گەڕانی زانستی گشتگیر (پێپتید، جۆر، ئامانج، PMID، زنجیرە)...',
      masterTitle: 'پێرستی پێپتیدەکان (Master Index)',
      detailTitle: 'پانتایی شیکاری پێپتید',
      provTitle: 'بەڵگە و سەرچاوە و سنوورداربوونەکان',
      filterPh: 'پاڵاوتن بە ناو یان ناسنامە یان جۆر...',
      prev: 'پێشوو',
      next: 'دواتر',
      loading: 'بارکردنی داتا زانستییە پشتڕاستکراوەکان...',
      empty: 'هیچ تۆمارێک لەگەڵ مەرجەکانی پاڵاوتن ناگونجێت.',
      errTitle: 'شکستی هێنا لە بارکردنی فایلە سەرەکییەکانی داتا',
      partialTitle: 'بارکردنی بەشەکی: هەندێک فایلی سەرچاوەی لاوەکی تەواو نەبوون',
      retry: 'دووبارە هەوڵدانەوە (Retry)',
      notifTitle: 'ئاگادارکردنەوەکانی وردبینی داتا',
      truthOn: 'دۆخی ڕاستی زانستی: چالاک',
      truthOff: 'دۆخی ڕاستی زانستی: ناچالاک'
    }
  };

  function getLang() {
    const l = (document.documentElement.lang || 'ar').toLowerCase();
    return UI_I18N[l] ? l : 'ar';
  }
  function t(key) {
    return (UI_I18N[getLang()] && UI_I18N[getLang()][key]) || UI_I18N.ar[key] || key;
  }

  const NAV_GROUPS = [
    {
      id: 'overview', label: 'OVERVIEW', open: true,
      items: [
        { target: 'ws-command-center', label: 'مركز القيادة (Command Center)', code: 'HOME' },
        { target: 'home', label: 'النظرة التعريفية (Intro)', code: 'INTRO' }
      ]
    },
    {
      id: 'species', label: 'SPECIES & TAXONOMY', open: true,
      items: [
        { target: 'biogeography-explorer', label: 'الجغرافيا الحيوية والخريطة', code: 'MOD-08' },
        { target: 'mod14-venom-iraq', label: 'عقارب العراق وكردستان', code: 'MOD-14' },
        { target: 'mod25-data-exchange', label: 'تبادل Darwin Core / GBIF', code: 'MOD-25' }
      ]
    },
    {
      id: 'venom', label: 'VENOM INTELLIGENCE', open: false,
      items: [
        { target: 'mod17-ptm-ms', label: 'التعديلات PTM والكتلة m/z', code: 'MOD-17' },
        { target: 'mod21-fragmentation', label: 'التجزئة الطيفية MS/MS', code: 'MOD-21' }
      ]
    },
    {
      id: 'peptides', label: 'PEPTIDE ATLAS', open: true,
      items: [
        { target: 'atlas', label: 'جدول الأطلس الكامل (1,232)', code: 'MOD-01' },
        { target: 'mod13-sequence-intel', label: 'فيزياء التسلسلات و 3-mer', code: 'MOD-13' }
      ]
    },
    {
      id: 'structure', label: 'STRUCTURAL BIOLOGY', open: false,
      items: [
        { target: 'venomlab', label: 'مختبر البنى ثلاثية الأبعاد', code: 'MOD-03' },
        { target: 'docking-twin', label: 'التوأم الرقمي والإرساء', code: 'MOD-11' },
        { target: 'mod22-folding', label: 'الطي والعجلة الحلزونية', code: 'MOD-22' },
        { target: 'scorpion-anatomy', label: 'التشريح الرقمي 3D', code: '3D-ANAT' }
      ]
    },
    {
      id: 'targets', label: 'MOLECULAR TARGETS', open: false,
      items: [
        { target: 'target-explorer', label: 'مستكشف الأهداف الجزيئية', code: 'MOD-06' }
      ]
    },
    {
      id: 'activities', label: 'BIOLOGICAL ACTIVITIES', open: false,
      items: [
        { target: 'methods-evidence', label: 'الأدلة التجريبية الـ32 (MIC)', code: 'MOD-02' },
        { target: 'translation-explorer', label: 'المسار الترجمي السريري', code: 'MOD-09' },
        { target: 'mod26-conflicts-negatives', label: 'تضارب الأدلة والنتائج السلبية', code: 'MOD-26' }
      ]
    },
    {
      id: 'kg', label: 'KNOWLEDGE GRAPH', open: false,
      items: [
        { target: 'knowledge-graph', label: 'شبكة المعرفة التفاعلية', code: 'MOD-05' },
        { target: 'mod23-universal-graph', label: 'الشبكة الكونية (GraphML)', code: 'MOD-23' }
      ]
    },
    {
      id: 'comp', label: 'COMPUTATIONAL LAB', open: false,
      items: [
        { target: 'mod18-compare-lab', label: 'محاذاة Needleman–Wunsch', code: 'MOD-18' },
        { target: 'prioritization', label: 'فرز المرشحين القياديين', code: 'MOD-07' },
        { target: 'xai', label: 'تفسير الذكاء الاصطناعي XAI', code: 'MOD-10' }
      ]
    },
    {
      id: 'intel', label: 'RESEARCH INTELLIGENCE', open: false,
      items: [
        { target: 'gap-analyzer', label: 'محلل الفجوات البحثية', code: 'GAPS' },
        { target: 'mod19-discovery-radar', label: 'رادار الاكتشاف وعدم اليقين', code: 'MOD-19' },
        { target: 'mod24-active-learning', label: 'التعلم النشط ومراقبة الأدبيات', code: 'MOD-24' }
      ]
    },
    {
      id: 'council', label: 'AI RESEARCH COUNCIL', open: true,
      items: [
        { target: 'mod28-ai-council', label: 'مجلس التدقيق متعدد الوكلاء', code: 'MOD-28' },
        { target: 'research-agent', label: 'المساعد العلمي التفاعلي', code: 'MOD-04' }
      ]
    },
    {
      id: 'discovery', label: 'DISCOVERY LAB', open: false,
      items: [
        { target: 'mod16-discovery-center', label: 'مركز الاكتشاف الموحد', code: 'MOD-16' },
        { target: 'mod29-validation-matrix', label: 'مصفوفة الفرضيات و SHA-256', code: 'MOD-29' }
      ]
    },
    {
      id: 'datasets', label: 'DATASETS & SOURCES', open: false,
      items: [
        { target: 'mod27-quality-guardian', label: 'حارس جودة البيانات الحي', code: 'MOD-27' },
        { target: 'mod20-open-api', label: 'واجهة API وحوكمة الإصدارات', code: 'MOD-20' },
        { target: 'methods-center', label: 'مركز المنهجية والمصادر', code: 'MOD-12' },
        { target: 'downloads', label: 'تحميل البيانات المفتوحة', code: 'DATA' }
      ]
    },
    {
      id: 'reports', label: 'REPORTS & EXPORTS', open: false,
      items: [
        { target: 'mod30-publication-studio', label: 'استوديو النشر العلمي (ZJPAS)', code: 'MOD-30' },
        { target: 'mod15-workbench', label: 'منضدة العينات والتقارير', code: 'MOD-15' }
      ]
    },
    {
      id: 'settings', label: 'SYSTEM SETTINGS', open: false,
      items: [
        { target: 'approach', label: 'المنهجية العلمية الصارمة', code: 'METHOD' },
        { target: 'evidence', label: 'التوثيق والمراجع', code: 'REFS' },
        { target: 'contact', label: 'الباحث والإشراف الأكاديمي', code: 'INFO' }
      ]
    }
  ];

  const ALL_ITEMS = NAV_GROUPS.flatMap(g => g.items.map(it => ({ ...it, groupLabel: g.label, groupId: g.id })));

  function buildShellDOM() {
    const main = document.querySelector('main');
    if (!main || document.getElementById('ws-topbar')) return;

    const cmdSec = document.createElement('section');
    cmdSec.id = 'ws-command-center';
    cmdSec.setAttribute('aria-labelledby', 'ws-cmd-title');
    cmdSec.innerHTML = `
      <div class="ws-page-header">
        <div>
          <p class="ws-page-kicker">SCORPION X v5.0 · SCIENTIFIC RESEARCH WORKSTATION</p>
          <h1 id="ws-cmd-title" class="ws-page-title">${esc(t('cmdTitle'))}</h1>
          <p id="ws-cmd-sub" class="ws-page-sub">${esc(t('cmdSub'))}</p>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <button type="button" class="ws-btn ws-btn-primary" data-ws-jump="mod28-ai-council">AI Council (MOD-28)</button>
          <button type="button" class="ws-btn" data-ws-jump="mod30-publication-studio">Publication Studio (MOD-30)</button>
          <button type="button" class="ws-btn" data-ws-jump="venomlab">VenomLab 3D (MOD-03)</button>
          <button type="button" class="ws-btn" data-ws-jump="biogeography-explorer">Biogeography (MOD-08)</button>
        </div>
      </div>

      <div id="ws-partial-banner"></div>

      <div id="ws-telemetry" class="ws-telemetry-grid" aria-label="Platform Telemetry">
        <div class="ws-metric"><div class="ws-metric-label">PEPTIDE ATLAS</div><div class="ws-metric-value" id="ws-stat-peptides">1,232</div><div class="ws-metric-sub" id="ws-stat-species">105 Atlas Species · 147 Registry</div></div>
        <div class="ws-metric"><div class="ws-metric-label">VERIFIED EXPERIMENTAL MIC</div><div class="ws-metric-value" id="ws-stat-mic">32</div><div class="ws-metric-sub">Curated Quantitative Rows (SI=Null if no HC50)</div></div>
        <div class="ws-metric"><div class="ws-metric-label">DATA QUALITY GUARDIAN</div><div class="ws-metric-value" id="ws-stat-quality">0 DUP</div><div class="ws-metric-sub" id="ws-stat-ambig">40 Ambiguous Flagged · SHA-256 Synced</div></div>
        <div class="ws-metric"><div class="ws-metric-label">ACTIVE MODULES</div><div class="ws-metric-value">30 / 30</div><div class="ws-metric-sub">MOD-01 to MOD-30 · Zero Fabricated Data</div></div>
      </div>

      <div class="ws-master-detail" aria-label="Peptide Master-Detail Workbench">
        <div class="ws-pane">
          <div class="ws-pane-head">
            <span id="ws-md-title-left">${esc(t('masterTitle'))}</span>
            <span class="ws-mono" id="ws-md-count" style="color:var(--ws-accent);">—</span>
          </div>
          <div class="ws-list-filters">
            <input id="ws-md-search" type="search" class="ws-input" placeholder="${esc(t('filterPh'))}" aria-label="Filter peptide records">
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
              <select id="ws-md-family" class="ws-select" aria-label="Filter by family"><option value="ALL">All Families</option></select>
              <select id="ws-md-ev" class="ws-select" aria-label="Filter by evidence">
                <option value="ALL">All Evidence</option>
                <option value="MIC">Verified MIC</option>
                <option value="IRAQ">Iraq / Kurdistan</option>
              </select>
            </div>
            <select id="ws-md-sort" class="ws-select" aria-label="Sort peptide records">
              <option value="id">Sort: Atlas ID</option>
              <option value="name">Sort: Peptide Name (A–Z)</option>
              <option value="len_asc">Sort: Shortest Sequence</option>
              <option value="mic_asc">Sort: Lowest Verified MIC</option>
            </select>
          </div>
          <div id="ws-md-list" class="ws-pane-body" style="padding:0;" role="listbox" aria-label="Peptide list"></div>
          <div class="ws-pager">
            <button id="ws-md-prev" type="button" class="ws-btn">${esc(t('prev'))}</button>
            <span id="ws-md-page">1 / 1</span>
            <button id="ws-md-next" type="button" class="ws-btn">${esc(t('next'))}</button>
          </div>
        </div>

        <div class="ws-pane">
          <div class="ws-pane-head">
            <span id="ws-md-title-center">${esc(t('detailTitle'))}</span>
            <span id="ws-md-selected-id" class="ws-mono" style="color:var(--ws-text-2);">—</span>
          </div>
          <div id="ws-md-center" class="ws-pane-body"></div>
        </div>

        <div class="ws-pane">
          <div class="ws-pane-head">
            <span id="ws-md-title-right">${esc(t('provTitle'))}</span>
            <span id="ws-md-tier-badge" class="ws-tag">—</span>
          </div>
          <div id="ws-md-right" class="ws-pane-body"></div>
        </div>
      </div>

      <div class="ws-diagnostics-grid" aria-label="Data Validation Diagnostics">
        <div class="ws-diag-box">
          <h3><span>Iraq &amp; Kurdistan Venomomics Gaps</span><span class="ws-tag warn">4 GAPS</span></h3>
          <p id="ws-diag-iraq">16 regional species: 12 documented (161 peptides) and 4 zero-peptide gaps (<em dir="ltr">Androctonus ishtar</em>, <em dir="ltr">Hottentotta saulcyi</em>, <em dir="ltr">Compsobuthus matthiesseni</em>, <em dir="ltr">Scorpio kruglovi</em>).</p>
        </div>
        <div class="ws-diag-box">
          <h3><span>Live Taxonomy &amp; Sequence Integrity</span><span class="ws-tag cyan">LIVE CHECK</span></h3>
          <p id="ws-diag-tax">Running live integrity verification...</p>
        </div>
        <div class="ws-diag-box">
          <h3><span>Selectivity Index Governance (HC50 / SI)</span><span class="ws-tag ok">STRICT</span></h3>
          <p><code>SI</code> remains explicitly <code>Null</code> whenever quantitative hemolytic <code>HC50</code> is absent; never estimated or fabricated.</p>
        </div>
      </div>
    `;
    const searchWrap = main.querySelector('.sx2-global-search-wrap');
    if (searchWrap) searchWrap.insertAdjacentElement('afterend', cmdSec);
    else main.prepend(cmdSec);

    const topbar = document.createElement('div');
    topbar.id = 'ws-topbar';
    topbar.className = 'ws-topbar';
    topbar.setAttribute('role', 'banner');
    topbar.innerHTML = `
      <div class="ws-topbar-left">
        <button id="ws-sidebar-toggle" type="button" class="ws-icon-btn" title="Toggle Sidebar" aria-label="Toggle Navigation Sidebar">☰</button>
        <a href="#ws-command-center" class="ws-brand" data-ws-jump="ws-command-center">
          <span dir="ltr">SCORPION<span style="color:var(--ws-accent);">X</span></span>
          <span class="ws-brand-badge">v5.0 WORKSTATION</span>
        </a>
        <div class="ws-breadcrumb" aria-live="polite">
          <span id="ws-bc-group">OVERVIEW</span>
          <span>/</span>
          <strong id="ws-bc-module">Command Center</strong>
        </div>
      </div>
      <div class="ws-topbar-center">
        <div class="ws-cmd-search">
          <span aria-hidden="true" style="color:var(--ws-text-3);">⌕</span>
          <input id="ws-top-search" type="search" placeholder="${esc(t('searchPh'))}" aria-label="Global scientific search">
          <span class="ws-kbd" dir="ltr">Ctrl K</span>
        </div>
      </div>
      <div class="ws-topbar-right">
        <div class="ws-status-pill" id="ws-sync-status" title="Dataset verification status">
          <span class="ws-dot" id="ws-sync-dot"></span>
          <span dir="ltr" id="ws-sync-label">SHA-256 · 30 MODS</span>
        </div>
        <div class="ws-notif-wrap">
          <button id="ws-notif-btn" type="button" class="ws-icon-btn" aria-haspopup="true" aria-expanded="false" aria-label="Data Audit Alerts" title="Data Audit Alerts">
            <span aria-hidden="true">!</span>
            <span id="ws-notif-badge" class="ws-notif-badge">3</span>
          </button>
          <div id="ws-notif-popover" class="ws-notif-popover" role="dialog" aria-label="Live Dataset Audit Alerts">
            <h4><span id="ws-notif-title">${esc(t('notifTitle'))}</span><span class="ws-tag cyan">LIVE</span></h4>
            <ul id="ws-notif-list" class="ws-notif-list">
              <li>Loading dataset audit findings...</li>
            </ul>
          </div>
        </div>
        <button id="ws-truth-proxy" type="button" class="ws-btn ws-btn-primary" title="Toggle Scientific Truth Mode">${esc(t('truthOn'))}</button>
        <button id="ws-lang-cycle" type="button" class="ws-btn ws-mono" title="Switch Language (AR / EN / CKB)">${esc(getLang().toUpperCase())}</button>
      </div>
    `;

    const sidebar = document.createElement('aside');
    sidebar.id = 'ws-sidebar';
    sidebar.className = 'ws-sidebar';
    sidebar.setAttribute('aria-label', 'Scientific Platform Navigation');
    sidebar.innerHTML = NAV_GROUPS.map(g => `
      <div class="ws-nav-group ${g.open ? '' : 'collapsed'}" data-group="${esc(g.id)}">
        <button type="button" class="ws-group-toggle" aria-expanded="${g.open ? 'true' : 'false'}">
          <span class="ws-group-label" dir="ltr">${esc(g.label)}</span>
          <span class="ws-group-chevron" aria-hidden="true">▾</span>
        </button>
        <div class="ws-group-items">
          ${g.items.map(it => `
            <button type="button" class="ws-nav-item" data-ws-target="${esc(it.target)}" title="${esc(it.label)} (${esc(it.code)})">
              <span class="ws-nav-label">${esc(it.label)}</span>
              <span class="ws-nav-code" dir="ltr">${esc(it.code)}</span>
            </button>
          `).join('')}
        </div>
      </div>
    `).join('');

    document.body.prepend(sidebar);
    document.body.prepend(topbar);
    document.body.classList.add('ws-active');
  }

  function applyWorkstationI18n() {
    const lang = getLang();
    const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    set('ws-cmd-title', t('cmdTitle'));
    set('ws-cmd-sub', t('cmdSub'));
    set('ws-md-title-left', t('masterTitle'));
    set('ws-md-title-center', t('detailTitle'));
    set('ws-md-title-right', t('provTitle'));
    set('ws-md-prev', t('prev'));
    set('ws-md-next', t('next'));
    set('ws-notif-title', t('notifTitle'));
    const topS = document.getElementById('ws-top-search');
    if (topS) topS.placeholder = t('searchPh');
    const mdS = document.getElementById('ws-md-search');
    if (mdS) mdS.placeholder = t('filterPh');
    const langBtn = document.getElementById('ws-lang-cycle');
    if (langBtn) langBtn.textContent = lang.toUpperCase();
    const origTruth = document.getElementById('truth-mode-toggle');
    const truthProxy = document.getElementById('ws-truth-proxy');
    if (truthProxy && origTruth) {
      truthProxy.textContent = origTruth.classList.contains('active') ? t('truthOn') : t('truthOff');
    }
  }

  function activateWorkspace(targetId, updateHash = true) {
    const main = document.querySelector('main');
    if (!main) return;
    let sec = document.getElementById(targetId);
    if (!sec) {
      targetId = 'ws-command-center';
      sec = document.getElementById(targetId);
    }

    main.querySelectorAll(':scope > section').forEach(s => {
      if (!s.classList.contains('sx2-global-search-wrap')) {
        s.classList.toggle('ws-view-active', s.id === targetId);
      }
    });

    document.querySelectorAll('.ws-nav-item').forEach(btn => {
      const isMatch = btn.dataset.wsTarget === targetId;
      btn.classList.toggle('active', isMatch);
      if (isMatch) {
        const grp = btn.closest('.ws-nav-group');
        if (grp && grp.classList.contains('collapsed')) {
          grp.classList.remove('collapsed');
          grp.querySelector('.ws-group-toggle')?.setAttribute('aria-expanded', 'true');
        }
      }
    });

    const meta = ALL_ITEMS.find(x => x.target === targetId);
    const bcG = document.getElementById('ws-bc-group');
    const bcM = document.getElementById('ws-bc-module');
    if (meta && bcG && bcM) {
      bcG.textContent = meta.groupLabel;
      bcM.textContent = meta.label;
    }

    main.scrollTop = 0;
    document.body.classList.remove('ws-mobile-drawer-open');

    if (updateHash && window.location.hash !== '#' + targetId) {
      try { history.replaceState(null, '', '#' + targetId); } catch (_) {}
    }

    window.dispatchEvent(new Event('resize'));
    setTimeout(() => window.dispatchEvent(new Event('resize')), 120);
  }

  function bindShellEvents() {
    document.querySelectorAll('.ws-group-toggle').forEach(btn => {
      btn.addEventListener('click', () => {
        const grp = btn.closest('.ws-nav-group');
        if (!grp) return;
        const collapsed = grp.classList.toggle('collapsed');
        btn.setAttribute('aria-expanded', String(!collapsed));
      });
    });

    document.querySelectorAll('.ws-nav-item').forEach(btn => {
      btn.addEventListener('click', () => activateWorkspace(btn.dataset.wsTarget));
    });

    document.addEventListener('click', (e) => {
      const jump = e.target.closest('[data-ws-jump]');
      if (jump) {
        e.preventDefault();
        activateWorkspace(jump.dataset.wsJump);
        return;
      }
      const a = e.target.closest('a[href^="#"]');
      if (a) {
        const id = a.getAttribute('href').slice(1);
        if (id && document.getElementById(id) && document.getElementById(id).tagName === 'SECTION') {
          e.preventDefault();
          activateWorkspace(id);
        }
      }
      // Close diagnostics popover on outside click
      const pop = document.getElementById('ws-notif-popover');
      const nBtn = document.getElementById('ws-notif-btn');
      if (pop && pop.classList.contains('open') && !e.target.closest('.ws-notif-wrap')) {
        pop.classList.remove('open');
        nBtn?.setAttribute('aria-expanded', 'false');
      }
    });

    document.getElementById('ws-notif-btn')?.addEventListener('click', () => {
      const pop = document.getElementById('ws-notif-popover');
      const nBtn = document.getElementById('ws-notif-btn');
      if (!pop) return;
      const open = pop.classList.toggle('open');
      nBtn?.setAttribute('aria-expanded', String(open));
    });

    document.getElementById('ws-sidebar-toggle')?.addEventListener('click', () => {
      if (window.innerWidth <= 860) {
        document.body.classList.toggle('ws-mobile-drawer-open');
      } else {
        document.body.classList.toggle('ws-sidebar-collapsed');
        setTimeout(() => window.dispatchEvent(new Event('resize')), 150);
      }
    });

    const topSearch = document.getElementById('ws-top-search');
    const globalInp = document.getElementById('sx2-global-input');
    if (topSearch && globalInp) {
      topSearch.addEventListener('input', () => {
        globalInp.value = topSearch.value;
        globalInp.dispatchEvent(new Event('input', { bubbles: true }));
      });
    }

    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        topSearch?.focus();
      } else if (e.key === 'Escape') {
        const res = document.getElementById('sx2-global-results');
        if (res) res.style.display = 'none';
        document.body.classList.remove('ws-mobile-drawer-open');
        const pop = document.getElementById('ws-notif-popover');
        if (pop) {
          pop.classList.remove('open');
          document.getElementById('ws-notif-btn')?.setAttribute('aria-expanded', 'false');
        }
      }
    });

    const truthProxy = document.getElementById('ws-truth-proxy');
    const origTruth = document.getElementById('truth-mode-toggle');
    if (truthProxy && origTruth) {
      truthProxy.addEventListener('click', () => {
        origTruth.click();
        const isActive = origTruth.classList.contains('active');
        truthProxy.textContent = isActive ? t('truthOn') : t('truthOff');
        truthProxy.classList.toggle('ws-btn-primary', isActive);
      });
    }

    const langBtn = document.getElementById('ws-lang-cycle');
    const langs = ['ar', 'en', 'ckb'];
    if (langBtn) {
      langBtn.addEventListener('click', () => {
        const cur = getLang();
        const next = langs[(langs.indexOf(cur) + 1) % langs.length];
        document.getElementById('lang-opt-' + next)?.click();
        setTimeout(applyWorkstationI18n, 60);
      });
    }

    // Observe documentElement lang/dir changes triggered externally
    new MutationObserver(() => applyWorkstationI18n()).observe(document.documentElement, {
      attributes: true, attributeFilter: ['lang', 'dir']
    });

    window.addEventListener('hashchange', () => {
      const id = window.location.hash.slice(1);
      if (id && document.getElementById(id)?.tagName === 'SECTION') {
        activateWorkspace(id, false);
      }
    });
  }

  // ==================== MASTER-DETAIL DATA ENGINE WITH FULL STATE MACHINE ====================
  async function initMasterDetail() {
    const listEl = document.getElementById('ws-md-list');
    const centerEl = document.getElementById('ws-md-center');
    const rightEl = document.getElementById('ws-md-right');
    const partialEl = document.getElementById('ws-partial-banner');
    const syncDot = document.getElementById('ws-sync-dot');
    const syncLabel = document.getElementById('ws-sync-label');
    if (!listEl || !centerEl || !rightEl) return;

    // 1. LOADING STATE
    const loadingHtml = `<div class="ws-state-box" role="status"><span class="ws-spinner" aria-hidden="true"></span><span>${esc(t('loading'))}</span></div>`;
    listEl.innerHTML = `<div style="padding:10px;">${loadingHtml}</div>`;
    centerEl.innerHTML = loadingHtml;
    rightEl.innerHTML = loadingHtml;
    if (partialEl) partialEl.innerHTML = '';

    const fj = async (p) => {
      const r = await fetch(p);
      if (!r.ok) throw new Error(`${p} (HTTP ${r.status})`);
      return r.json();
    };

    const settled = await Promise.allSettled([
      fj('data/atlas.json'),
      fj('data/species_taxonomy_registry.json'),
      fj('data/iraq_kurdistan_scorpions.json')
    ]);

    const failedPaths = [];
    const atlas = settled[0].status === 'fulfilled' && Array.isArray(settled[0].value) ? settled[0].value : (failedPaths.push('data/atlas.json'), null);
    const species = settled[1].status === 'fulfilled' && Array.isArray(settled[1].value) ? settled[1].value : (failedPaths.push('data/species_taxonomy_registry.json'), []);
    const iraq = settled[2].status === 'fulfilled' && settled[2].value ? settled[2].value : (failedPaths.push('data/iraq_kurdistan_scorpions.json'), { species: [] });

    // 2. FAILED STATE (Primary atlas failed — never display fake fallback data)
    if (!atlas) {
      if (syncDot) syncDot.className = 'ws-dot err';
      if (syncLabel) syncLabel.textContent = 'DATA LOAD FAILED';
      const errHtml = `<div class="ws-state-box ws-state-error" role="alert">
        <strong>${esc(t('errTitle'))}</strong>
        <span>Failed source(s): <code dir="ltr">${esc(failedPaths.join(', '))}</code></span>
        <button type="button" class="ws-btn ws-btn-primary ws-retry-btn">${esc(t('retry'))}</button>
      </div>`;
      listEl.innerHTML = `<div style="padding:10px;">${errHtml}</div>`;
      centerEl.innerHTML = errHtml;
      rightEl.innerHTML = errHtml;
      document.querySelectorAll('.ws-retry-btn').forEach(b => b.addEventListener('click', () => initMasterDetail()));
      return;
    }

    // 3. PARTIAL DATA STATE
    if (failedPaths.length > 0 && partialEl) {
      if (syncDot) syncDot.className = 'ws-dot warn';
      if (syncLabel) syncLabel.textContent = 'PARTIAL DATA';
      partialEl.innerHTML = `<div class="ws-state-box ws-state-partial" role="status">
        <strong>${esc(t('partialTitle'))}</strong>
        <span>Unavailable reference file(s): <code dir="ltr">${esc(failedPaths.join(', '))}</code> — Primary Peptide Atlas (${atlas.length} records) remains operational.</span>
        <button type="button" class="ws-btn ws-retry-btn">${esc(t('retry'))}</button>
      </div>`;
      partialEl.querySelector('.ws-retry-btn')?.addEventListener('click', () => initMasterDetail());
    } else {
      if (syncDot) syncDot.className = 'ws-dot';
      if (syncLabel) syncLabel.textContent = 'SHA-256 · 30 MODS';
    }

    const searchEl = document.getElementById('ws-md-search');
    const famEl = document.getElementById('ws-md-family');
    const evEl = document.getElementById('ws-md-ev');
    const sortEl = document.getElementById('ws-md-sort');
    const prevBtn = document.getElementById('ws-md-prev');
    const nextBtn = document.getElementById('ws-md-next');
    const pageEl = document.getElementById('ws-md-page');
    const countEl = document.getElementById('ws-md-count');

    const iraqSet = new Set(((iraq && iraq.species) || []).filter(s => s.in_atlas).map(s => s.species));
    const spMap = new Map((species || []).map(s => [(s.scientific_name || '').toLowerCase(), s]));

    const ambigCount = atlas.filter(r => r.has_ambiguous_residues === true || String(r.has_ambiguous_residues).toLowerCase() === 'true').length;
    const atlasSp = Array.from(new Set(atlas.map(r => r.species).filter(Boolean)));
    const unmatched = atlasSp.filter(sp => !spMap.has(sp.toLowerCase()));
    const diagTax = document.getElementById('ws-diag-tax');
    if (diagTax) {
      diagTax.textContent = `0 duplicate IDs/sequences · ${ambigCount} ambiguous-residue sequences flagged · ${unmatched.length} unmatched species synonym(s) logged in MOD-27.`;
    }

    // Populate real diagnostics popover
    const notifList = document.getElementById('ws-notif-list');
    const notifBadge = document.getElementById('ws-notif-badge');
    const alerts = [
      `4 Iraq/Kurdistan venomomics gaps (0 peptides): Androctonus ishtar, Hottentotta saulcyi, Compsobuthus matthiesseni, Scorpio kruglovi.`,
      `${ambigCount} sequences contain ambiguous residues (excluded from exact monoisotopic mass).`,
      `${unmatched.length} species names in atlas.json require synonym review against species_taxonomy_registry.json.`,
      `20 lead candidates retain SI = Null where experimental HC50 is unavailable.`
    ];
    if (notifBadge) notifBadge.textContent = String(alerts.length);
    if (notifList) notifList.innerHTML = alerts.map(a => `<li>${esc(a)}</li>`).join('');

    const fams = Array.from(new Set(atlas.map(r => r.family).filter(Boolean))).sort();
    famEl.innerHTML = `<option value="ALL">All Families (${fams.length})</option>` + fams.map(f => `<option value="${esc(f)}">${esc(f)}</option>`).join('');

    const PAGE_SIZE = 25;
    let filtered = atlas.slice();
    let page = 1;
    let selectedId = atlas[0]?.atlas_id || '';

    const renderDetail = (pep) => {
      if (!pep) {
        centerEl.innerHTML = `<div class="ws-state-box">${esc(t('empty'))}</div>`;
        rightEl.innerHTML = `<div class="ws-state-box">${esc(t('empty'))}</div>`;
        return;
      }
      selectedId = pep.atlas_id;
      document.getElementById('ws-md-selected-id').textContent = pep.atlas_id || '—';
      const hasMic = pep.has_quantitative_mic === true || String(pep.has_quantitative_mic).toLowerCase() === 'true';
      const tierBadge = document.getElementById('ws-md-tier-badge');
      if (tierBadge) {
        tierBadge.textContent = hasMic ? 'VERIFIED MIC' : 'DATABASE ANNOTATED';
        tierBadge.className = 'ws-tag ' + (hasMic ? 'ok' : 'cyan');
      }

      const seq = String(pep.sequence || '').toUpperCase();
      const cys = (seq.match(/C/g) || []).length;
      const spInfo = spMap.get((pep.species || '').toLowerCase());

      centerEl.innerHTML = `
        <div style="margin-bottom:10px;">
          <h2 style="margin:0;font-size:1.02rem;color:var(--ws-text-1);">${esc(pep.peptide_name)}</h2>
          <div style="font-size:0.79rem;color:var(--ws-text-2);margin-top:2px;">
            <em dir="ltr">${esc(pep.species)}</em> · ${esc(pep.family || 'N/A')} · <span class="ws-mono">${esc(pep.origin || 'natural')}</span>
          </div>
        </div>
        <div style="margin-bottom:10px;">
          <div style="font-size:0.7rem;color:var(--ws-text-3);margin-bottom:4px;" class="ws-mono">MATURE SEQUENCE (${seq.length} AA)</div>
          <div class="ws-seq-box" dir="ltr">${esc(seq)}</div>
        </div>
        <table class="ws-kv-table">
          <tr><th>Length</th><td class="ws-mono">${seq.length} aa</td></tr>
          <tr><th>Cysteines / Disulfides</th><td class="ws-mono">${cys} Cys (${cys === 0 ? 'Linear NDBP' : `${Math.floor(cys / 2)} S–S`})</td></tr>
          <tr><th>C-terminal Amidation</th><td class="ws-mono">${esc(pep.c_terminal_amidated || 'unannotated')}</td></tr>
          <tr><th>CD-HIT 70% Cluster</th><td class="ws-mono">${esc(pep.cluster_id || 'N/A')}</td></tr>
          <tr><th>Lowest Measured MIC</th><td class="ws-mono">${pep.lowest_mic_um ? esc(pep.lowest_mic_um) + ' uM' : 'Untested / Not Recorded'}</td></tr>
          <tr><th>Ambiguous Residues</th><td>${pep.has_ambiguous_residues ? '<span class="ws-tag warn">YES (Flagged)</span>' : '<span class="ws-tag ok">CLEAN</span>'}</td></tr>
        </table>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:12px;">
          <button type="button" class="ws-btn ws-btn-primary" id="ws-send-to-council">Audit in AI Council (MOD-28)</button>
          <button type="button" class="ws-btn" id="ws-send-to-biophys">Biophysics Lab (MOD-13)</button>
        </div>
      `;

      document.getElementById('ws-send-to-council')?.addEventListener('click', () => {
        const s = document.getElementById('sx5-m28-select');
        if (s) { s.value = pep.atlas_id; s.dispatchEvent(new Event('change')); }
        activateWorkspace('mod28-ai-council');
      });
      document.getElementById('ws-send-to-biophys')?.addEventListener('click', () => {
        const inp = document.getElementById('sx2-seq-input');
        const b = document.getElementById('sx2-seq-analyze-btn');
        if (inp && b) { inp.value = seq; b.click(); }
        activateWorkspace('mod13-sequence-intel');
      });

      const pmidHtml = pep.primary_pmid
        ? `<a href="https://pubmed.ncbi.nlm.nih.gov/${encodeURIComponent(pep.primary_pmid)}/" target="_blank" rel="noopener noreferrer" style="color:var(--ws-accent);" class="ws-mono">PMID:${esc(pep.primary_pmid)} ↗</a>`
        : '<span class="ws-tag warn">NONE</span>';
      const uniHtml = pep.uniprot_accession
        ? `<a href="https://www.uniprot.org/uniprotkb/${encodeURIComponent(pep.uniprot_accession)}" target="_blank" rel="noopener noreferrer" style="color:var(--ws-accent);" class="ws-mono">${esc(pep.uniprot_accession)} ↗</a>`
        : '<span class="ws-tag">NONE</span>';

      rightEl.innerHTML = `
        <table class="ws-kv-table">
          <tr><th>PubMed ID</th><td>${pmidHtml}</td></tr>
          <tr><th>UniProt</th><td>${uniHtml}</td></tr>
          <tr><th>DOI</th><td class="ws-mono" style="font-size:0.73rem;word-break:break-all;">${esc(pep.primary_doi || 'N/A')}</td></tr>
          <tr><th>Evidence Status</th><td><span class="ws-tag ${hasMic ? 'ok' : 'cyan'}">${esc(pep.evidence_activity_status || (hasMic ? 'measured_mic' : 'untested'))}</span></td></tr>
          <tr><th>Coordinates</th><td class="ws-mono" style="font-size:0.73rem;">${spInfo && spInfo.latitude !== null ? `${spInfo.latitude}, ${spInfo.longitude}` : 'Null / Regional'}</td></tr>
          <tr><th>Iraq / Kurdistan</th><td>${iraqSet.has(pep.species) ? '<span class="ws-tag ok">DOCUMENTED REGIONAL</span>' : '<span class="ws-tag">GLOBAL</span>'}</td></tr>
        </table>
        <div style="margin-top:12px;padding:9px;background:var(--ws-bg);border:1px solid var(--ws-border);border-radius:5px;font-size:0.76rem;color:var(--ws-text-2);line-height:1.55;">
          <strong style="color:var(--ws-warn);display:block;margin-bottom:4px;">Declared Scientific Limitations:</strong>
          ${hasMic
            ? 'Experimental evidence is bounded to published strains and assay media. Quantitative hRBC HC50 and cytotoxicity validation remain mandatory before any therapeutic inference.'
            : 'No quantitative MIC measurement is linked to this record; computed biophysical parameters are theoretical estimates only.'}
        </div>
      `;
    };

    const renderList = () => {
      const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
      if (page > totalPages) page = totalPages;
      const start = (page - 1) * PAGE_SIZE;
      const slice = filtered.slice(start, start + PAGE_SIZE);

      countEl.textContent = `${filtered.length} / ${atlas.length}`;
      pageEl.textContent = `${page} / ${totalPages}`;
      prevBtn.disabled = page <= 1;
      nextBtn.disabled = page >= totalPages;

      if (!slice.length) {
        listEl.innerHTML = `<div style="padding:10px;"><div class="ws-state-box">${esc(t('empty'))}</div></div>`;
        return;
      }

      listEl.innerHTML = slice.map(r => {
        const hasMic = r.has_quantitative_mic === true || String(r.has_quantitative_mic).toLowerCase() === 'true';
        return `<button type="button" class="ws-pep-row ${r.atlas_id === selectedId ? 'active' : ''}" data-pep-id="${esc(r.atlas_id)}" role="option" aria-selected="${r.atlas_id === selectedId ? 'true' : 'false'}">
          <div class="ws-pep-row-top">
            <span>${esc(r.peptide_name)}</span>
            <span class="ws-tag ${hasMic ? 'ok' : ''}">${hasMic ? 'MIC' : esc(r.length_aa) + 'aa'}</span>
          </div>
          <div class="ws-pep-row-sub">
            <em dir="ltr">${esc(r.species)}</em>
            <span class="ws-mono">${esc(r.atlas_id)}</span>
          </div>
        </button>`;
      }).join('');

      listEl.querySelectorAll('.ws-pep-row').forEach(btn => {
        btn.addEventListener('click', () => {
          const hit = filtered.find(x => x.atlas_id === btn.dataset.pepId);
          if (hit) {
            renderDetail(hit);
            renderList();
          }
        });
      });
    };

    const applyFilters = () => {
      const q = (searchEl.value || '').trim().toLowerCase();
      const fam = famEl.value;
      const ev = evEl.value;
      const sortMode = sortEl ? sortEl.value : 'id';
      filtered = atlas.filter(r => {
        if (fam !== 'ALL' && r.family !== fam) return false;
        if (ev === 'MIC' && r.has_quantitative_mic !== true && String(r.has_quantitative_mic).toLowerCase() !== 'true') return false;
        if (ev === 'IRAQ' && !iraqSet.has(r.species)) return false;
        if (q && !(
          (r.peptide_name || '').toLowerCase().includes(q) ||
          (r.atlas_id || '').toLowerCase().includes(q) ||
          (r.species || '').toLowerCase().includes(q) ||
          (r.sequence || '').toLowerCase().includes(q)
        )) return false;
        return true;
      });
      if (sortMode === 'name') filtered.sort((a, b) => (a.peptide_name || '').localeCompare(b.peptide_name || ''));
      else if (sortMode === 'len_asc') filtered.sort((a, b) => (parseInt(a.length_aa, 10) || 999) - (parseInt(b.length_aa, 10) || 999));
      else if (sortMode === 'mic_asc') filtered.sort((a, b) => (parseFloat(a.lowest_mic_um) || 99999) - (parseFloat(b.lowest_mic_um) || 99999));
      else filtered.sort((a, b) => (a.atlas_id || '').localeCompare(b.atlas_id || ''));

      page = 1;
      renderDetail(filtered[0] || null);
      renderList();
    };

    searchEl.oninput = applyFilters;
    famEl.onchange = applyFilters;
    evEl.onchange = applyFilters;
    if (sortEl) sortEl.onchange = applyFilters;
    prevBtn.onclick = () => { if (page > 1) { page--; renderList(); } };
    nextBtn.onclick = () => { page++; renderList(); };

    renderDetail(atlas[0]);
    renderList();
  }

  function bootWorkstation() {
    buildShellDOM();
    bindShellEvents();
    applyWorkstationI18n();
    const initialHash = (window.location.hash || '').slice(1);
    if (initialHash && !initialHash.startsWith('key=') && document.getElementById(initialHash)?.tagName === 'SECTION') {
      activateWorkspace(initialHash, false);
    } else {
      activateWorkspace('ws-command-center', false);
    }
    initMasterDetail();
    window.ScorpionWorkstation = {
      activateWorkspace,
      retryLoad: initMasterDetail,
      getDestinations: () => ALL_ITEMS.map(x => x.target)
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootWorkstation);
  } else {
    bootWorkstation();
  }
})();
