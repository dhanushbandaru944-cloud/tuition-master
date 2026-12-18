---
name: aether-layout
description: Compose responsive page sections and product layouts with deliberate spacing, useful grids and reliable small-screen behavior.
---

# Layout

Read the route, content and existing breakpoints. Sketch the order in which users need information before choosing a grid. A hero, bento layout or sidebar is useful only when it supports that order. Prefer natural document flow over absolute positioning for meaningful content.

Use [layout recipes](references/layout.md) when defining responsive grids. Establish a maximum reading/container width, spacing rhythm and narrow-screen gutter. Grid children containing text, code or charts usually need `min-width: 0`; long URLs and user content need intentional wrapping or local scrolling. Avoid hiding page overflow to conceal a broken layout.

Decide how every multicolumn section collapses. Keep source order meaningful for screen readers and keyboards; CSS reordering must not disconnect the visual reading order from focus order. Do not make primary navigation disappear on mobile without a usable replacement. Prefer visible wrapping navigation for short menus.

Use real or realistically long content to check density. Test at 320, 390, 768 and 1440 CSS pixels when relevant, plus a zoomed desktop view. Ensure no unintended horizontal page scroll and no overlap between fixed/sticky controls and content. Give code blocks their own horizontal scroller rather than widening the page.

Deliver the implemented responsive rules and report observed widths. If a screenshot is available, inspect composition as well as overflow measurements. Avoid claiming responsive correctness solely from the presence of media queries.
