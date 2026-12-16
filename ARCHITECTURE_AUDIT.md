# SCORPION X v5.0 — System Architecture Audit

- **Deployment Model:** Zero-build Static Web Application (GitHub Pages / Vercel compatible) with modular ES/IIFE scripts (`stats_engine.js`, `app.js`, `venomlab.js`, `agent.js`, `docking_twin.js`, `reproducibility_center.js`, `atlas_v2_expansion.js`, `atlas_v3_discovery.js`, `atlas_v4_ecosystem.js`, `atlas_v5_council.js`).
- **Centralized Statistics & Security:** `stats_engine.js` exposes `window.ScorpionSecurity` (`escapeHTML`, `sanitizeURL`) and `window.ScorpionStats`.
- **Static Hosting Boundary:** Server-side authentication, multi-user persistent databases, GPU Protein Language Model inference, and scheduled cron literature crawlers require a separately deployed backend service (e.g., FastAPI + PostgreSQL) and are intentionally NOT faked in the static client.
