# Layout recipes

```css
.container { width: min(100% - 2.5rem, 76rem); margin-inline: auto; }
.grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1rem; }
.grid > * { min-width: 0; }
.content { overflow-wrap: anywhere; }
.code { max-width: 100%; overflow-x: auto; }
@media (max-width: 48rem) { .grid { grid-template-columns: 1fr; } }
```

For data-dense layouts, preserve column labels and relationships. A table may need a named scroll region instead of converting every row into a visually unrelated card. For editorial pages, vary section density through content importance, not arbitrary alternating blocks.

In a browser check, compare `document.documentElement.scrollWidth` to `window.innerWidth`. If wider, locate the element whose right edge exceeds the viewport. Common causes include a `100vw` container inside padded content, an intrinsic image width, a long code line, and a grid track declared as `1fr` instead of `minmax(0,1fr)`.

Screen widths are evidence samples, not proof for every device. Check the range between breakpoints and long-content states where a layout is likely to fail. Do not replace missing mobile functionality with a note asking users to use a desktop.
