/**
 * SCORPION X 5.0 — ATELIER CINEMATIC 3D EXPERIENCE
 *  - First-load Night & Burgundy 3D Intro showcasing MUSTAFA FARID YAHYA
 *  - 4 Color-Coded Editorial Acts with 4 bespoke real-time 3D procedural sculptures
 *  - ARC Light-Reaching Floating Bottom Dock (spring-gliding volumetric spotlight)
 *  - Zero-clutter 1-click Sub-Module navigation across all 30 verified scientific modules
 */
(function () {
  'use strict';

  const esc = (s) => (window.ScorpionSecurity
    ? window.ScorpionSecurity.escapeHTML(s)
    : String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));

  const ACTS = [
    {
      id: '1',
      num: 'ACT I',
      dockLabel: 'الواجهة والأطلس',
      kicker: 'ACT I · BLACK · CRIMSON RED · OFF WHITE',
      title: 'SCORPION X — BORN OF VENOM',
      desc: 'بوابة الأطلس الجزيئي لسموم العقارب (1,232 ببتيداً موثقاً) بإشراف الباحث مصطفى فريد يحيى — واجهة استكشافية فائقة الوضوح تبدأ من مركز القيادة والتحليل الببتيدي المباشر.',
      swatches: ['#08080A', '#DC143C', '#F5F2EB'],
      defaultTarget: 'ws-command-center',
      modules: [
        { target: 'ws-command-center', label: 'مركز القيادة (Master–Detail)', code: 'HOME' },
        { target: 'atlas', label: 'الأطلس الكامل (1,232)', code: 'MOD-01' },
        { target: 'mod13-sequence-intel', label: 'فيزياء التسلسلات و 3-mer', code: 'MOD-13' },
        { target: 'mod16-discovery-center', label: 'مركز الاكتشاف الموحد', code: 'MOD-16' },
        { target: 'home', label: 'العرض الافتتاحي', code: 'INTRO' }
      ]
    },
    {
      id: '2',
      num: 'ACT II',
      dockLabel: 'الأنواع والبنى 3D',
      kicker: 'ACT II · BURGUNDY WINE · SOFT CREAM · DEEP BLACK · CORNFLOWER',
      title: 'SPECIES, VENOM & 3D STRUCTURES',
      desc: 'الجغرافيا الحيوية لـ 147 نوعاً، بؤرة عقارب العراق وكردستان وزاكروس، مختبر البنى ثلاثية الأبعاد، التشريح الرقمي، التعديلات ما بعد الترجمة ومطيافية الكتلة.',
      swatches: ['#3A0F1D', '#F6EFE2', '#0B080A', '#6495ED'],
      defaultTarget: 'venomlab',
      modules: [
        { target: 'venomlab', label: 'مختبر البنى 3D', code: 'MOD-03' },
        { target: 'biogeography-explorer', label: 'خريطة الجغرافيا الحيوية', code: 'MOD-08' },
        { target: 'mod14-venom-iraq', label: 'عقارب العراق وكردستان', code: 'MOD-14' },
        { target: 'scorpion-anatomy', label: 'التشريح الرقمي 3D', code: '3D-ANAT' },
        { target: 'docking-twin', label: 'التوأم الرقمي والإرساء', code: 'MOD-11' },
        { target: 'mod22-folding', label: 'الطي والعجلة الحلزونية', code: 'MOD-22' },
        { target: 'mod17-ptm-ms', label: 'التعديلات PTM و m/z', code: 'MOD-17' },
        { target: 'mod21-fragmentation', label: 'تجزئة MS/MS', code: 'MOD-21' },
        { target: 'mod25-data-exchange', label: 'تصدير Darwin Core', code: 'MOD-25' }
      ]
    },
    {
      id: '3',
      num: 'ACT III',
      dockLabel: 'الأدلة والشبكات',
      kicker: 'ACT III · CRISP WHITE · ORANGE · SCARLET BIKINI',
      title: 'TARGETS, EVIDENCE & NETWORKS',
      desc: 'مساحة تحليلية بيضاء مريحة للعين: الأدلة التجريبية الـ 32 المقاسة (MIC)، الأهداف الجزيئية، شبكة المعرفة التفاعلية، تضارب الأدلة والنتائج السلبية، والمحاذاة الشاملة.',
      swatches: ['#FAFAF8', '#F26419', '#E61C4D'],
      defaultTarget: 'methods-evidence',
      modules: [
        { target: 'methods-evidence', label: 'الأدلة التجريبية الـ32 (MIC)', code: 'MOD-02' },
        { target: 'target-explorer', label: 'الأهداف الجزيئية', code: 'MOD-06' },
        { target: 'knowledge-graph', label: 'شبكة المعرفة', code: 'MOD-05' },
        { target: 'mod23-universal-graph', label: 'الشبكة الكونية GraphML', code: 'MOD-23' },
        { target: 'mod26-conflicts-negatives', label: 'تضارب الأدلة والسلبية', code: 'MOD-26' },
        { target: 'mod18-compare-lab', label: 'محاذاة Needleman–Wunsch', code: 'MOD-18' },
        { target: 'translation-explorer', label: 'المسار الترجمي', code: 'MOD-09' },
        { target: 'prioritization', label: 'فرز المرشحين', code: 'MOD-07' },
        { target: 'xai', label: 'تفسير الذكاء الاصطناعي', code: 'MOD-10' }
      ]
    },
    {
      id: '4',
      num: 'ACT IV',
      dockLabel: 'المجلس والنشر',
      kicker: 'ACT IV · GOLDEN VELVET · CARAMEL LUXE · COCOA ROYAL · MIDNIGHT TRUFFLE',
      title: 'AI COUNCIL & PUBLICATION STUDIO',
      desc: 'مجلس التدقيق العلمي متعدد الوكلاء، استوديو النشر العلمي (ZJPAS)، حارس الجودة الحي، مصفوفة الفرضيات وبصمات SHA-256، وتحميل البيانات المفتوحة.',
      swatches: ['#E5B96B', '#C68642', '#311F17', '#120C0A'],
      defaultTarget: 'mod28-ai-council',
      modules: [
        { target: 'mod28-ai-council', label: 'مجلس التدقيق العلمي', code: 'MOD-28' },
        { target: 'mod30-publication-studio', label: 'استوديو النشر (ZJPAS)', code: 'MOD-30' },
        { target: 'research-agent', label: 'المساعد العلمي', code: 'MOD-04' },
        { target: 'mod29-validation-matrix', label: 'الفرضيات و SHA-256', code: 'MOD-29' },
        { target: 'mod27-quality-guardian', label: 'حارس جودة البيانات', code: 'MOD-27' },
        { target: 'gap-analyzer', label: 'محلل الفجوات', code: 'GAPS' },
        { target: 'mod19-discovery-radar', label: 'رادار الاكتشاف', code: 'MOD-19' },
        { target: 'mod24-active-learning', label: 'التعلم النشط والأدبيات', code: 'MOD-24' },
        { target: 'mod15-workbench', label: 'منضدة العينات', code: 'MOD-15' },
        { target: 'mod20-open-api', label: 'واجهة API والإصدارات', code: 'MOD-20' },
        { target: 'methods-center', label: 'مركز المنهجية', code: 'MOD-12' },
        { target: 'downloads', label: 'البيانات المفتوحة', code: 'DATA' },
        { target: 'contact', label: 'الباحث والإشراف', code: 'INFO' }
      ]
    }
  ];

  let activeActId = '1';
  let activeModuleTarget = 'ws-command-center';
  let mouseNX = 0, mouseNY = 0;

  // ==================== 1. FIRST-LOAD 3D NIGHT & BURGUNDY INTRO ====================
  function buildIntroCurtain() {
    if (document.getElementById('atelier-intro')) return;
    const intro = document.createElement('div');
    intro.id = 'atelier-intro';
    intro.setAttribute('role', 'dialog');
    intro.setAttribute('aria-modal', 'true');
    intro.setAttribute('aria-label', 'SCORPION X 3D Introduction — Mustafa Farid Yahya');
    intro.innerHTML = `
      <canvas id="atelier-intro-canvas" aria-hidden="true"></canvas>
      <div class="at-intro-grid" aria-hidden="true"></div>
      <div class="at-intro-content">
        <p class="at-intro-eyebrow">SCORPION X · GLOBAL VENOM PEPTIDE INTELLIGENCE ATLAS</p>
        <h1 class="at-intro-name-3d" id="at-intro-3d-text" dir="ltr">MUSTAFA FARID<br>YAHYA</h1>
        <div class="at-intro-name-ar">مصطفى فريد يحيى · بإشراف دكتورة تريفة فاروق</div>
        <p class="at-intro-sub" dir="ltr">1,232 CURATED PEPTIDES · 147 SPECIES · 30 VERIFIED MODULES · v5.0</p>
        <div class="at-intro-actions">
          <button type="button" id="at-intro-enter-btn" class="at-intro-enter">دخول محطة SCORPION X ←</button>
        </div>
      </div>
      <div class="at-intro-meta" dir="ltr">
        <span>SALAHADDIN UNIVERSITY — ERBIL · KURDISTAN REGION</span>
        <span>NIGHT &amp; BURGUNDY 3D OVERTURE</span>
      </div>
    `;
    document.body.appendChild(intro);

    const txt3d = document.getElementById('at-intro-3d-text');
    intro.addEventListener('mousemove', (e) => {
      const rx = ((e.clientY / window.innerHeight) - 0.5) * -18;
      const ry = ((e.clientX / window.innerWidth) - 0.5) * 22;
      if (txt3d) txt3d.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
    });

    const closeIntro = () => {
      intro.classList.add('at-intro-hidden');
      intro.setAttribute('aria-hidden', 'true');
      window.dispatchEvent(new Event('resize'));
    };
    document.getElementById('at-intro-enter-btn')?.addEventListener('click', closeIntro);
    document.addEventListener('keydown', (e) => {
      if (!intro.classList.contains('at-intro-hidden') && (e.key === 'Escape' || e.key === 'Enter')) {
        closeIntro();
      }
    });

    startIntro3DCanvas(document.getElementById('atelier-intro-canvas'), () => intro.classList.contains('at-intro-hidden'));
  }

  function startIntro3DCanvas(canvas, isHiddenFn) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // 3D Octahedral-Crystalline Shard Vertices + Orbital Dust
    const pts = [];
    for (let i = 0; i < 90; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = 1.05 + Math.random() * 0.95;
      pts.push({
        x: r * Math.sin(phi) * Math.cos(theta),
        y: r * Math.sin(phi) * Math.sin(theta),
        z: r * Math.cos(phi),
        size: 1.5 + Math.random() * 2.5
      });
    }

    let t = 0;
    const resize = () => {
      canvas.width = window.innerWidth * Math.min(window.devicePixelRatio || 1, 2);
      canvas.height = window.innerHeight * Math.min(window.devicePixelRatio || 1, 2);
    };
    resize();
    window.addEventListener('resize', resize);

    function frame() {
      if (!isHiddenFn()) {
        const w = canvas.width, h = canvas.height;
        ctx.clearRect(0, 0, w, h);
        const cx = w * 0.5, cy = h * 0.48;
        const scale = Math.min(w, h) * 0.34;
        const ay = t * 0.35 + mouseNX * 0.6;
        const ax = Math.sin(t * 0.25) * 0.35 + mouseNY * 0.4;
        const cosY = Math.cos(ay), sinY = Math.sin(ay);
        const cosX = Math.cos(ax), sinX = Math.sin(ax);

        // Project 3D crystal ring & molecular lattice in Night & Burgundy
        const proj = pts.map(p => {
          const x1 = p.x * cosY - p.z * sinY;
          const z1 = p.x * sinY + p.z * cosY;
          const y2 = p.y * cosX - z1 * sinX;
          const z2 = p.y * sinX + z1 * cosX;
          const persp = 3.2 / (3.2 - z2);
          return { sx: cx + x1 * scale * persp, sy: cy + y2 * scale * persp, z: z2, s: p.size * persp };
        });

        // Subtle burgundy architectural edges
        ctx.lineWidth = 1;
        for (let i = 0; i < proj.length; i++) {
          for (let j = i + 1; j < Math.min(i + 5, proj.length); j++) {
            const dx = proj[i].sx - proj[j].sx;
            const dy = proj[i].sy - proj[j].sy;
            if (dx * dx + dy * dy < scale * scale * 0.38) {
              ctx.strokeStyle = 'rgba(158, 27, 50, 0.22)';
              ctx.beginPath();
              ctx.moveTo(proj[i].sx, proj[i].sy);
              ctx.lineTo(proj[j].sx, proj[j].sy);
              ctx.stroke();
            }
          }
        }

        // Luminous burgundy/ivory nodes
        for (const p of proj) {
          const alpha = Math.max(0.18, Math.min(0.92, (p.z + 1.8) / 3.2));
          ctx.fillStyle = p.z > 0.4 ? `rgba(246, 236, 230, ${alpha})` : `rgba(176, 26, 58, ${alpha})`;
          ctx.beginPath();
          ctx.arc(p.sx, p.sy, Math.max(1.2, p.s), 0, Math.PI * 2);
          ctx.fill();
        }
        if (!reduced) t += 0.012;
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  // ==================== 2. BUILD ATELIER HEADER, 3D STAGE & ARC LIGHT DOCK ====================
  function buildAtelierChrome() {
    if (document.getElementById('atelier-header')) return;

    const header = document.createElement('header');
    header.id = 'atelier-header';
    header.innerHTML = `
      <div class="at-brand-lockup">
        <a href="#ws-command-center" class="at-brand-title" id="at-brand-home" dir="ltr">SCORPION<span>X</span></a>
        <span class="at-author-pill" dir="ltr">MUSTAFA FARID YAHYA · v5.0</span>
      </div>
      <div class="at-header-search">
        <span aria-hidden="true" style="opacity:0.6;">⌕</span>
        <input id="at-search-input" type="search" placeholder="بحث فوري في 1,232 ببتيداً، 147 نوعاً، PMID، تسلسل..." aria-label="بحث علمي شامل">
      </div>
      <div class="at-header-actions">
        <button type="button" id="at-replay-intro" class="at-pill-btn">المقدمة 3D</button>
        <button type="button" id="at-lang-btn" class="at-pill-btn">AR</button>
      </div>
    `;

    const stage = document.createElement('section');
    stage.id = 'atelier-stage';
    stage.setAttribute('aria-label', 'المسرح ثلاثي الأبعاد للقسم النشط');
    stage.innerHTML = `
      <canvas id="atelier-3d-canvas" aria-hidden="true"></canvas>
      <div class="at-stage-inner">
        <div class="at-stage-top">
          <div>
            <p class="at-act-kicker" id="at-act-kicker"></p>
            <h2 class="at-act-title" id="at-act-title" dir="ltr"></h2>
            <p class="at-act-desc" id="at-act-desc"></p>
          </div>
          <div class="at-palette-swatches" id="at-swatches"></div>
        </div>
        <nav class="at-subnav" id="at-subnav" aria-label="وحدات القسم النشط"></nav>
      </div>
    `;

    const dockWrap = document.createElement('div');
    dockWrap.id = 'atelier-dock-wrap';
    dockWrap.innerHTML = `
      <nav id="atelier-dock" aria-label="الأقسام الأربعة الرئيسية">
        <div id="atelier-dock-light" aria-hidden="true"></div>
        ${ACTS.map((a, idx) => `
          <button type="button" class="at-dock-tab ${idx === 0 ? 'active' : ''}" data-act-id="${esc(a.id)}" data-act-idx="${idx}">
            <span class="at-dock-num" dir="ltr">${esc(a.num)}</span>
            <span class="at-dock-label">${esc(a.dockLabel)}</span>
          </button>
        `).join('')}
      </nav>
    `;

    const main = document.querySelector('main');
    if (main) {
      main.insertAdjacentElement('beforebegin', header);
      main.insertAdjacentElement('beforebegin', stage);
    }
    document.body.appendChild(dockWrap);
    document.body.classList.add('at-mode');
    document.body.dataset.act = '1';

    // Wire events
    document.getElementById('at-brand-home')?.addEventListener('click', (e) => {
      e.preventDefault();
      switchAct('1', 'ws-command-center');
    });

    document.getElementById('at-replay-intro')?.addEventListener('click', () => {
      const origReplay = document.getElementById('intro-replay');
      if (origReplay) origReplay.click();
    });

    document.getElementById('at-lang-btn')?.addEventListener('click', () => {
      document.getElementById('ws-lang-cycle')?.click();
      setTimeout(() => {
        const cur = (document.documentElement.lang || 'ar').toUpperCase();
        const btn = document.getElementById('at-lang-btn');
        if (btn) btn.textContent = cur;
        positionDockLight(ACTS.findIndex(x => x.id === activeActId));
      }, 60);
    });

    // Sync Atelier search with Global Unified Search (#sx2-global-input)
    const atSearch = document.getElementById('at-search-input');
    const globalInp = document.getElementById('sx2-global-input');
    if (atSearch && globalInp) {
      atSearch.addEventListener('input', () => {
        globalInp.value = atSearch.value;
        globalInp.dispatchEvent(new Event('input', { bubbles: true }));
      });
    }

    // ARC Light-Reaching Dock interactions (Hover glides the light beam; Click switches the Act)
    const tabs = document.querySelectorAll('#atelier-dock .at-dock-tab');
    tabs.forEach((tab) => {
      const idx = parseInt(tab.dataset.actIdx, 10);
      tab.addEventListener('mouseenter', () => positionDockLight(idx));
      tab.addEventListener('focus', () => positionDockLight(idx));
      tab.addEventListener('click', () => switchAct(tab.dataset.actId));
    });
    document.getElementById('atelier-dock')?.addEventListener('mouseleave', () => {
      positionDockLight(ACTS.findIndex(x => x.id === activeActId));
    });

    document.addEventListener('mousemove', (e) => {
      mouseNX = (e.clientX / Math.max(1, window.innerWidth)) - 0.5;
      mouseNY = (e.clientY / Math.max(1, window.innerHeight)) - 0.5;
    });

    startStage3DCanvas(document.getElementById('atelier-3d-canvas'));
  }

  function positionDockLight(idx) {
    const light = document.getElementById('atelier-dock-light');
    if (!light || idx < 0) return;
    const isRTL = (document.documentElement.dir || 'rtl').toLowerCase() === 'rtl';
    const visualIdx = isRTL ? (3 - idx) : idx;
    light.style.transform = `translateX(${visualIdx * 100}%)`;
  }

  function switchAct(actId, preferredTarget) {
    const act = ACTS.find(a => a.id === String(actId)) || ACTS[0];
    activeActId = act.id;
    document.body.dataset.act = act.id;

    // Update dock active state + light beam
    const idx = ACTS.findIndex(a => a.id === act.id);
    document.querySelectorAll('#atelier-dock .at-dock-tab').forEach(b => {
      b.classList.toggle('active', b.dataset.actId === act.id);
    });
    positionDockLight(idx);

    // Update monumental editorial Act header
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('at-act-kicker', act.kicker);
    set('at-act-title', act.title);
    set('at-act-desc', act.desc);

    const swBox = document.getElementById('at-swatches');
    if (swBox) {
      swBox.innerHTML = act.swatches.map(hex => `<span class="at-swatch" style="background:${esc(hex)};" title="${esc(hex)}"></span>`).join('') + `<span>${esc(act.num)}</span>`;
    }

    // Render 1-click sub-module pills
    const targetToOpen = preferredTarget || act.defaultTarget;
    activeModuleTarget = targetToOpen;
    const subnav = document.getElementById('at-subnav');
    if (subnav) {
      subnav.innerHTML = act.modules.map(m => `
        <button type="button" class="at-subnav-btn ${m.target === targetToOpen ? 'active' : ''}" data-at-target="${esc(m.target)}">
          <span>${esc(m.label)}</span>
          <span class="at-subnav-code" dir="ltr">${esc(m.code)}</span>
        </button>
      `).join('');
      subnav.querySelectorAll('.at-subnav-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          activeModuleTarget = btn.dataset.atTarget;
          subnav.querySelectorAll('.at-subnav-btn').forEach(x => x.classList.toggle('active', x === btn));
          if (window.ScorpionWorkstation) {
            window.ScorpionWorkstation.activateWorkspace(activeModuleTarget);
          }
        });
      });
    }

    if (window.ScorpionWorkstation) {
      window.ScorpionWorkstation.activateWorkspace(targetToOpen);
    }
  }

  // ==================== 3. LIVE 4-ACT PROCEDURAL 3D SCULPTURE ENGINE ====================
  function startStage3DCanvas(canvas) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let t = 0;
    const resize = () => {
      const rect = canvas.parentElement?.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(300, Math.floor((rect?.width || window.innerWidth) * dpr));
      canvas.height = Math.max(220, Math.floor((rect?.height || 340) * dpr));
    };
    resize();
    window.addEventListener('resize', resize);

    function project(x, y, z, cx, cy, scale, ay, ax) {
      const x1 = x * Math.cos(ay) - z * Math.sin(ay);
      const z1 = x * Math.sin(ay) + z * Math.cos(ay);
      const y2 = y * Math.cos(ax) - z1 * Math.sin(ax);
      const z2 = y * Math.sin(ax) + z1 * Math.cos(ax);
      const p = 3.4 / (3.4 - z2);
      return { sx: cx + x1 * scale * p, sy: cy + y2 * scale * p, z: z2, p };
    }

    function render() {
      const w = canvas.width, h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      const isRTL = (document.documentElement.dir || 'rtl').toLowerCase() === 'rtl';
      const cx = isRTL ? w * 0.24 : w * 0.76;
      const cy = h * 0.50;
      const scale = Math.min(w, h) * 0.44;
      const ay = t * 0.5 + mouseNX * 0.85;
      const ax = 0.28 + mouseNY * 0.55;

      if (activeActId === '1') {
        // ACT I: 3D Double-Helix Venom Peptide in Black + Crimson Red + Off-White
        const N = 46;
        const strandA = [], strandB = [];
        for (let i = 0; i < N; i++) {
          const u = (i / (N - 1)) * 2 - 1;
          const ang = i * 0.42 + t;
          strandA.push(project(Math.cos(ang) * 0.65, u * 1.35, Math.sin(ang) * 0.65, cx, cy, scale, ay, ax));
          strandB.push(project(Math.cos(ang + Math.PI) * 0.65, u * 1.35, Math.sin(ang + Math.PI) * 0.65, cx, cy, scale, ay, ax));
        }
        for (let i = 0; i < N; i++) {
          if (i % 3 === 0) {
            ctx.strokeStyle = 'rgba(220, 20, 60, 0.45)';
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(strandA[i].sx, strandA[i].sy);
            ctx.lineTo(strandB[i].sx, strandB[i].sy);
            ctx.stroke();
          }
          ctx.fillStyle = '#DC143C';
          ctx.beginPath(); ctx.arc(strandA[i].sx, strandA[i].sy, 3.2 * strandA[i].p, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#F5F2EB';
          ctx.beginPath(); ctx.arc(strandB[i].sx, strandB[i].sy, 2.6 * strandB[i].p, 0, Math.PI * 2); ctx.fill();
        }
      } else if (activeActId === '2') {
        // ACT II: 3D Molecular Torus Knot in Burgundy Wine + Soft Cream + Cornflower
        const N = 110;
        const pts = [];
        for (let i = 0; i < N; i++) {
          const u = (i / N) * Math.PI * 2;
          const r = 0.72 + 0.34 * Math.cos(3 * u);
          pts.push(project(r * Math.cos(2 * u), 0.38 * Math.sin(3 * u), r * Math.sin(2 * u), cx, cy, scale, ay, ax));
        }
        ctx.strokeStyle = 'rgba(246, 239, 226, 0.35)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        pts.forEach((p, idx) => idx === 0 ? ctx.moveTo(p.sx, p.sy) : ctx.lineTo(p.sx, p.sy));
        ctx.closePath();
        ctx.stroke();
        pts.forEach((p, idx) => {
          ctx.fillStyle = idx % 4 === 0 ? '#6495ED' : (idx % 2 === 0 ? '#F6EFE2' : '#8E1B3A');
          ctx.beginPath(); ctx.arc(p.sx, p.sy, (idx % 4 === 0 ? 3.8 : 2.1) * p.p, 0, Math.PI * 2); ctx.fill();
        });
      } else if (activeActId === '3') {
        // ACT III: Crisp Editorial Light-Mode 3D Icosahedral Lattice in Orange + Scarlet Bikini
        const phi = (1 + Math.sqrt(5)) / 2;
        const raw = [
          [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
          [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
          [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1]
        ].map(v => project(v[0] * 0.58, v[1] * 0.58, v[2] * 0.58, cx, cy, scale, ay, ax));
        for (let i = 0; i < raw.length; i++) {
          for (let j = i + 1; j < raw.length; j++) {
            const dx = raw[i].sx - raw[j].sx, dy = raw[i].sy - raw[j].sy;
            if (dx * dx + dy * dy < scale * scale * 1.45) {
              ctx.strokeStyle = (i + j) % 2 === 0 ? 'rgba(242, 100, 25, 0.42)' : 'rgba(230, 28, 77, 0.36)';
              ctx.lineWidth = 1.5;
              ctx.beginPath(); ctx.moveTo(raw[i].sx, raw[i].sy); ctx.lineTo(raw[j].sx, raw[j].sy); ctx.stroke();
            }
          }
        }
        raw.forEach((p, idx) => {
          ctx.fillStyle = idx % 2 === 0 ? '#F26419' : '#E61C4D';
          ctx.beginPath(); ctx.arc(p.sx, p.sy, 4.2 * p.p, 0, Math.PI * 2); ctx.fill();
        });
      } else {
        // ACT IV: 3D Golden Velvet & Caramel Luxe Celestial Astrolabe Sphere
        for (let ring = 0; ring < 3; ring++) {
          ctx.strokeStyle = ring === 0 ? 'rgba(229, 185, 107, 0.58)' : 'rgba(198, 134, 66, 0.38)';
          ctx.lineWidth = ring === 0 ? 2 : 1.3;
          ctx.beginPath();
          for (let i = 0; i <= 64; i++) {
            const a = (i / 64) * Math.PI * 2;
            const r = 0.95 - ring * 0.14;
            let x = r * Math.cos(a), y = r * Math.sin(a), z = 0;
            if (ring === 1) { y = r * Math.cos(a); z = r * Math.sin(a); x = 0; }
            if (ring === 2) { x = r * Math.cos(a); z = r * Math.sin(a); y = 0; }
            const p = project(x, y, z, cx, cy, scale, ay + ring * 0.4, ax + ring * 0.35);
            if (i === 0) ctx.moveTo(p.sx, p.sy); else ctx.lineTo(p.sx, p.sy);
          }
          ctx.stroke();
        }
        // Golden core star
        const core = project(0, 0, 0, cx, cy, scale, ay, ax);
        ctx.fillStyle = '#E5B96B';
        ctx.beginPath(); ctx.arc(core.sx, core.sy, 6.5, 0, Math.PI * 2); ctx.fill();
      }

      if (!reduced) t += 0.015;
      requestAnimationFrame(render);
    }
    requestAnimationFrame(render);
  }

  
  function enhanceStingIntro3D() {
    const stingDlg = document.getElementById('sting-intro');
    const title3d = document.getElementById('intro-title');
    if (stingDlg && title3d) {
      stingDlg.addEventListener('mousemove', (e) => {
        const rx = ((e.clientY / Math.max(1, window.innerHeight)) - 0.5) * -14;
        const ry = ((e.clientX / Math.max(1, window.innerWidth)) - 0.5) * 18;
        title3d.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
      });
    }
  }

  function bootAtelier() {
    enhanceStingIntro3D();
    buildAtelierChrome();
    switchAct('1', 'ws-command-center');
    window.ScorpionAtelier = { switchAct, acts: ACTS };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootAtelier);
  } else {
    bootAtelier();
  }
})();
