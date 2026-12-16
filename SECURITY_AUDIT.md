# SCORPION X v1.5.1 — Security Audit Report

**Audit Date:** 2026-12-16

## Resolved Findings
1. **DOM-based XSS Risk in `agent.js` (Fixed):** `result.directAnswer` was interpolated into `innerHTML` prior to HTML escaping. Fixed by applying `this.escapeHTML(result.directAnswer || '')` before safe `**bold**` and inline `<code>` formatting.
2. **External Link Reverse Tabnabbing (`agent.js`, `app.js`) (Fixed):** Added `rel="noopener noreferrer"` to all `target="_blank"` PubMed/DOI external links and URL-encoded PMID parameters.
3. **Content Security Policy (Added):** Added a strict `<meta http-equiv="Content-Security-Policy">` directive in `index.html` restricting script, style, image, frame, and object origins (`object-src 'none'`, `base-uri 'self'`).
4. **Shared Security Utility (`stats_engine.js`) (Added):** Added `window.ScorpionSecurity` (`escapeHTML`, `sanitizeURL`) for centralized safe rendering.
5. **Scientific Claim Governance (`index.html`, `agent.js`, `i18n.js`) (Fixed):** Replaced unprovable "Zero-Hallucination / 0 هلوسة" labels with accurate "Evidence-Grounded Retrieval" wording.

## Hosting & Access-Control Limitation (GitHub Pages)
- Static hosting on GitHub Pages cannot enforce server-side authentication. Any URL fragment parameter (such as `#key=...`) or client-side JavaScript check is **UI visibility control only**, not real access control.
- **Rule:** Never place private credentials, unpublished confidential datasets, or API keys in public repository assets. If private/restricted data is required in future versions, deploy a dedicated authenticated backend (e.g., FastAPI/PostgreSQL with server-side JWT/OAuth2).
