# Responsive type recipes

```css
.page-title {
  font-family: var(--font-display, ui-sans-serif, system-ui, sans-serif);
  font-size: clamp(2.5rem, 1.4rem + 4vw, 6rem);
  line-height: 1.05;
  letter-spacing: -.04em;
  overflow-wrap: anywhere;
}
.reading {
  font-size: 1rem;
  line-height: 1.7;
  max-inline-size: 65ch;
}
.metric { font-variant-numeric: tabular-nums; }
```

Treat negative letter spacing carefully with non-Latin scripts; use language-specific overrides when needed. Keep punctuation attached where typographically appropriate, but avoid large nonbreaking phrases that create mobile overflow.

For a control-heavy product, start with body, label, caption and heading roles, then test a populated screen. For a content page, test paragraphs, lists, blockquotes and tables as well as the hero. A large hero heading cannot compensate for unreadable article text.

When self-hosting a font, retain its license, use the minimum required weights, define `font-display`, and document the fallback. Check that italic, bold and currency symbols exist in the subset. Do not label a system-font demo as using an unshipped commercial family.
