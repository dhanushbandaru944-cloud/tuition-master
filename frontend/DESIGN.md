# Design Direction — TuitionMaster (Apple Design System Tokens)

- **Source spec:** [apple.design (2).md](file:///c:/Users/ramna/Downloads/apple.design%20(2).md)
- **Visual thesis:** Restraint and product-first clarity. Alternating light (`#ffffff`), parchment (`#f5f5f7`), and near-black (`#272729` / `#2a2a2c` / `#252527`) tiles framed by SF Pro Display / Text (`Inter` fallback, weights 300/400/600/700, tight negative headline tracking) and a single interactive color: **Action Blue (`#0066cc`)** on light surfaces and **Sky Link Blue (`#2997ff`)** on dark tiles.
- **Palette roles:**
  - **Daytime Light (default):** Canvas Parchment `#f5f5f7`, Pure White Cards `#ffffff`, Pearl Surface `#fafafc`, Near-Black Ink `#1d1d1f`, Muted Ink `#333333` / `#7a7a7a`, Hairline `#e0e0e0`, Soft Divider `#f0f0f0`, Action Blue `#0066cc`, Focus Blue `#0071e3`.
  - **Dark Tile Mode (`.theme-dark`):** Tile 1 `#272729`, Tile 2 `#2a2a2c`, Tile 3 `#252527`, Deep Inset `#1d1d1f`, Global Nav `#000000`, Ink `#ffffff`, Muted `#cccccc`, Sky Link Blue `#2997ff`.
- **Elevation & Shadow Rule:** Zero decorative gradients and zero shadows on cards, buttons, or text. Elevation uses surface contrast, `1px` hairlines (`#e0e0e0`), `backdrop-filter: saturate(180%) blur(20px)` on sticky bars, and Apple's single shadow (`3px 5px 30px rgba(0, 0, 0, 0.22)`) strictly on showcased product renders (`ClassroomIsometricFigure`, `ReceiptModal`).
- **Radius Grammar:** `0px` full-bleed tiles, `8px` dark utility buttons, `11px` Pearl capsules & inputs, `18px` utility cards, `9999px` Action Blue pills & search inputs.
- **Motion engines:** `lenis@1.3.31` smooth scroll + `gsap@3.15.1` (`@gsap/react@2.1.2`) with `prefers-reduced-motion: reduce` support across all transitions, KPI counters, chart stroke draw, and button `scale(0.95)` active feedback.
