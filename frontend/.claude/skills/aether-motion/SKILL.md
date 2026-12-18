---
name: aether-motion
description: Add purposeful CSS, Motion, GSAP or Lenis animation with reduced-motion behavior and reliable lifecycle cleanup.
---

# Motion

Identify the event and the information movement conveys. Use CSS for a simple hover/focus transition, Motion for React state/layout transitions, GSAP for coordinated timelines, and Lenis only when smooth scrolling serves a concrete page need. Do not add all engines to an app by default.

Read [engine recipes](references/engines.md) before adding an integration. Check the installed version and its official documentation; verify GSAP's current license before redistribution or visual animation tooling. Optional Aether adapters live in `src/animation.tsx`; the core component entry has no animation dependencies. Copying those adapters requires their separate imports and dependencies.

Make content readable before scripts initialize and when imports fail. Honor `prefers-reduced-motion` both at mount and when preferences change. Static alternatives should communicate the same state. Avoid automatic endless decorative motion; provide a pause control if continuous motion is necessary.

Use transform/opacity for short transitions where suitable. Avoid animating layout properties on every frame. Scope each engine to its own element. Clean up listeners, timelines, observers, animation frames and scrolling instances. Test React Strict Mode's setup/cleanup cycle and route unmounts.

Verify keyboard and anchor navigation after scroll changes. Keep native scrolling available for reduced motion and don't attach multiple animation loops to one Lenis instance. Report which engine was added, why, the static equivalent, and measured or observed results. Do not promise a frame rate without a profile.
