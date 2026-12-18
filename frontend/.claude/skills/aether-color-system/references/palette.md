# Palette implementation

Original Aether baseline, replace with the project's identity as needed:

```css
:root {
  --ae-bg: #101313;
  --ae-surface: #191e1e;
  --ae-text: #f1f4ef;
  --ae-muted: #adb9b3;
  --ae-accent: #d8f97b;
  --ae-accent-ink: #172006;
  --ae-border: #46514c;
  --ae-gradient: linear-gradient(115deg, #d8f97b, #83e0ce);
}
```

Use the accent ink on the lime action background. Muted text is content, so it still needs sufficient contrast. Avoid lowering opacity on a parent that contains essential copy. The baseline border is decorative on cards; do not assume it suffices as the only input boundary in a different palette.

For each sRGB channel, normalize the byte to 0–1, then linearize: `c / 12.92` for `c <= 0.04045`, otherwise `((c + 0.055) / 1.055) ** 2.4`. Relative luminance is `0.2126 R + 0.7152 G + 0.0722 B`. Contrast is `(lighter + .05) / (darker + .05)`. See the [W3C contrast definition](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html).

For gradient text, check the worst endpoint and any intermediate color likely to reduce contrast; keep a solid fallback for forced colors. A checker operating on CSS source cannot evaluate all overlapping images and runtime states, so inspect those in the browser.
