---
name: aether-color-system
description: Create or refine semantic color tokens, accessible palettes and original gradients for a frontend interface.
---

# Color system

Read the existing stylesheet and brand constraints. Determine which surfaces need light, dark or both themes. Use semantic roles so changing a palette does not require rewriting component markup. Aether's `--ae-*` variables are optional defaults; preserve the target app's naming convention when it already has one.

Start with canvas, elevated surface, primary text, muted text, accent, accent text and border. Derive status colors only for real success/error/warning states, and pair status with words or an icon. Limit gradients to one purposeful role, such as a brand accent. Do not put long passages or essential controls over unpredictable gradients.

Read [palette implementation](references/palette.md) when defining tokens or checking contrast. Calculate contrast for actual rendered color pairs, including hover, focus and disabled explanations. Normal text should reach 4.5:1, large text 3:1, and essential control boundaries/focus indicators should meet applicable non-text requirements. Do not infer readability from a color's name or saturation. Account for transparency by compositing over the actual background.

Implement tokens and show their use in at least one text, action, and surface example. Verify hover/focus, selected state, forced colors and reduced transparency where relevant. Distinguish decorative borders from boundaries required to identify controls.

Return the semantic palette, measured ratios, and any unresolved pairs. A claimed accessibility result must refer to a measured pair or an observed browser check. Do not claim a site-wide conformance audit from a palette alone.
