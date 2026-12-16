/**
 * SCORPION X v1.5.1 — Centralized Statistics, Security & Module Health Engine
 * Provides traceable metric derivation directly from JSON datasets and shared XSS-safe helpers.
 */
(function () {
  'use strict';

  function escapeHTML(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function sanitizeURL(url) {
    if (!url) return '#';
    const trimmed = String(url).trim();
    if (/^(https?:\/\/|mailto:|#|\/)/i.test(trimmed)) return trimmed;
    return '#';
  }

  window.ScorpionSecurity = Object.freeze({ escapeHTML, sanitizeURL });

  const state = {
    status: 'LOADING',
    computedAt: null,
    metrics: {},
    moduleHealth: {},
    errors: []
  };

  async function safeFetchJSON(path) {
    const res = await fetch(path);
    if (!res.ok) throw new Error(`HTTP ${res.status} loading ${path}`);
    return res.json();
  }

  async function computeCentralStatistics() {
    state.status = 'LOADING';
    try {
      const [atlas, speciesReg, gaps, structures, targets, leads, modReg] = await Promise.all([
        safeFetchJSON('data/atlas.json'),
        safeFetchJSON('data/species_taxonomy_registry.json'),
        safeFetchJSON('data/research_gaps.json'),
        safeFetchJSON('data/structure_registry.json'),
        safeFetchJSON('data/target_registry.json'),
        safeFetchJSON('data/candidate_evidence_readiness.json'),
        safeFetchJSON('data/module_registry.json')
      ]);

      const uniqueAtlasSpecies = new Set(atlas.map(r => r.species).filter(Boolean));
      const quantMicPeptides = atlas.filter(r => r.has_quantitative_mic === true);
      const uniqueClusters = new Set(atlas.map(r => r.cluster_id).filter(Boolean));
      const actionableGaps = gaps.filter(g => g.is_gap !== false && g.gap_status !== 'no_gap' && g.status !== 'not_a_gap');

      state.metrics = {
        total_peptides: { value: atlas.length, source: 'data/atlas.json' },
        unique_clusters_cdhit70: { value: uniqueClusters.size, source: 'data/atlas.json (cluster_id)' },
        peptides_with_quantitative_mic: { value: quantMicPeptides.length, source: 'data/atlas.json (has_quantitative_mic)' },
        atlas_unique_species: { value: uniqueAtlasSpecies.size, source: 'data/atlas.json (species)' },
        taxonomy_registry_species: { value: speciesReg.length, source: 'data/species_taxonomy_registry.json' },
        total_evaluated_gap_records: { value: gaps.length, source: 'data/research_gaps.json' },
        actionable_research_gaps: { value: actionableGaps.length, source: 'data/research_gaps.json (filtered)' },
        registered_structures: { value: (structures.registry || []).length, source: 'data/structure_registry.json' },
        molecular_targets: { value: targets.length, source: 'data/target_registry.json' },
        lead_candidates: { value: leads.length, source: 'data/candidate_evidence_readiness.json' }
      };

      (modReg.modules || []).forEach(m => {
        state.moduleHealth[m.id] = {
          name: m.name,
          status: m.status,
          validation: m.validation_status
        };
      });

      state.computedAt = new Date().toISOString();
      state.status = 'READY';
      window.dispatchEvent(new CustomEvent('scorpion:stats-ready', { detail: state }));
    } catch (err) {
      state.status = 'ERROR';
      state.errors.push(String(err));
      console.error('[ScorpionStats] Central statistics computation failed:', err);
    }
    return state;
  }

  window.ScorpionStats = {
    getState: () => state,
    recompute: computeCentralStatistics
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', computeCentralStatistics);
  } else {
    computeCentralStatistics();
  }
})();
