---
name: aether-typography
description: Establish readable responsive typography, font roles and content hierarchy for an interface or marketing page.
---

# Typography

Audit the real copy before selecting a scale. Identify long titles, multilingual text, numeric data and dense controls. Use available local/system fonts first; downloading a font requires a source and license, and should solve a visible need. Do not copy a reference site's font files.

Choose a display role, a body role and an optional numeric/code role. Reuse families where possible. Set line height and reading measure together: body copy usually benefits from roughly 45–75 characters and generous leading, while short display headings may be tighter. These are starting points, not constraints on user content.

Read [responsive type recipes](references/type.md) for a fluid baseline. Implement a scale with `clamp()` or the project's tokens. Keep body text usable at 200% zoom; avoid fixed-height text containers, manual line breaks that fail on phones, and font sizes determined only by viewport units.

Use headings for document hierarchy, not to obtain a particular font size. Preserve the user's content and meaning when editing copy. Titles, buttons and tab labels must tolerate longer wording. Avoid truncation unless users can still obtain the full content and truncation is intentional.

Validate at a narrow width, with a long title, and with browser text enlargement. Check that loading fallback fonts do not move essential controls offscreen. Return changed type tokens, a short explanation of hierarchy, and observed widths/zoom levels; label any font loading checks that were not performed.
