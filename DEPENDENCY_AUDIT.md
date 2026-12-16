# SCORPION X v5.0 — Dependency & External Resource Audit

| Dependency | Type | Source / Integrity | Notes |
|---|---|---|---|
| Three.js (`three.module.js`, `GLTFLoader.js`) | Local vendored | `assets/vendor/` | Self-hosted, zero third-party CDN outage risk |
| Leaflet `1.9.4` | External CDN | `unpkg.com` with SHA-256 SRI hash | Verified SRI `integrity` attribute in `index.html` |
| Esri World Dark Gray Base + OpenStreetMap | Map Tiles | Key-free public tile endpoints | Automatic `tileerror` fallback from Esri to OSM |
| Python 3 stdlib (`tests/verify_platform.py`) | Test Runner | Local stdlib only | Zero external pip dependencies required |
