# Engine recipes and boundaries

CSS: a 160ms button background transition can signal hover without moving content. Apply `transition: none` under reduced motion.

Motion: import React bindings from `motion/react`. Use `useReducedMotion()` and remove positional animation when it returns true. Avoid `initial={{opacity:0}}` for essential content that must remain visible in server output without hydration.

GSAP: create `gsap.matchMedia()` within an effect, use a no-preference media condition, and call `revert()` during cleanup. A dynamic import needs a cancellation flag so an unmounted component cannot start a late animation. Keep timelines scoped to owned nodes; do not target all headings in the document.

Lenis: mount one instance at the page shell, import its recommended CSS after verifying the installed version, enable anchors when needed, and call `destroy()` on unmount. `autoRaf: true` provides its own loop; do not also drive it from GSAP's ticker. On reduced-motion preference changes, destroy the instance and return to native scrolling. Scroll behavior is opt-in in the Aether gallery.

Official references: [Motion](https://motion.dev/docs/react), [GSAP React guidance](https://gsap.com/resources/React/), [GSAP license](https://gsap.com/community/standard-license/), [Lenis](https://github.com/darkroomengineering/lenis). These libraries retain their own licenses; Aether's MIT license applies to its original adapters, not the engines.

Verification scenario: mount and unmount twice under Strict Mode, toggle reduced motion while mounted, navigate to an anchor, use PageDown and Tab, then navigate away. Confirm no duplicate scroll instances or detached element animations remain.
