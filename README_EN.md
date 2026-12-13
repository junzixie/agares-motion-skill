# Agares Motion Component Library (`agares-motion-skill` v5.4)

> **[简体中文](README.md)** | English · **[Agent Skill Spec](SKILL.md)** · **[Copy-Paste Prompts](QUICK_PROMPTS.md)**

Zero-install, zero-dependency **48-component Canvas2D motion library** and AI Agent Skill — open in your browser, click any card to preview in place, and filter by category or keyword.

- **Live 48-Component Gallery**: https://junzixie.github.io/agares-motion-skill/

<p align="center">
  <a href="https://junzixie.github.io/agares-motion-skill/"><img src="./docs/gallery-overview.png" width="100%" alt="Agares 48-Component Motion Gallery"></a>
</p>

---

## 4 Visual Worldviews × 4 Camera Slots × 48 Components

- **Worldviews**:
  - `dark-cinema` (Obsidian + Gold `#F5B83D` / Ice Blue `#38BDF8`)
  - `warm-editorial` (Warm Paper `#F4EDE1` + Editorial Vermilion `#C8402F`)
  - `swiss-white` (Crisp White `#FFFFFF` + 1px Hairline + Acid Yellow `#E9FF26`)
  - `cyber-terminal` (Deep Charcoal `#0A0E14` + Neon Cyan `#00F0FF` + Emerald `#22C55E`)
- **Camera Slots**:
  - **Slot A (11)**: Emotion, hooks, chapters, quotes, CTAs, presenter PIP, dual-device & polaroid showcase
  - **Slot B (12)**: Hands-on proof, terminal, magnifier, code diff, AI search, chat thread, sketch callout & cursor tour
  - **Slot C (16)**: Architecture, flowcharts, comparisons, rankings, agent execution tree & roadmaps
  - **Slot D (9)**: 0.8s–2.0s punchy overlays & transitions

---

## Local Verification (Zero Dependencies, Node.js 18+)

No build step required — open `index.html` directly in Chrome or Edge. Run the built-in catalog & security test suite:

```bash
node scripts/verify_catalog.mjs
node scripts/test_studio_unit.mjs
```

---

## License & Attribution

- Core project: **MIT License** (`Copyright (c) 2026 junzixie`, see [LICENSE](LICENSE)).
- Offline MP4 muxer `assets/mediabunny.js`: unmodified **Mediabunny 1.66.4** (MPL-2.0, see [assets/MEDIABUNNY-LICENSE.txt](assets/MEDIABUNNY-LICENSE.txt)).
- Selected scene layout concepts inspired by OrenCut Studio and independently rebuilt on a pure Canvas2D engine (MIT attribution preserved in [NOTICE](NOTICE)).
