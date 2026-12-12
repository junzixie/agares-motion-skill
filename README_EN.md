# Agares Motion Studio (`agares-motion-skill` v5.3)

> **[简体中文](README.md)** | English · **[Copy-Paste Prompts](QUICK_PROMPTS.md)** · **[Agent Skill Spec](SKILL.md)**

**Zero-install, zero-server, pure-browser motion graphics studio, Web Screen Studio click-zoom recorder, zero-backend `#s=` shareable templates, and Jianying/CapCut zero-black-bg exporter.**

- **Live Studio v5.3**: https://junzixie.github.io/agares-motion-skill/studio.html
- **36-Component Interactive Gallery (`⚡ 10s Apply`)**: https://junzixie.github.io/agares-motion-skill/
- **Zero-Cost Spoken Script Humanizer + Comparison Card PNG (`checker.html`)**: https://junzixie.github.io/agares-motion-skill/checker.html
- **Machine-Readable Catalog**: https://junzixie.github.io/agares-motion-skill/catalog.json
- **Sister Open-Source Project (UI/UX Anti-Slop Skill)**: [junzixie/ui-craft](https://github.com/junzixie/ui-craft)

---

## Why Creators & Developers Love It (v5.3)

1. **Zero-Install Web Screen Studio (`assets/screen-zoom.js`)**: Drop any 15–60s `.mp4`/`.webm` screen recording (or click **Record Screen** via native `getDisplayMedia`), click anywhere on the canvas to drop spring-physics zoom focal keyframes (`1.4×–2.8×`) with a **2.2× circular/rounded optical magnifier lens, click-ripple rings, and WebAudio Whoosh SFX** — export offline H.264 MP4 on Windows/Mac/Linux with zero server!
2. **Zero-Backend Shareable Template Links (`#s=...`) + Local Pure-JS SVG QR (`assets/share-link.js`)**: Native `CompressionStream('deflate-raw')` compresses multi-scene `scenes.json` directly into a URL hash `#s=...` with strict zip-bomb & XSS sanitization, paired with an offline ISO/IEC 18004 SVG QR generator (zero external QR APIs).
3. **Jianying/CapCut 100% Zero-Black-BG Dual Export (`assets/zip-store.js`)**: Export **32-bit Transparent PNG Sequence ZIP** (pure-JS PKZIP + CRC32 with import guide) or **Chroma Green `#00FF00` H.264 MP4** (with full Foley SFX & voiceover mix) alongside Alpha WebM — completely solving black-background issues in Jianying/CapCut.
4. **Anti-Jitter Discrete Integer-Frame Karaoke Burn-In**: Splits SRT, `checker.html`, or voice-cut captions into exact integer frame windows (`Math.floor(t * fps)`) with fixed-slot highlight pop animations — zero layout reflow jitter.
5. **Offline Voiceover Auto-Cutter (`assets/voice-beat.js`) & 5 One-Click Topic Presets (`assets/presets.js`)**: Pure browser DSP detects breath pauses and casts 36 components across 4 camera slots (`A -> B/C -> D -> A`) with zero adjacent duplicates, plus custom brand hex overrides.
6. **Humanizer → Studio Dual-Star Pipeline (`checker.html`)**: Audit spoken scripts offline, render a `1080×1350` before/after comparison share card PNG, and launch straight into `studio.html` with Karaoke subtitles pre-enabled.

---

## 4 Visual Worldviews × 4 Camera Slots × 36 Components

- **Worldviews** (switchable across all 36 components + optional custom brand hex accent):
  - `dark-cinema` (Obsidian + Gold `#F5B83D` / Ice Blue `#38BDF8`)
  - `warm-editorial` (Warm Paper `#F4EDE1` + Editorial Vermilion `#C8402F`)
  - `swiss-white` (Crisp White `#FFFFFF` + 1px Hairline + Acid Yellow `#E9FF26`)
  - `cyber-terminal` (Deep Charcoal `#0A0E14` + Neon Cyan `#00F0FF` + Emerald `#22C55E`)
- **Camera Slots**:
  - **Slot A (8)**: Emotion, hooks, chapters, quotes, CTAs (`hero-wall`, `chapter-slam`, `kinetic-counter`, `hero-triptych`, `quote-impact`, `cta-outro`, `perspective-triptych-pro`, `tag-cloud-question`)
  - **Slot B (7)**: Hands-on proof, terminal, magnifier, receipts (`terminal-hud`, `hud-callout`, `evidence-highlight`, `red-box-magnifier`, `error-crash-popup`, `audit-stamp-card`, `receipt-verdict`)
  - **Slot C (15)**: Architecture, flowcharts, comparisons, rankings (`grid-matrix`, `cost-formula`, `duel-split`, `stamp-checklist`, `bar-race`, `node-flow`, `chat-duel`, `ring-gauge`, `layer-stack`, `timeline-roadmap`, `pixel-quest-bar`, `flow-sankey`, `rank-race-bars`, `vs-clash-cards`, `price-curve-tiers`)
  - **Slot D (6)**: 0.8s–2.0s transparent burst overlays (`color-wipe`, `revenue-wheels`, `breaking-ticker-banner`, `skill-badge-pipeline`, `kpi-flash-badge`, `verdict-strike-slam`)

---

## Quick Verification (Zero Dependencies, Node.js 18+)

No build step required — open `studio.html` directly in Chrome or Edge. Run the built-in verification & security test suite:

```bash
node scripts/verify_catalog.mjs
node scripts/test_studio_unit.mjs
```

---

## License & Attribution

- Core project: **MIT License** (`Copyright (c) 2026 junzixie`, see [LICENSE](LICENSE)).
- Offline MP4 muxer `assets/mediabunny.js`: unmodified **Mediabunny 1.66.4** (MPL-2.0, see [assets/MEDIABUNNY-LICENSE.txt](assets/MEDIABUNNY-LICENSE.txt)).
- Selected scene layout concepts inspired by OrenCut Studio and independently rebuilt on a pure Canvas2D engine (MIT attribution preserved in [NOTICE](NOTICE)).
